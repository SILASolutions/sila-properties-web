'use client'

import type { ButtonVariant } from '@/design/buttons'
import { type ChangeEvent, type FormEvent, useEffect, useId, useRef, useState } from 'react'

import { track } from '@/analytics/track'
import { Button } from '@/design/primitives/Button'
import type { ApplyResult } from '@/lib/careers/apply'
import { CV_ACCEPT, checkCvFile, type CvError } from '@/lib/careers/cv'
import { messageFor, thanksFor } from '@/lib/forms/messages'
import { checkField, type FieldError, type InputField } from '@/lib/forms/rules'
import { useTurnstile } from '@/lib/forms/turnstile-client'

import type { ApplyContext } from './apply-context'

/**
 * The careers application (M7), in the enquiry form's look and behaviour: each label sits in its
 * field's row and rises once it's filled, three fields to a row; the first field that's wrong is
 * marked, focused and explained; then the form posts its fields and CV to /api/careers/apply and
 * gives way to the thank-you. The CV's size and type are checked here first; the server checks
 * them again, with the file's own bytes.
 */
const RULES: InputField[] = [
  { blockType: 'text', name: 'name', required: true },
  { blockType: 'email', name: 'email', required: true },
  { blockType: 'text', name: 'phone' },
  { blockType: 'text', name: 'city' },
  { blockType: 'text', name: 'currentRole' },
  { blockType: 'textarea', name: 'coverNote' },
  { blockType: 'consent', name: 'consent' },
]

type Status = 'idle' | 'sending' | 'sent'

function ConsentLabel({ text, link, href }: { text: string; link: string; href?: string }) {
  const [before, after] = text.split('{privacy}')
  return (
    <>
      {before}
      <a href={href}>{link}</a>
      {after}
    </>
  )
}

