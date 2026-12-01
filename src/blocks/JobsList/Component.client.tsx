'use client'

import { useState } from 'react'

import { Button } from '@/design/primitives/Button'
import { SmartLink } from '@/design/primitives/SmartLink'

import { SelectControl } from '../EnquiryBand/Component.client'

/**
 * The open roles (reference/v7 d-careers-1, M7): a row per role between rules, its title, its
 * team, where and how, and Apply. Every role is in the page (for search engines and without
 * scripts); the filters, when the block shows them, only hide what doesn't match.
 */
export type BoardJob = {
  id: number
  title: string
  href: string
  team: string
  city: string
  type: string
  /** Where and how: the city and the type, drawn with a dot between. */
  meta: string[]
}

type Filter = { label: string; all: string; options: { label: string; value: string }[] }

export type BoardStrings = { noMatch: string; apply: string }

export function JobBoard({
  id,
  jobs,
  filters,
  strings,
}: {
  id: string
  jobs: BoardJob[]
  /** None: every role shows, as the design draws the list. */
  filters?: { team: Filter; city: Filter; type: Filter }
  strings: BoardStrings
}) {
  const [chosen, setChosen] = useState({ team: '', city: '', type: '' })
  const shown = jobs.filter(
    (job) =>
      (!chosen.team || job.team === chosen.team) &&
      (!chosen.city || job.city === chosen.city) &&
      (!chosen.type || job.type === chosen.type),
  )
  const keys = ['team', 'city', 'type'] as const

  return (
    <div className="jobs full">
      {filters ? (
        // The filters' lists take the wheel and the arrows; the roles are part of the page.
        <div className="jf" data-snap-ignore="">
          {keys.map((key) => {
            const filter = filters[key]
            return (
              <SelectControl
                key={key}
                id={`${id}-${key}`}
                name={key}
                label={filter.label}
                placeholder={filter.all}
                options={[{ label: filter.all, value: '' }, ...filter.options]}
                onChange={(value) => setChosen((now) => ({ ...now, [key]: value }))}
              />
            )
          })}
        </div>
      ) : null}
      <ul className="jl">
        {jobs.map((job) => (
          <li key={job.id} className="jr" hidden={!shown.includes(job)}>
            <h3 className="t56 jt" id={`${id}-${job.id}`}>
              <SmartLink href={job.href}>{job.title}</SmartLink>
            </h3>
            <p className="b18 jr-t">{job.team}</p>
            <p className="b18 jr-m">
              {job.meta.map((part) => (
                <span key={part}>{part}</span>
              ))}
            </p>
            <Button
              href={`${job.href}#apply`}
              variant="outline"
              className="jr-a"
              describedBy={`${id}-${job.id}`}
            >
              {strings.apply}
            </Button>
          </li>
        ))}
      </ul>
      {shown.length ? null : (
        <p className="b15 nm" role="status">
          {strings.noMatch}
        </p>
      )}
    </div>
  )
}
