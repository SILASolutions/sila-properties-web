import type { Project } from '@/payload-types'

import { PROJECTS } from './projects'

const stamp = { updatedAt: '2026-11-30T00:00:00.000Z', createdAt: '2026-11-30T00:00:00.000Z' }

/**
 * A seeded project as a document, for block seeds that point at projects (the showcase, the next
 * project): blocks render it in tests and the kitchen sink, and the seed swaps it for the
 * project's id by its slug (to-input.ts).
 */
export function projectDoc(slug: string): Project {
  const i = PROJECTS.findIndex((p) => p.slug === slug)
  const seed = PROJECTS[i]
  if (!seed) throw new Error(`No seeded project "${slug}"`)
  return {
    ...seed,
    id: i + 1,
    geo: {},
    rera: { authority: 'MahaRERA', registrations: [], website: null, qr: null },
    ...stamp,
  } as unknown as Project
}
