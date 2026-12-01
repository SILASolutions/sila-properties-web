/**
 * The six projects of the SILA Properties design (reference/v7, Portfolio), for the Projects
 * collection. Their full pages (hero, at a glance, gallery, RERA) come with M3's content model.
 */

/**
 * A URL slug for a project's name. The seed sets it: Payload's slug field can't build one from
 * a localized field through the local API.
 */
export const slugOf = (name: string) =>
  name
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export type ProjectSeed = {
  name: string
  slug: string
  city: string
  state: string
}

export const PROJECTS: ProjectSeed[] = [
  ['30 Little Gibbs', 'Mumbai'],
  ['Inner Circle', 'Alibaug'],
  ['Shubham', 'Mumbai'],
  ['SILA Tower', 'Mumbai'],
  ['Nine Kemps Corner', 'Mumbai'],
  ['The Collective', 'Alibaug'],
].map(([name, city]) => ({ name: name!, slug: slugOf(name!), city: city!, state: 'Maharashtra' }))
