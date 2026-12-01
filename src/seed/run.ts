import { type CollectionSlug, type Payload, type Where } from 'payload'

import { CLIENT_NAME_GROUPS, LEADERS, MILESTONES } from './company'
import { DIVISIONS } from './divisions'
import { ENQUIRY_FORM } from './forms'
import { seedGlobals } from './globals'
import { jobDescription, JOBS } from './jobs'
import { resolveImages } from './media'
import { PAGES, seedPath } from './pages'
import { PROJECTS, RERA_PLACEHOLDER, slugOf } from './projects'
import { HOME_CLIENTS, SECTORS } from './sectors'
import { STATS } from './stats'
import { imagesIn, type SeedRefs, toInput } from './to-input'

/**
 * The SILA Properties site from CMS data: stats, people, milestones, projects, the enquiry form,
 * the globals and every page, in English, with the design's content (reference/v7). Divisions,
 * sectors, clients and jobs are engine collections the design doesn't fill, so their lists are
 * empty (ADR-0001).
 *
 * Every record is upserted by its natural key (a stat's key, a page's path …), so the seed can
 * run again: it brings seeded records back to the design's content and leaves users and anything
 * else editors added alone. Photos are uploaded from src/seed/photos when supplied there; until
 * then their frames stay empty.
 */

type Id = number

type Seed = {
  payload: Payload
  /** Filled as the seed goes; a missing entry is a broken seed, so `need` throws. */
  lookups: {
    stats: Map<string, Id>
    divisions: Map<string, Id>
    sectors: Map<string, Id>
    clients: Map<string, Id>
    projects: Map<string, Id>
    forms: Map<string, Id>
    pages: Map<string, Id>
    media: Map<string, Id | null>
  }
  refs: SeedRefs
}

function need(map: Map<string, Id>, key: string, what: string): Id {
  const id = map.get(key)
  if (id === undefined) throw new Error(`The seed has no ${what} "${key}".`)
  return id
}

/** Creates or updates the record matching `where`; published where the collection has drafts. */
async function upsert(
  { payload }: Seed,
  collection: CollectionSlug,
  where: Where,
  data: Record<string, unknown>,
  { createOnly = false } = {},
): Promise<Id> {
  const drafts = Boolean(payload.collections[collection]?.config.versions?.drafts)
  const values = drafts ? { ...data, _status: 'published' } : data
  const { docs } = await payload.find({ collection, where, limit: 1, depth: 0, draft: true })
  const existing = docs[0]
  if (existing) {
    if (!createOnly) await payload.update({ collection, id: existing.id, data: values })
    return existing.id as Id
  }
  const created = await payload.create({ collection, data: values as never })
  return created.id as Id
}

/** A seed document's own fields: without its fixture id and timestamps. */
const fieldsOf = <T extends { id?: unknown; createdAt?: unknown; updatedAt?: unknown }>({
  id: _id,
  createdAt: _c,
  updatedAt: _u,
  ...rest
}: T) => rest

async function seedCollections(seed: Seed) {
  const { lookups, refs } = seed
  for (const stat of STATS) {
    lookups.stats.set(stat.key, await upsert(seed, 'stats', { key: { equals: stat.key } }, stat))
  }

  for (const division of DIVISIONS) {
    lookups.divisions.set(
      division.slug,
      await upsert(
        seed,
        'divisions',
        { slug: { equals: division.slug } },
        toInput(fieldsOf(division), refs),
      ),
    )
  }

  for (const [i, name] of SECTORS.entries()) {
    lookups.sectors.set(
      name,
      await upsert(
        seed,
        'sectors',
        { name: { equals: name } },
        { name, slug: slugOf(name), generateSlug: false, order: i + 1 },
      ),
    )
  }

  const clients = [
    ...HOME_CLIENTS.map((name) => ({ name, showOnHome: true })),
    ...CLIENT_NAME_GROUPS.flatMap(([, names]) =>
      names.map((name) => ({ name, showOnHome: false })),
    ),
  ]
  const seen = new Set<string>()
  for (const [i, client] of clients.entries()) {
    if (seen.has(client.name)) continue
    seen.add(client.name)
    lookups.clients.set(
      client.name,
      await upsert(seed, 'clients', { name: { equals: client.name } }, { ...client, order: i + 1 }),
    )
  }

  for (const person of LEADERS) {
    await upsert(seed, 'people', { name: { equals: person.name } }, toInput(fieldsOf(person), refs))
  }

  for (const milestone of MILESTONES) {
    await upsert(
      seed,
      'milestones',
      { and: [{ year: { equals: milestone.year } }, { order: { equals: milestone.order } }] },
      fieldsOf(milestone),
    )
  }
}

