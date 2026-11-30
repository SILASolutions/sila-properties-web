import { paragraph, richText } from './lexical'

/**
 * Three sample jobs, one each for Facilities, Equipment and Food (M9), so /careers and its tests
 * have roles to show. They're samples: HR replaces them before launch (ADR-0011). Closing dates
 * are fixed, so the seed stays the same from run to run.
 */
export type JobSeed = {
  slug: string
  title: string
  division: string
  city: string
  type: 'full-time' | 'contract' | 'internship'
  experience: string
  openings: number
  closingDate?: string
  description: string[]
}

export const JOBS: JobSeed[] = [
  {
    slug: 'facility-manager-mumbai',
    title: 'Facility Manager',
    division: 'facilities',
    city: 'Mumbai',
    type: 'full-time',
    experience: '6 to 10 years',
    openings: 1,
    closingDate: '2027-03-31T12:00:00.000Z',
    description: [
      'Lead the facility management of a commercial campus: housekeeping, technical services, security and front office, delivered to the standards the client expects every day.',
      'You will run the site team, keep the maintenance schedule, report on service levels and be the client’s first point of contact.',
    ],
  },
  {
    slug: 'service-engineer-mhe-pune',
    title: 'Service Engineer, Material Handling Equipment',
    division: 'equipment',
    city: 'Pune',
    type: 'full-time',
    experience: '3 to 6 years',
    openings: 2,
    description: [
      'Keep forklifts, stackers and reach trucks running at customer sites: preventive maintenance, breakdown repairs and operator support.',
      'You will plan service visits, record work in the maintenance system and help customers get the most from their fleet.',
    ],
  },
  {
    slug: 'catering-supervisor-bengaluru',
    title: 'Catering Supervisor',
    division: 'food',
    city: 'Bengaluru',
    type: 'contract',
    experience: '2 to 5 years',
    openings: 1,
    description: [
      'Run a corporate cafeteria’s daily service: menus, kitchen hygiene, food safety records and a team that serves with care.',
      'You will work with the chef and the client’s facilities team to keep every meal on time and on standard.',
    ],
  },
]

export const jobDescription = (job: JobSeed) =>
  richText(...job.description.map((text) => paragraph(text)))
