import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { applyForJob, type ApplyResult } from '@/lib/careers/apply'
import { getServerSideURL } from '@/lib/get-url'
import { submitForm } from '@/lib/forms/submit'
import { withJobsLock } from '@/lib/jobs-lock'
import { FORM_SUBMISSIONS, rateLimit, rateStore } from '@/lib/rate-limit'

import { minimalPdf } from '../fixtures/minimal-pdf'
import { freshIp } from '../fixtures/test-ip'

/**
 * M13, security: the rate limit holds when a burst arrives at once, the jobs queue runs one at a
 * time, and the careers upload survives a fuzz. Every odd file is refused with a code, never a
 * fault; nothing refused leaves a file behind; anything kept is a real PDF or DOCX, stored
 * privately under a random name.
 */
let payload: Payload
const RUN = Date.now().toString(36)
const EMAIL = `fuzz-${RUN}@example.test`

beforeAll(async () => {
  payload = await getPayload({ config })
}, 120_000)

afterAll(async () => {
  const { docs } = await payload.find({
    collection: 'applications',
    where: { email: { equals: EMAIL } },
    overrideAccess: true,
    depth: 0,
  })
  for (const application of docs) {
    await payload.delete({ collection: 'applications', id: application.id, overrideAccess: true })
    const file = typeof application.cv === 'object' ? application.cv?.id : application.cv
    if (file) await payload.delete({ collection: 'private-files', id: file, overrideAccess: true })
  }
  await payload
    .delete({ collection: 'payload-jobs', where: { taskSlug: { equals: 'notifyApplication' } } })
    .catch(() => {})
})

const deps = () => ({ payload, production: false, secret: 'int' })

describe('the rate limit, under a burst from one address', () => {
  it('lets five of ten parallel attempts through, and no more', async () => {
    const who = { scope: 'burst', who: freshIp(), secret: 'int' }
    const results = await Promise.all(
      Array.from({ length: 10 }, () => rateLimit(rateStore(payload), who, FORM_SUBMISSIONS)),
    )
    expect(results.filter((result) => result.ok)).toHaveLength(5)
  })

  it('holds on the forms endpoint', async () => {
    const ip = freshIp()
    const statuses = await Promise.all(
      Array.from({ length: 10 }, async () => {
        const response = await submitForm(
          new Request('http://localhost:3000/api/forms/submit', {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
            body: JSON.stringify({ form: 999_999_999, data: {} }),
          }),
          deps(),
        )
        return response.status
      }),
    )
    expect(statuses.filter((status) => status === 429)).toHaveLength(5)
  })

  it('holds on the careers endpoint', async () => {
    const ip = freshIp()
    const statuses = await Promise.all(
      Array.from({ length: 10 }, async () => {
        const response = await applyForJob(
          new Request('http://localhost:3000/api/careers/apply', {
            method: 'POST',
            headers: { 'x-forwarded-for': ip },
            body: new FormData(),
          }),
          deps(),
        )
        return response.status
      }),
    )
    expect(statuses.filter((status) => status === 429)).toHaveLength(5)
  })
})

/** A seeded generator (mulberry32), so a failing case can be replayed from the seed printed. */
function random(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296
  }
}

const PDF = 'application/pdf'
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
const text = (value: string) => new TextEncoder().encode(value)
const join = (...parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0))
  let at = 0
  for (const part of parts) {
    out.set(part, at)
    at += part.length
  }
  return out
}

type Case = { label: string; bytes: Uint8Array; name: string; type: string }

/** Files built to slip past a CV check: wrong kinds, lying names and types, broken bodies. */
function fuzzCases(seed: number, count: number): Case[] {
  const next = random(seed)
  const pick = <T>(items: readonly T[]) => items[Math.floor(next() * items.length)]!
  const noise = (length: number) => {
    const bytes = new Uint8Array(length)
    for (let i = 0; i < length; i++) bytes[i] = Math.floor(next() * 256)
    return bytes
  }
  const bodies: [string, () => Uint8Array][] = [
    ['noise', () => noise(1 + Math.floor(next() * 4096))],
    ['empty', () => new Uint8Array(0)],
    ['pdf header, noise', () => join(text('%PDF-1.7\n'), noise(512))],
    [
      'pdf markers, noise between',
      () => join(text('%PDF-1.4\n'), noise(256), text('\nxref\n%%EOF\n')),
    ],
    ['pdf with a script', () => join(minimalPdf(), text('<script>alert(1)</script>'))],
    ['html', () => text('<!doctype html><script>alert(document.cookie)</script>')],
    ['svg', () => text('<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"/>')],
    ['exe', () => join(text('MZ\u0090\u0000'), noise(512))],
    ['zip, no word part', () => join(text('PK\u0003\u0004'), noise(512))],
    [
      'zip with word/, noise',
      () => join(text('PK\u0003\u0004'), noise(64), text('word/'), noise(64)),
    ],
    [
      'png',
      () => join(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), noise(64)),
    ],
    ['a real pdf', () => minimalPdf()],
  ]
  const names = [
    'cv.pdf',
    'CV.PDF',
    'cv.docx',
    'cv.pdf.exe',
    'cv.exe.pdf',
    '../../etc/passwd.pdf',
    '..\\..\\windows\\win.ini.pdf',
    'cv\u0000.pdf',
    `${'a'.repeat(5000)}.pdf`,
    'résumé — आशा.pdf',
    '.pdf',
    'cv',
    '<img src=x onerror=alert(1)>.pdf',
  ]
  const types = [
    PDF,
    DOCX,
    '',
    'application/octet-stream',
    'text/html',
    'image/svg+xml',
    'application/x-msdownload',
    `${PDF}; charset=binary`,
  ]
  return Array.from({ length: count }, (_, i) => {
    const [label, body] = pick(bodies)
    return { label: `${i}: ${label}`, bytes: body(), name: pick(names), type: pick(types) }
  })
}