/** The enquiry form every enquiry band and the contact block use; its consent box links to the privacy page. */
async function seedForm(seed: Seed) {
  const privacy = need(seed.lookups.pages, '/privacy', 'page')
  const data = {
    ...fieldsOf(ENQUIRY_FORM),
    fields: (ENQUIRY_FORM.fields ?? []).map((field) =>
      field.blockType === 'consent' ? { ...field, page: privacy } : field,
    ),
  }
  seed.lookups.forms.set(
    ENQUIRY_FORM.title,
    await upsert(seed, 'forms', { title: { equals: ENQUIRY_FORM.title } }, data),
  )
}

/** The design's six projects, keyed by slug; their full pages come with M3's content model. */
async function seedProjects(seed: Seed) {
  for (const project of PROJECTS) {
    const id = await upsert(
      seed,
      'projects',
      { slug: { equals: project.slug } },
      {
        ...toInput(project, seed.refs),
        generateSlug: false,
        // The design's placeholder, for the owner to replace with the real number (ADR-0004).
        rera: { authority: 'MahaRERA', registrations: [{ number: RERA_PLACEHOLDER }] },
      },
    )
    seed.lookups.projects.set(project.slug, id)
  }
}

/** Open roles, when the seed has any (the design shows none). */
async function seedJobs(seed: Seed) {
  for (const job of JOBS) {
    await upsert(
      seed,
      'jobs',
      { slug: { equals: job.slug } },
      {
        title: job.title,
        slug: job.slug,
        generateSlug: false,
        division: job.division ? seed.refs.division(job.division) : null,
        city: job.city,
        type: job.type,
        experience: job.experience,
        openings: job.openings,
        closingDate: job.closingDate ?? null,
        description: jobDescription(job),
        status: 'open',
      },
    )
  }
}

/** Makes sure every page exists (pages link to each other, so they need ids first). */
async function ensurePages(seed: Seed) {
  const { lookups } = seed
  for (const page of PAGES) {
    const parent = page.parent ? need(lookups.pages, `/${page.parent}`, 'parent page') : null
    const id = await upsert(
      seed,
      'pages',
      {
        and: [
          { slug: { equals: page.slug } },
          parent ? { parent: { equals: parent } } : { parent: { exists: false } },
        ],
      },
      { title: page.title, slug: page.slug, generateSlug: false, parent },
      { createOnly: true },
    )
    lookups.pages.set(seedPath(page), id)
  }
}

/** Fills every page with its blocks, links resolved to the pages they point at. */
async function fillPages({ payload, lookups, refs }: Seed) {
  for (const page of PAGES) {
    await payload.update({
      collection: 'pages',
      id: need(lookups.pages, seedPath(page), 'page'),
      data: {
        title: page.title,
        slug: page.slug,
        generateSlug: false,
        parent: page.parent ? need(lookups.pages, `/${page.parent}`, 'parent page') : null,
        hideFooterOnDesktop: page.hideFooterOnDesktop ?? false,
        sideways: page.sideways ?? false,
        layout: toInput(page.layout, refs),
        meta: {
          title: page.metaTitle ?? page.title,
          description: page.description,
          noindex: page.noindex ?? false,
        },
        _status: 'published',
      } as never,
    })
  }
}

/** Seeds the site; returns the reference photos still to be supplied. */
export async function seedSite(
  payload: Payload,
  log: (step: string) => void = () => {},
): Promise<{ missingPhotos: string[] }> {
  const lookups: Seed['lookups'] = {
    stats: new Map(),
    divisions: new Map(),
    sectors: new Map(),
    clients: new Map(),
    projects: new Map(),
    forms: new Map(),
    pages: new Map(),
    media: new Map(),
  }
  const refs: SeedRefs = {
    stat: (key) => need(lookups.stats, key, 'stat'),
    media: (image) => lookups.media.get(image.filename) ?? null,
    division: (slug) => need(lookups.divisions, slug, 'division'),
    form: (title) => need(lookups.forms, title, 'form'),
    project: (slug) => need(lookups.projects, slug, 'project'),
    client: (name) => need(lookups.clients, name, 'client'),
    page: (path) => lookups.pages.get(path),
  }
  const seed: Seed = { payload, lookups, refs }

  log('photos…')
  const { ids, missing } = await resolveImages(
    payload,
    imagesIn([DIVISIONS, LEADERS, PROJECTS, PAGES.map((page) => page.layout)]),
  )
  ids.forEach((id, filename) => lookups.media.set(filename, id))

  log('stats, divisions, sectors, clients, people and milestones…')
  await seedCollections(seed)
  log('pages…')
  await ensurePages(seed)
  log('the enquiry form…')
  await seedForm(seed)
  log('header, footer, site settings and UI strings…')
  await seedGlobals(payload, refs)
  log('projects…')
  await seedProjects(seed)
  log('sample jobs…')
  await seedJobs(seed)
  log('page content…')
  await fillPages(seed)
  return { missingPhotos: missing }
}