export function ApplyForm({
  context,
  locale,
  job,
  buttonVariant = 'outline',
}: {
  context: ApplyContext
  locale: string
  /** The role applied for; none for an open application. */
  job?: number
  buttonVariant?: ButtonVariant
}) {
  const { careers, forms, privacy, siteKey } = context
  const id = useId()
  const form = useRef<HTMLFormElement>(null)
  const sent = useRef<HTMLDivElement>(null)
  const errorId = `${id}-error`
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const [file, setFile] = useState('')
  const { container: botCheck, prepare, token, reset } = useTurnstile(siteKey, locale)

  useEffect(() => {
    if (status === 'sent') sent.current?.focus()
  }, [status])

  const words = (field: string, code: FieldError | CvError) =>
    code === 'cvRequired' || code === 'cvType' || code === 'cvSize'
      ? careers[code]
      : messageFor(
          RULES.find((rule) => rule.name === field) ?? { blockType: 'text', name: field },
          code,
          forms,
        )

  const mark = (field: string | null) => {
    const root = form.current
    if (!root) return
    root.querySelectorAll('.f.err').forEach((el) => el.classList.remove('err'))
    root.querySelectorAll<HTMLElement>('[aria-invalid]').forEach((el) => {
      el.removeAttribute('aria-invalid')
      if (el.dataset.hint) el.setAttribute('aria-describedby', el.dataset.hint)
      else el.removeAttribute('aria-describedby')
    })
    if (!field) return
    const control = [...root.querySelectorAll<HTMLElement>('[name]')].find(
      (el) => el.getAttribute('name') === field,
    )
    control?.closest('.f')?.classList.add('err')
    control?.setAttribute('aria-invalid', 'true')
    control?.setAttribute(
      'aria-describedby',
      [errorId, control.dataset.hint].filter(Boolean).join(' '),
    )
    control?.focus()
  }

  const fail = (field: string | null, message: string) => {
    setError(message)
    mark(field)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return
    const data = new FormData(event.currentTarget)
    // The picked file, as the input holds it.
    const cv =
      event.currentTarget.querySelector<HTMLInputElement>('input[type="file"]')?.files?.[0] ?? null
    data.delete('cv')
    if (cv) data.set('cv', cv)
    for (const rule of RULES) {
      const value = data.get(rule.name)
      const code = checkField(rule, rule.blockType === 'consent' ? value === 'on' : value)
      if (code) return fail(rule.name, words(rule.name, code))
      // The CV comes after the current role, as the form shows it.
      if (rule.name === 'currentRole') {
        const cvError = checkCvFile(cv)
        if (cvError) return fail('cv', careers[cvError])
      }
    }
    fail(null, '')
    setStatus('sending')
    data.set('locale', locale)
    data.set('page', window.location.href)
    if (job) data.set('job', String(job))
    const value = await token()
    if (value) data.set('token', value)

    let result: ApplyResult | null = null
    try {
      const response = await fetch('/api/careers/apply', { method: 'POST', body: data })
      result = (await response.json()) as ApplyResult
    } catch {
      result = null
    }
    if (result?.ok) {
      track('apply_submit', { job: job ? String(job) : 'open' })
      setName(String(data.get('name') ?? ''))
      setStatus('sent')
      return
    }
    reset()
    setStatus('idle')
    const fields = result && !result.ok ? result.fields : undefined
    const order = [...RULES.map((rule) => rule.name), 'cv']
    const first = fields ? order.find((field) => fields[field]) : undefined
    if (first && fields?.[first]) return fail(first, words(first, fields[first]!))
    const reason = result && !result.ok ? result.error : 'server'
    fail(
      null,
      reason === 'rateLimited'
        ? forms.tooMany
        : reason === 'botCheck'
          ? forms.botCheck
          : reason === 'jobClosed'
            ? careers.jobClosed
            : forms.error,
    )
  }

  const pick = (event: ChangeEvent<HTMLInputElement>) =>
    setFile(event.currentTarget.files?.[0]?.name ?? '')

  const field = (
    key: 'name' | 'email' | 'phone' | 'city' | 'currentRole',
    options: { type?: string; autoComplete?: string; required?: boolean; hint?: string } = {},
  ) => (
    <div className="f" data-required={options.required ? '' : undefined}>
      <label htmlFor={`${id}-${key}`}>{careers[key]}</label>
      <input
        id={`${id}-${key}`}
        name={key}
        type={options.type ?? 'text'}
        autoComplete={options.autoComplete}
        // A space keeps the label in the row until the field is filled (forms.css).
        placeholder={options.hint ?? ' '}
        required={options.required}
      />
    </div>
  )

  return (
    <form
      ref={form}
      className="qf ap"
      noValidate
      onSubmit={submit}
      onFocus={prepare}
      aria-busy={status === 'sending'}
      data-snap-ignore=""
    >
      {field('name', { autoComplete: 'name', required: true })}
      {field('email', { type: 'email', autoComplete: 'email', required: true })}
      {field('phone', { type: 'tel', autoComplete: 'tel', hint: careers.phonePlaceholder })}
      {field('city', { autoComplete: 'address-level2' })}
      {field('currentRole', { autoComplete: 'organization-title' })}
      <div className="f file" data-required="" data-filled={file ? '' : undefined}>
        <label htmlFor={`${id}-cv`}>{careers.cv}</label>
        <input
          id={`${id}-cv`}
          name="cv"
          type="file"
          accept={CV_ACCEPT}
          required
          onChange={pick}
          aria-describedby={`${id}-cv-hint`}
          data-hint={`${id}-cv-hint`}
        />
        <span className="fn" aria-hidden="true">
          {file}
        </span>
        <span className="fh" id={`${id}-cv-hint`}>
          {careers.cvHint}
        </span>
      </div>
      <div className="f w">
        <label htmlFor={`${id}-coverNote`}>{careers.coverNote}</label>
        <textarea
          id={`${id}-coverNote`}
          name="coverNote"
          placeholder={careers.coverNotePlaceholder}
        />
      </div>
      <div className="f chk w">
        <input id={`${id}-consent`} name="consent" type="checkbox" required />
        <label htmlFor={`${id}-consent`}>
          <ConsentLabel text={careers.consent} link={careers.privacyLink} href={privacy} />
        </label>
      </div>
      <div className="hp" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" aria-label={forms.honeypot} />
      </div>
      {siteKey ? <div className="ts" ref={botCheck} /> : null}
      {status === 'sent' ? (
        <div className="sent" ref={sent} tabIndex={-1} role="status">
          <p className="b24">{thanksFor(careers.thanks, name)}</p>
        </div>
      ) : (
        <div className="send">
          <span className="b12 err-t" id={errorId} aria-live="polite">
            {error}
          </span>
          <Button type="submit" variant={buttonVariant} disabled={status === 'sending'}>
            {status === 'sending' ? forms.sending : careers.submit}
          </Button>
        </div>
      )}
    </form>
  )
}
