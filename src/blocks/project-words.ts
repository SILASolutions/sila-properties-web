import type { Project, UiString } from '@/payload-types'

export type ProjectWords = UiString['project']

/** A project's kicker, on its card, panel and hero: the category's name, then the note ("Saral"). */
export function kickerOf(project: Pick<Project, 'category' | 'kickerNote'>, words: ProjectWords) {
  const category = {
    'city-residences': words.cityResidences,
    'second-homes': words.secondHomes,
    workplaces: words.workplaces,
  }[project.category]
  return [category, project.kickerNote].filter(Boolean).join(' · ')
}
