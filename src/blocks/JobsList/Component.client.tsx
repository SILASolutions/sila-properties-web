'use client'

import { useState } from 'react'

import { ArrowLink } from '@/design/primitives/ArrowLink'
import { SmartLink } from '@/design/primitives/SmartLink'

import { SelectControl } from '../EnquiryBand/Component.client'

/**
 * The open roles and their filters (M9, BLUEPRINT §8.2): division, city and type, each the
 * reference's select. Every role is in the page (for search engines and without scripts); the
 * filters only hide what doesn't match.
 */
export type BoardJob = {
  id: number
  title: string
  href: string
  division: string
  city: string
  type: string
  /** The words for the meta line: division · city · type. */
  meta: string
}

type Filter = { label: string; all: string; options: { label: string; value: string }[] }

export type BoardStrings = { noMatch: string; viewRole: string }

export function JobBoard({
  id,
  jobs,
  filters,
  strings,
}: {
  id: string
  jobs: BoardJob[]
  filters: { division: Filter; city: Filter; type: Filter }
  strings: BoardStrings
}) {
  const [chosen, setChosen] = useState({ division: '', city: '', type: '' })
  const shown = jobs.filter(
    (job) =>
      (!chosen.division || job.division === chosen.division) &&
      (!chosen.city || job.city === chosen.city) &&
      (!chosen.type || job.type === chosen.type),
  )
  const keys = ['division', 'city', 'type'] as const

  return (
    <div className="jobs full">
      {/* The filters' lists take the wheel and the arrows; the roles are part of the page. */}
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
      <ul className="jl">
        {jobs.map((job) => (
          <li key={job.id} className="jr" hidden={!shown.includes(job)}>
            <h3 className="t40 jt">
              <SmartLink href={job.href}>{job.title}</SmartLink>
            </h3>
            <p className="b14 m">{job.meta}</p>
            <ArrowLink href={job.href}>{strings.viewRole}</ArrowLink>
          </li>
        ))}
      </ul>
      {shown.length ? null : (
        <p className="b14 m nm" role="status">
          {strings.noMatch}
        </p>
      )}
    </div>
  )
}
