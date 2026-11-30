import { PROJECT_GROUPS } from './company'

/** The reference's project photos (its CL_IMG): a project → its image, assets/img/cl-<key>.jpg. */
const PHOTOS: Record<string, string> = {
  'Godrej One & Godrej Two, Mumbai': 'godrej',
  'Altimus, Mumbai': 'altimus',
  'Piramal Agastya, Mumbai': 'agastya',
  'Brigade Tech Gardens, Bengaluru': 'brigade',
  '25 South, Mumbai': '25south',
  'Lodha Parkside, Mumbai': 'lodha',
  'Oberoi Springs, Mumbai': 'oberoi',
  'Piramal Mahalaxmi, Mumbai': 'mahalaxmi',
  'Raheja Atlantis, Mumbai': 'raheja',
  'Prestige Lakeside Habitat, Bengaluru': 'prestige',
  'Four Seasons, Mumbai': 'fourseasons',
  'Bombay Gymkhana': 'bombaygym',
  'Khar Gymkhana': 'khargym',
  'Royal Connaught Boat Club': 'rcbc',
  'BITS School of Management, Mumbai': 'bits',
  'GITAM University': 'gitam',
  'Canadian International School, Bengaluru': 'cis',
  'B.D. Somani School, Mumbai': 'bdsomani',
  'JSW Group': 'jsw',
  Decathlon: 'decathlon',
  Edelweiss: 'edelweiss',
  'Piramal Finance & Piramal Realty': 'piramalfin',
  'PR Jindal Group': 'prjindal',
  '27 Summit': '27summit',
}

/** Photos cropped away from the centre (the reference's CL_FP), in percent. */
const FOCAL: Record<string, { x: number; y: number }> = { piramalfin: { x: 91, y: 50 } }

/** The reference's project groups, as Sectors (by name); the mixed group is set per project. */
const GROUP_SECTOR: Record<string, string | null> = {
  Commercial: 'Commercial Offices & IT Parks',
  Residential: 'Residential & Mixed-Use Developments',
  'Hospitality & Clubs': 'Hospitality & Clubs',
  Education: 'Education Campuses',
  'Industrial & Retail': null,
  Advisory: null,
}
const PROJECT_SECTOR: Record<string, string> = {
  'JSW Group': 'Industrial Parks & Manufacturing',
  Decathlon: 'Retail Stores & Banks',
}

/**
 * Cities that end a project's name in the reference ("Altimus, Mumbai"), with their state and
 * their centre's coordinates for the project map (M11). Other projects get no place: the
 * reference gives none, and the owner adds them.
 */
export const CITIES: Record<string, { state: string; lat: number; lng: number }> = {
  Mumbai: { state: 'Maharashtra', lat: 19.076, lng: 72.8777 },
  Bengaluru: { state: 'Karnataka', lat: 12.9716, lng: 77.5946 },
  Noida: { state: 'Uttar Pradesh', lat: 28.5355, lng: 77.391 },
  Kochi: { state: 'Kerala', lat: 9.9312, lng: 76.2673 },
}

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
  /** As the reference lists it, city included ("Altimus, Mumbai"); its slug is the seed's key. */
  entry: string
  /** The name, without the city ("Altimus"); other suffixes stay ("Taj, Pilibhit House"). */
  name: string
  slug: string
  city: string | null
  state: string | null
  geo: { lat: number; lng: number } | null
  /** A Sectors name, or null where the reference gives none. */
  sector: string | null
  division: 'facilities' | 'advisory'
  /** The photo's file name (assets/img), with its alt text and focal point. */
  photo: { filename: string; alt: string; focalX?: number; focalY?: number } | null
}

/**
 * The reference's projects (its CLIENTS), for the Projects collection (M6; the directory is
 * M11). The Advisory group's are advisory clients; the rest are sites SILA manages.
 */
export const PROJECTS: ProjectSeed[] = PROJECT_GROUPS.flatMap(([group, names]) =>
  names.map((name) => {
    const suffix = name.split(', ').at(-1) ?? ''
    const city = name.includes(', ') && suffix in CITIES ? suffix : null
    const place = city ? CITIES[city]! : null
    const photo = PHOTOS[name]
    const focal = photo ? FOCAL[photo] : undefined
    return {
      entry: name,
      name: city ? name.slice(0, -(city.length + 2)) : name,
      slug: slugOf(name),
      city,
      state: place?.state ?? null,
      geo: place ? { lat: place.lat, lng: place.lng } : null,
      sector: PROJECT_SECTOR[name] ?? GROUP_SECTOR[group] ?? null,
      division: group === 'Advisory' ? 'advisory' : 'facilities',
      photo: photo
        ? { filename: `cl-${photo}.jpg`, alt: name, focalX: focal?.x, focalY: focal?.y }
        : null,
    }
  }),
)