describe('the jobs queue', () => {
  it('runs one at a time: a run that finds another under way skips', async () => {
    let running = 0
    let most = 0
    const run = () =>
      withJobsLock(payload, async () => {
        most = Math.max(most, ++running)
        await new Promise((resolve) => setTimeout(resolve, 400))
        running--
        return 'sent'
      })
    const outcomes = await Promise.all([run(), run(), run()])
    expect(outcomes.filter((outcome) => outcome.ran)).toHaveLength(1)
    expect(most).toBe(1)
    // Released when the run ends: the next one runs.
    expect((await run()).ran).toBe(true)
  })
})

describe('the careers upload, fuzzed', () => {
  const seed = Number(process.env.FUZZ_SEED ?? Date.now() % 1_000_000)

  it(`refuses every odd file with a code, and keeps only real CVs (seed ${seed})`, async () => {
    const before = (await payload.count({ collection: 'private-files', overrideAccess: true }))
      .totalDocs
    let accepted = 0
    for (const { label, bytes, name, type } of fuzzCases(seed, 80)) {
      const body = new FormData()
      body.set('name', 'Fuzz Test')
      body.set('email', EMAIL)
      body.set('consent', 'on')
      body.set('cv', new File([bytes], name, { type }))
      const response = await applyForJob(
        new Request('http://localhost:3000/api/careers/apply', {
          method: 'POST',
          headers: { 'x-forwarded-for': freshIp() },
          body,
        }),
        deps(),
      )
      const json = (await response.json()) as ApplyResult
      if (response.status === 200) {
        accepted++
        continue
      }
      expect(response.status, label).toBe(422)
      expect(json.ok ? null : json.fields?.cv, label).toMatch(/^cv(Type|Required|Size)$/)
    }
    const kept = await payload.find({
      collection: 'applications',
      where: { email: { equals: EMAIL } },
      overrideAccess: true,
      depth: 1,
      limit: 0,
    })
    expect(kept.docs).toHaveLength(accepted)
    for (const application of kept.docs) {
      const file = application.cv as { filename: string; mimeType: string }
      expect(file.filename).toMatch(/^cv-[0-9a-f-]{36}\.(pdf|docx)$/)
      expect([PDF, DOCX]).toContain(file.mimeType)
    }
    const after = (await payload.count({ collection: 'private-files', overrideAccess: true }))
      .totalDocs
    expect(after - before).toBe(accepted)
  })

  it('refuses bodies that aren’t a form, and ones that claim to be too big', async () => {
    const post = (body: BodyInit, headers: Record<string, string>) =>
      applyForJob(
        new Request('http://localhost:3000/api/careers/apply', {
          method: 'POST',
          headers: { 'x-forwarded-for': freshIp(), ...headers },
          body,
        }),
        deps(),
      )
    const broken = await post(text('--x\r\nnot a part\r\n--x--'), {
      'content-type': 'multipart/form-data; boundary=x',
    })
    expect(broken.status).toBe(400)
    const json = await post(JSON.stringify({ name: 'x' }), { 'content-type': 'application/json' })
    expect(json.status).toBe(400)
    const huge = await post(new FormData(), { 'content-length': String(64 * 1024 * 1024) })
    expect(huge.status).toBe(413)
  })
})

describe('admin accounts', () => {
  it('a deactivated account is signed out at once: the token it holds stops working', async () => {
    const password = `Hard-${RUN}-pass!`
    const user = await payload.create({
      collection: 'users',
      data: {
        name: `Leaver ${RUN}`,
        email: `leaver-${RUN}@test.local`,
        password,
        roles: ['editor'],
      },
      context: { keepRoles: true },
    })
    try {
      const { token } = await payload.login({
        collection: 'users',
        data: { email: user.email, password },
      })
      const whoHolds = async () =>
        (await payload.auth({ headers: new Headers({ authorization: `JWT ${token}` }) })).user?.id
      expect(await whoHolds()).toBe(user.id)

      await payload.update({ collection: 'users', id: user.id, data: { active: false } })
      expect(await whoHolds()).toBeUndefined()
      // …and it can't sign in again.
      await expect(
        payload.login({ collection: 'users', data: { email: user.email, password } }),
      ).rejects.toThrow()
    } finally {
      await payload.delete({ collection: 'users', id: user.id })
    }
  })

  it('takes the sign-in cookie only from the site’s own origins (CSRF)', () => {
    expect(payload.config.csrf).toContain(getServerSideURL())
  })
})
