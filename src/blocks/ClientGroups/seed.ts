import type { Client, ClientGroupsBlock, Project } from '@/payload-types'
import { CLIENT_NAME_GROUPS, PROJECT_GROUPS } from '@/seed/company'
import { PROJECTS } from '@/seed/projects'

const STAMP = '2026-11-05T00:00:00.000Z'

/**
 * A seeded project, as a page holds it once read (populated). The kitchen sink shows it as it
 * is; the seed swaps it for the project's id (src/seed/to-input.ts).
 */
export function projectDoc(entry: string): Project {
  const project = PROJECTS.find((candidate) => candidate.entry === entry)
  if (!project) throw new Error(`No seeded project "${entry}".`)
  return {
    id: 0,
    name: project.name,
    slug: project.slug,
    city: project.city,
    state: project.state,
    geo: project.geo ?? {},
    createdAt: STAMP,
    updatedAt: STAMP,
  }
}

/** A seeded client, populated in the same way. */
export const clientDoc = (name: string): Client => ({
  id: 0,
  name,
  showOnHome: false,
  createdAt: STAMP,
  updatedAt: STAMP,
})

/** Clients, "Our clients": the reference's project groups and client names, on ink. */
export const clientGroupsSeed: ClientGroupsBlock = {
  blockType: 'clientGroups',
  header: {
    layout: 'split',
    label: 'Our clients',
    title: 'A PORTFOLIO OF EXCELLENCE.',
    compactTitle: true,
    lede: 'We are proud to serve some of India’s most respected developers, corporates and institutions, many of whom have grown with us from a single site to a national portfolio.',
  },
  projectGroups: PROJECT_GROUPS.map(([title, entries]) => ({
    title,
    projects: entries.map(projectDoc),
  })),
  nameGroups: CLIENT_NAME_GROUPS.map(([title, names]) => ({
    title,
    clients: names.map(clientDoc),
  })),
  section: { theme: 'ink', spacingTop: '150', spacingBottom: '150' },
}
