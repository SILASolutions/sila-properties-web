import { existsSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { ICON_NAMES } from '@/visual-editor/icon-names'

import { ADMIN_MAP, ICONS, iconOf, quickActions } from '../admin-map'
import { GUIDES, guidesFor, guidesOn, onScreen, SHOTS } from './guides'
import { tourFor } from './tours'

const PUBLIC = path.resolve(__dirname, '../../../../public/admin-help')

describe('the guides', () => {
  it('have a slug and a picture name each of their own', () => {
    const slugs = GUIDES.map((g) => g.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    const names = SHOTS.map((s) => s.name)
    expect(new Set(names).size).toBe(names.length)
  })

  it.each(SHOTS.map((shot) => [shot.name]))(
    '%s has its picture (pnpm help:screenshots)',
    (name) => {
      expect(existsSync(path.join(PUBLIC, `${name}.png`))).toBe(true)
    },
  )

  it('match a screen exactly, or below a trailing *', () => {
    expect(onScreen('/admin', '/admin')).toBe(true)
    expect(onScreen('/admin', '/admin/collections/pages')).toBe(false)
    expect(onScreen('/admin/collections/pages*', '/admin/collections/pages/12')).toBe(true)
    expect(onScreen('/admin/collections/pages/*', '/admin/collections/pages')).toBe(false)
  })

  it('put the guides to a screen first, the most specific at the top', () => {
    expect(guidesOn('/admin', ['editor'])[0]?.slug).toBe('getting-started')
    const editing = guidesOn('/admin/collections/pages/12', ['editor']).map((g) => g.slug)
    expect(editing).toEqual(expect.arrayContaining(['edit-page', 'sections', 'seo']))
  })

  it('show each role only the guides it can use', () => {
    const hr = guidesFor(['hr']).map((g) => g.slug)
    expect(hr).toEqual(expect.arrayContaining(['getting-started', 'jobs', 'applications']))
    expect(hr).not.toContain('edit-page')
    expect(hr).not.toContain('leads')
    expect(guidesFor(['superAdmin'])).toHaveLength(GUIDES.length)
  })
})

describe('the tours', () => {
  it('welcome everyone on the dashboard, in words for their role', () => {
    const editor = tourFor('/admin', ['editor'])!
    const sales = tourFor('/admin', ['sales'])!
    expect(editor.id).toBe('dashboard')
    const start = (tour: typeof editor) =>
      tour.steps.find((s) => s.target === '[data-tour="quick-actions"]')?.text
    expect(start(editor)).toMatch(/change a page/)
    expect(start(sales)).toMatch(/enquiries/)
  })

  it('show content roles how editing works, with the button their role uses', () => {
    const targets = (roles: Parameters<typeof tourFor>[1]) =>
      tourFor('/admin/collections/pages/12', roles)!.steps.map((s) => s.target)
    expect(targets(['editor'])).toContain('#action-submit-for-review')
    expect(targets(['publisher'])).toContain('#action-save')
    expect(tourFor('/admin/collections/pages/create', ['editor'])).toBeNull()
    expect(tourFor('/admin/collections/pages/12', ['hr'])).toBeNull()
  })

  it('show the visual editor once, with the button each role uses, and its guide first', () => {
    const tour = (roles: Parameters<typeof tourFor>[1]) => tourFor('/admin/visual/12', roles)
    expect(tour(['editor'])?.id).toBe('visual')
    expect(tour(['editor'])!.steps.map((s) => s.title)).toContain('Submit for review')
    expect(tour(['publisher'])!.steps.map((s) => s.title)).toContain('Publish')
    expect(tour(['sales'])).toBeNull()
    expect(guidesOn('/admin/visual/12', ['editor'])[0]?.slug).toBe('visual-editor')
  })

  it('show sales the leads and HR the hiring pipeline', () => {
    expect(tourFor('/admin/collections/leads', ['sales'])?.id).toBe('leads')
    expect(tourFor('/admin/collections/leads', ['hr'])).toBeNull()
    expect(tourFor('/admin/collections/applications', ['hr'])?.id).toBe('applications')
  })
})

describe('the dashboard', () => {
  it('offers each role the things it does most, each once', () => {
    const titles = (roles: Parameters<typeof quickActions>[0]) =>
      quickActions(roles).map((a) => a.title)
    expect(titles(['editor'])).toContain('Change a page')
    expect(titles(['editor'])).not.toContain('Review waiting changes')
    expect(titles(['publisher'])[0]).toBe('Review waiting changes')
    expect(titles(['hr'])).toEqual(['Post a job', 'See applications', 'See open jobs'])
    expect(titles(['sales'])).toEqual(['See new enquiries', 'Where enquiries go'])
    const all = quickActions(['superAdmin']).map((a) => a.href)
    expect(new Set(all).size).toBe(all.length)
  })

  it('gives a card a brand icon only where one fits, and each icon to one part', () => {
    expect(iconOf('/admin/collections/pages')).toBe('document')
    expect(iconOf('/admin/collections/leads')).toBe('enquire')
    // No brand icon fits these: they're named in words alone.
    expect(iconOf('/admin/globals/site-settings')).toBeNull()
    expect(iconOf('#work-queue')).toBeNull()
    const used = Object.values(ICONS)
    expect(new Set(used).size).toBe(used.length)
    for (const name of used) expect(ICON_NAMES).toContain(name)
  })

  it('explains every part of the admin once', () => {
    const slugs = ADMIN_MAP.flatMap((g) => g.entries.map((e) => `${e.kind}:${e.slug}`))
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const { entries } of ADMIN_MAP) {
      for (const entry of entries) expect(entry.description.length).toBeGreaterThan(10)
    }
  })
})
