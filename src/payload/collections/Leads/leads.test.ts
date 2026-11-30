import { describe, expect, it } from 'vitest'

import type { Lead } from '@/payload-types'

import { LEAD_COLUMNS, leadRow, toCsv } from './export-csv'
import { tallyBy } from './report'

describe('toCsv', () => {
  it('quotes every cell, starts with a byte-order mark and ends rows with CRLF', () => {
    const csv = toCsv([{ a: 'x, "y"', b: null }], ['a', 'b'])
    expect(csv).toBe('\uFEFF"a","b"\r\n"x, ""y""",""\r\n')
  })

  it('never hands a spreadsheet a formula', () => {
    const csv = toCsv(
      [{ a: '=HYPERLINK("x")', b: '+1 555', c: '@sum', d: '-2' }],
      ['a', 'b', 'c', 'd'],
    )
    expect(csv.split('\r\n')[1]).toBe(`"'=HYPERLINK(""x"")","'+1 555","'@sum","'-2"`)
  })
})

describe('leadRow', () => {
  it('names the project, assignee and form, and keeps the visit and the attribution', () => {
    const lead = {
      id: 1,
      name: 'Asha Rao',
      email: 'asha@example.com',
      createdAt: '2026-11-06T10:00:00.000Z',
      updatedAt: '2026-11-06T10:00:00.000Z',
      project: { id: 2, name: 'Inner Circle' },
      profile: 'investor',
      visitDate: '2027-01-05T12:00:00.000Z',
      assignee: { id: 3, name: 'Sales One', email: 'sales@example.com' },
      sourceForm: { id: 4, title: 'Enquiry' },
      status: 'new',
      source: 'linkedin',
      utm: { source: 'linkedin', medium: 'social', campaign: 'launch' },
      locale: 'hi',
    } as unknown as Lead
    const row = leadRow(lead)
    expect(Object.keys(row)).toEqual(LEAD_COLUMNS)
    expect(row).toMatchObject({
      project: 'Inner Circle',
      iAm: 'investor',
      visitDate: '2027-01-05',
      assignee: 'Sales One',
      form: 'Enquiry',
      utmCampaign: 'launch',
      language: 'hi',
    })
  })
})

describe('tallyBy', () => {
  it('counts by label, most first, ties alphabetically', () => {
    const leads = ['google.com', 'direct', 'google.com', 'linkedin', 'direct', 'google.com']
    expect(tallyBy(leads, (source) => source)).toEqual([
      { label: 'google.com', count: 3 },
      { label: 'direct', count: 2 },
      { label: 'linkedin', count: 1 },
    ])
  })
})
