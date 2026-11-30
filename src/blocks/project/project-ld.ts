import type { Project } from '@/payload-types'

/**
 * A project's registrations that are real numbers: a "[…]" placeholder, as the seed writes what
 * the owner still has to give, shows on the page for review but is never told to search engines.
 */
export function registrationsOf(project: Pick<Project, 'rera'>) {
  return (project.rera?.registrations ?? []).filter(
    (item) => item.number && !/^\[.*\]$/.test(item.number.trim()),
  )
}

/**
 * A project as search engines read it (M8, ADR-0008): a Residence for homes, a Place for
 * workplaces, with its address, its point on the map when the record has one, and each RERA
 * registration as an identifier. Everything comes from the project's record.
 */
export function projectLd(
  project: Pick<
    Project,
    'name' | 'tagline' | 'lead' | 'category' | 'city' | 'state' | 'geo' | 'rera'
  >,
  { url, image }: { url: string; image?: string | null },
) {
  const authority = project.rera?.authority || undefined
  const registrations = registrationsOf(project)
  const { lat, lng } = project.geo ?? {}
  const address = Object.fromEntries(
    Object.entries({
      addressLocality: project.city,
      addressRegion: project.state,
      addressCountry: 'IN',
    }).filter(([, value]) => value),
  )
  return {
    '@context': 'https://schema.org',
    '@type': project.category === 'workplaces' ? 'Place' : 'Residence',
    '@id': `${url}#place`,
    name: project.name,
    ...(project.tagline || project.lead ? { description: project.tagline || project.lead } : {}),
    url,
    ...(image ? { image: [image] } : {}),
    address: { '@type': 'PostalAddress', ...address },
    ...(typeof lat === 'number' && typeof lng === 'number'
      ? { geo: { '@type': 'GeoCoordinates', latitude: lat, longitude: lng } }
      : {}),
    ...(registrations.length
      ? {
          identifier: registrations.map((item) => ({
            '@type': 'PropertyValue',
            ...(authority ? { propertyID: authority } : {}),
            value: item.number,
            ...(item.label ? { name: item.label } : {}),
          })),
        }
      : {}),
  }
}

/** The project's registrations as one line for its description: "MahaRERA P5190001, P5190002". */
export function reraLine(project: Pick<Project, 'rera'>): string {
  const numbers = registrationsOf(project).map((item) => item.number)
  if (!numbers.length) return ''
  return [project.rera?.authority, numbers.join(', ')].filter(Boolean).join(' ')
}
