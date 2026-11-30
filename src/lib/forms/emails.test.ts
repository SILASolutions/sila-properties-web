import { describe, expect, it } from 'vitest'

import { fillTemplate, recipientsFor, teamEmail } from './emails'

describe('recipientsFor', () => {
  const routing = {
    rules: [
      { option: 'facilities', to: ['fm@example.com', 'fm2@example.com'] },
      { option: 'food', to: ['food@example.com'] },
    ],
    to: ['hello@example.com'],
  }

  it('routes by the chosen division, else to the default inboxes', () => {
    expect(recipientsFor(routing, 'facilities')).toEqual(['fm@example.com', 'fm2@example.com'])
    expect(recipientsFor(routing, 'careers')).toEqual(['hello@example.com'])
    expect(recipientsFor(routing, undefined)).toEqual(['hello@example.com'])
    expect(recipientsFor(null, 'food')).toEqual([])
  })
})

describe('fillTemplate', () => {
  it('greets the visitor by first name and names the site', () => {
    expect(
      fillTemplate('Dear {name}, thanks for writing to {site}.', {
        name: ' Asha Rao ',
        site: 'Example',
      }),
    ).toBe('Dear Asha, thanks for writing to Example.')
  })
})

describe('teamEmail', () => {
  it('names the enquirer and division, and links to the lead', () => {
    const { subject, text } = teamEmail(
      {
        id: 7,
        name: 'Asha Rao',
        email: 'asha@example.com',
        company: 'Acme',
        message: 'Two towers in Pune.',
        locale: 'hi',
        source: 'linkedin',
        utm: { source: 'linkedin', campaign: 'launch' },
        answers: { name: 'Asha Rao', sites: '2', consent: true },
      },
      { division: 'Facilities', form: 'Enquiry', adminUrl: 'https://site.test' },
    )
    expect(subject).toBe('New enquiry for Facilities: Acme (Asha Rao)')
    expect(text).toContain('Email: asha@example.com')
    expect(text).toContain('sites: 2')
    expect(text).toContain('Source: linkedin (linkedin / launch)')
    expect(text).toContain('Open the lead: https://site.test/admin/collections/leads/7')
    expect(text).not.toContain('consent')
  })
  it('names a project enquiry by its project, and each answer by its field and option', () => {
    const { subject, text } = teamEmail(
      {
        id: 8,
        name: 'Meera Shah',
        email: 'meera@example.com',
        answers: { project: 'inner-circle', iAm: 'investor', visitDate: '05 / 01 / 2027' },
      },
      {
        about: 'Inner Circle',
        form: 'Enquiry',
        adminUrl: 'https://site.test',
        fields: [
          {
            name: 'project',
            label: 'Select your project',
            options: [{ label: 'Inner Circle', value: 'inner-circle' }],
          },
          { name: 'iAm', label: 'I am a', options: [{ label: 'Investor', value: 'investor' }] },
          { name: 'visitDate', label: 'Preferred visit date' },
        ],
      },
    )
    expect(subject).toBe('New enquiry for Inner Circle: Meera Shah')
    expect(text).toContain('Select your project: Inner Circle')
    expect(text).toContain('I am a: Investor')
    expect(text).toContain('Preferred visit date: 05 / 01 / 2027')
  })
})
