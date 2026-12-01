import { describe, expect, it } from 'vitest'

import type { Media } from '@/payload-types'

import { docMetadata } from './metadata'

const photo = (url: string) =>
  ({ id: 1, url, alt: 'A photo', width: 1600, height: 900 }) as unknown as Media

const base = {
  siteName: 'Example',
  paths: { en: '/about' },
  locale: 'en' as const,
  generatedImage: '/api/og?kind=pages&id=4',
}

describe('a page’s metadata', () => {
  it('puts the site’s name after the title, and prefers the SEO fields to the page’s own', () => {
    expect(docMetadata({ ...base, meta: null, title: 'About' }).title).toBe('About | Example')
    const own = docMetadata({
      ...base,
      meta: { title: 'Who we are', description: 'In short.' },
      title: 'About',
      description: 'Site default.',
    })
    expect(own.title).toBe('Who we are | Example')
    expect(own.description).toBe('In short.')
    expect(docMetadata({ ...base, meta: null }).title).toBe('Example')
  })

  it('describes itself with its SEO fields, else its own words, else the site’s default', () => {
    const site = { siteDescription: 'What the site does.' }
    expect(docMetadata({ ...base, ...site, meta: { description: 'SEO.' } }).description).toBe(
      'SEO.',
    )
    expect(docMetadata({ ...base, ...site, meta: null, description: 'Own.' }).description).toBe(
      'Own.',
    )
    expect(docMetadata({ ...base, ...site, meta: null }).description).toBe('What the site does.')
    expect(docMetadata({ ...base, meta: null }).description).toBeUndefined()
  })

  it('gives its canonical address, English as the default (ADR-0017)', () => {
    expect(docMetadata({ ...base, meta: null }).alternates).toEqual({
      canonical: '/about',
      languages: { en: '/about', 'x-default': '/about' },
    })
  })

  it('shares its own image, else its generated one, else the site’s', () => {
    const image = (meta: Parameters<typeof docMetadata>[0]) =>
      (docMetadata(meta).openGraph?.images as { url: string }[])[0]?.url
    expect(
      image({ ...base, meta: { image: photo('/media/own.jpg') }, siteImage: photo('/s.jpg') }),
    ).toBe('/media/own.jpg')
    expect(image({ ...base, meta: null, siteImage: photo('/s.jpg') })).toBe(base.generatedImage)
    expect(
      image({ ...base, generatedImage: undefined, meta: null, siteImage: photo('/s.jpg') }),
    ).toBe('/s.jpg')
    expect(docMetadata({ ...base, meta: null }).twitter).toMatchObject({
      card: 'summary_large_image',
    })
  })

  it('asks search engines to leave a page marked so, and follow its links', () => {
    expect(docMetadata({ ...base, meta: { noindex: true } }).robots).toEqual({
      index: false,
      follow: true,
    })
    expect(docMetadata({ ...base, meta: { noindex: false } }).robots).toBeUndefined()
  })

  it('says which language the share card is in', () => {
    expect(docMetadata({ ...base, meta: null }).openGraph).toMatchObject({
      locale: 'en_IN',
      url: '/about',
    })
  })
})
