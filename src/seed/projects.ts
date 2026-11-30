import type { Media, Project } from '@/payload-types'

import { refImage } from './images'

/**
 * The six projects of the SILA Properties design (reference/v7: the Portfolio's cards and each
 * project's page), for the Projects collection (ADR-0004). The text is the design's, word for
 * word, placeholders included: "[to confirm]" for every RERA number and Nine Kemps Corner's
 * "[Residences]" and "[Architect]", for the owner to replace.
 *
 * Photos: the cards are crops of the design's cards; the galleries are its gallery sheets
 * (gal-*), one slide each. The design's heroes carry their text, so until the owner's originals
 * arrive each hero uses one of the project's own renders (ADR-0004).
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

type Glance = NonNullable<Project['glance']>[number]

export type ProjectSeed = Pick<
  Project,
  | 'name'
  | 'category'
  | 'kickerNote'
  | 'tagline'
  | 'subtitle'
  | 'lead'
  | 'heroCaption'
  | 'galleryNote'
  | 'city'
  | 'state'
  | 'featured'
> & {
  slug: string
  order: number
  heroImage: Media | null
  cardImage: Media | null
  glance: Pick<Glance, 'icon' | 'text'>[]
  overview: { title: string; body: string }
  gallery: { image: Media }[]
}

const IMPRESSIONS = 'artist’s impressions'

/** The project's gallery: slides 1…count from its sheet. */
const galleryOf = (slug: string, name: string, count: number, what = 'Artist’s impression') =>
  Array.from({ length: count }, (_, i) => ({
    image: refImage(
      `gallery-${slug}-${i + 1}`,
      `${name}: ${what.toLowerCase()} ${i + 1} of ${count}`,
    ),
  }))

const card = (slug: string, name: string) => refImage(`project-${slug}`, `${name}, on its card`)

const project = (seed: Omit<ProjectSeed, 'slug' | 'state'>): ProjectSeed => ({
  ...seed,
  slug: slugOf(seed.name),
  state: 'Maharashtra',
})

