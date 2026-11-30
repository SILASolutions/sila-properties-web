import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { BRAND_PHOTOS, BRAND_PHOTOS_DIR } from './brand-photos'

describe('the brand photo library (ADR-0025)', () => {
  it('puts every supplied photo in Media, each once', () => {
    const files = readdirSync(BRAND_PHOTOS_DIR).filter((f) => f.endsWith('.jpg'))
    expect(BRAND_PHOTOS.map((p) => p.file).sort()).toEqual(files.sort())
    for (const photo of BRAND_PHOTOS)
      expect(existsSync(path.join(BRAND_PHOTOS_DIR, photo.file))).toBe(true)
  })

  it('describes each one for people who can’t see it (CLAUDE.md content rule 4)', () => {
    for (const photo of BRAND_PHOTOS) expect(photo.alt.length).toBeGreaterThan(20)
  })
})
