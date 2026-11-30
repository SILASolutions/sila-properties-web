import { paragraph, richText } from './lexical'

/**
 * Open roles. The SILA Properties design shows none ("There are no open roles right now"), so
 * the seed has none; HR adds them in the admin.
 */
export type JobSeed = {
  slug: string
  title: string
  division?: string
  city: string
  type: 'full-time' | 'contract' | 'internship'
  experience: string
  openings: number
  closingDate?: string
  description: string[]
}

export const JOBS: JobSeed[] = []

export const jobDescription = (job: JobSeed) =>
  richText(...job.description.map((text) => paragraph(text)))