export const PROJECTS: ProjectSeed[] = [
  project({
    name: '30 Little Gibbs',
    order: 1,
    featured: true,
    category: 'city-residences',
    kickerNote: null,
    tagline: 'Art Deco residences on Malabar Hill',
    subtitle: 'PRIVACY AT THE HEART OF THE HILL',
    lead: 'Art Deco residences, Malabar Hill',
    heroCaption: 'Artist’s impression',
    city: 'Mumbai',
    heroImage: refImage(
      'gallery-30-little-gibbs-5',
      '30 Little Gibbs at dusk: artist’s impression',
    ),
    cardImage: card('30-little-gibbs', '30 Little Gibbs'),
    glance: [
      { icon: 'building', text: '44 Storeys' },
      { icon: 'home', text: '21 Homes' },
      { icon: 'bed', text: '4, 5 and 6 BHK' },
      { icon: 'calendar', text: 'Completion December 2027' },
    ],
    overview: {
      title: 'OLD MUMBAI, REIMAGINED',
      body: '30 Little Gibbs rises on a quiet stretch of Malabar Hill, with views across South Mumbai and the sea. Rooted in the city’s heritage, it brings a contemporary Art Deco spirit to one of the city’s most storied neighbourhoods. Arched brass doors, generous ceiling heights and a spa created with The Wellness complete homes designed for calm, unhurried living.',
    },
    gallery: galleryOf('30-little-gibbs', '30 Little Gibbs', 6),
    galleryNote: IMPRESSIONS,
  }),
  project({
    name: 'Inner Circle',
    order: 2,
    featured: true,
    category: 'second-homes',
    kickerNote: 'Saral',
    tagline: 'Gated living by Pinakin Patel at Saral, Alibaug',
    subtitle: 'A PRIVATE CIRCLE',
    lead: 'Alibaug living by Pinakin Patel',
    heroCaption: 'Artist’s impression',
    city: 'Alibaug',
    heroImage: refImage('gallery-inner-circle-6', 'Inner Circle and its pool: artist’s impression'),
    cardImage: card('inner-circle', 'Inner Circle'),
    glance: [
      { icon: 'home', text: '66 Units (Phases 1, 2 and 3)' },
      { icon: 'bed', text: '2.5 to 3.5 BHK and Villas' },
      { icon: 'check', text: '39 Homes Delivered' },
      { icon: 'phase', text: 'Phase 3 Under Way' },
    ],
    overview: {
      title: 'WHERE WEEKENDS SLOW DOWN',
      body: 'Inner Circle is a gated community of condominiums and villas at Saral, 15 minutes from Mandwa Jetty. Designer Pinakin Patel created its homes and gardens to feel calm, open and close to nature. Residents share a pool, padel court, putting green, mini theatre and library lounge, while Phase 3 adds 26 condominiums and a villa.',
    },
    gallery: galleryOf('inner-circle', 'Inner Circle', 6),
    galleryNote: IMPRESSIONS,
  }),
  project({
    name: 'Shubham',
    order: 3,
    featured: true,
    category: 'city-residences',
    kickerNote: null,
    tagline: 'New homes for a well-loved Prarthana Samaj community',
    subtitle: 'YOUR LEGACY AWAITS',
    lead: 'Redevelopment at Prarthana Samaj',
    heroCaption: 'Artist’s impression',
    city: 'Mumbai',
    heroImage: refImage(
      'gallery-shubham-5',
      'Shubham’s roof terrace over the city: artist’s impression',
    ),
    cardImage: card('shubham', 'Shubham'),
    glance: [
      { icon: 'area', text: '1.3 Acres' },
      { icon: 'home', text: '154 Homes' },
      { icon: 'phase', text: 'Phases 1 and 2 Complete' },
      { icon: 'check', text: 'Occupancy Certificate Received' },
    ],
    overview: {
      title: 'NEW HOMES, FAMILIAR STREETS',
      body: 'Shubham renews a well-loved South Mumbai community across 1.3 acres at Prarthana Samaj. The redevelopment creates 154 homes and gives existing residents a modern building in the neighbourhood they call home. Phases 1 and 2 are complete, with the occupancy certificate received. Residents enjoy a gym, yoga room, crèche, multipurpose spaces and a landscaped terrace designed for the whole community.',
    },
    gallery: galleryOf('shubham', 'Shubham', 6),
    galleryNote: IMPRESSIONS,
  }),
  project({
    name: 'SILA Tower',
    order: 4,
    featured: true,
    category: 'workplaces',
    kickerNote: null,
    tagline: 'Grade A offices in Lower Parel',
    subtitle: 'DEVELOPED WITH OPERATOR INTELLIGENCE',
    lead: 'Occupier-first offices, Lower Parel',
    heroCaption: 'Artist’s impression',
    city: 'Mumbai',
    heroImage: refImage('gallery-sila-tower-1', 'SILA Tower’s lobby: artist’s impression'),
    cardImage: card('sila-tower', 'SILA Tower'),
    glance: [
      { icon: 'building', text: 'Ground + 26 Floors' },
      { icon: 'layers', text: '7,644 sq ft Floor Plates' },
      { icon: 'height', text: '4.2 m Floor-to-Floor Height' },
      { icon: 'leaf', text: 'Targeting LEED Platinum and WiredScore' },
      { icon: 'location', text: 'Nine-Minute Walk from Lower Parel Station' },
    ],
    overview: {
      title: 'MADE FOR THE WORKING DAY',
      body: 'SILA Tower is a Grade A office address designed around how businesses work. Drawing on the Group’s operating experience, our team planned the tower around what matters to occupiers each day: efficient floors, reliable systems and a seamless connected experience. FM360 brought operating insight into the design from the start, and Hereworks connects the building’s smart systems on one platform. The tower is targeting LEED Platinum and WiredScore certification.',
    },
    gallery: galleryOf('sila-tower', 'SILA Tower', 6),
    galleryNote: IMPRESSIONS,
  }),
  project({
    name: 'Nine Kemps Corner',
    order: 5,
    featured: false,
    category: 'city-residences',
    kickerNote: 'In planning',
    tagline: 'Family residences at Kemps Corner',
    subtitle: 'A HERITAGE ADDRESS, RENEWED',
    lead: 'Where Families Come Together',
    heroCaption: 'The site today',
    city: 'Mumbai',
    heroImage: refImage('gallery-nine-kemps-corner-1', 'The Nine Kemps Corner site today'),
    cardImage: card('nine-kemps-corner', 'Nine Kemps Corner'),
    glance: [
      { icon: 'home', text: '[Residences]' },
      { icon: 'architect', text: '[Architect]' },
    ],
    overview: {
      title: 'A BANQUET HALL AT HOME',
      body: 'Nine Kemps Corner sits beside the Kemps Corner flyover, at the heart of one of the city’s most established neighbourhoods, with views across the skyline. Its architecture carries the character of the old city into a contemporary building, planned for families who value community and continuity. A banquet hall, a garden and a family games room give residents space to gather, celebrate and spend time together.',
    },
    gallery: galleryOf('nine-kemps-corner', 'Nine Kemps Corner', 1, 'The site today'),
    galleryNote: 'the site today',
  }),
  project({
    name: 'The Collective',
    order: 6,
    featured: false,
    category: 'second-homes',
    kickerNote: 'In planning',
    tagline: 'Five villas on 3.5 acres at Mhatroli',
    subtitle: 'A WORLD OF ITS OWN',
    lead: 'Alibaug in Private',
    heroCaption: 'Renders to follow',
    city: 'Alibaug',
    heroImage: null,
    cardImage: null,
    glance: [
      { icon: 'home', text: '5 Villas' },
      { icon: 'area', text: '3.5 Acres' },
      { icon: 'area', text: 'Plots of Half an Acre to a Full Acre' },
    ],
    overview: {
      title: 'SPACE, SECLUSION, OPEN SKIES',
      body: 'The Collective is SILA’s most private offering: five villas on 3.5 acres at Mhatroli, each set on a plot of half an acre to a full acre. It gives a small number of families space, seclusion and a home planned around their own way of living, surrounded by calm, greenery and open skies.',
    },
    gallery: [],
    galleryNote: 'Renders to follow',
  }),
]

/** The design shows every RERA number as "[to confirm]"; the owner supplies the real ones. */
export const RERA_PLACEHOLDER = '[to confirm]'
