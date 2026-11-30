import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { MOTION_INIT_SCRIPT, PRELOADED_KEY, READY_ATTRIBUTE } from './motion-init'
import { type DeviceSignals, initialTier, type MotionSettings } from './tier'

describe('initialTier', () => {
  const strong: DeviceSignals = {
    reducedMotion: false,
    still: false,
    deviceMemory: 8,
    hardwareConcurrency: 8,
    saveData: false,
  }

  it('gives full to a capable device', () => {
    expect(initialTier(strong)).toBe('full')
  })

  it('gives lite to weak or data-saving devices', () => {
    expect(initialTier({ ...strong, deviceMemory: 4 })).toBe('lite')
    expect(initialTier({ ...strong, hardwareConcurrency: 2 })).toBe('lite')
    expect(initialTier({ ...strong, saveData: true })).toBe('lite')
  })

  it('always honours reduced motion and ?still, even over overrides', () => {
    const forced = { tier: 'full' } satisfies MotionSettings
    expect(initialTier({ ...strong, reducedMotion: true }, forced)).toBe('off')
    expect(initialTier({ ...strong, still: true, forced: 'full' })).toBe('off')
  })

  it('lets the URL, then Site Settings, override the device', () => {
    expect(initialTier({ ...strong, forced: 'lite' }, { tier: 'full' })).toBe('lite')
    expect(initialTier(strong, { tier: 'off' })).toBe('off')
    expect(initialTier({ ...strong, deviceMemory: 2 }, { tier: 'full' })).toBe('full')
    expect(initialTier(strong, { tier: 'auto' })).toBe('full')
    expect(initialTier({ ...strong, forced: 'bogus' })).toBe('full')
  })
})

/** Runs the head script in jsdom with the given signals and returns what it set on <html>. */
function runScript(signals: DeviceSignals, setting?: string) {
  const root = document.documentElement
  root.className = ''
  for (const attr of ['data-tier', 'data-motion-setting', READY_ATTRIBUTE])
    root.removeAttribute(attr)
  if (setting) root.setAttribute('data-motion-setting', setting)
  const params = [signals.still ? 'still' : '', signals.forced ? `motion=${signals.forced}` : '']
  window.history.replaceState(null, '', `/?${params.filter(Boolean).join('&')}`)
  vi.stubGlobal('matchMedia', () => ({ matches: signals.reducedMotion }))
  Object.defineProperty(navigator, 'deviceMemory', {
    value: signals.deviceMemory,
    configurable: true,
  })
  Object.defineProperty(navigator, 'hardwareConcurrency', {
    value: signals.hardwareConcurrency,
    configurable: true,
  })
  Object.defineProperty(navigator, 'connection', {
    value: { saveData: signals.saveData },
    configurable: true,
  })
  new Function(MOTION_INIT_SCRIPT)()
  return { tier: root.getAttribute('data-tier'), classes: [...root.classList].sort() }
}

describe('head script', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    sessionStorage.clear()
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  const cases: [DeviceSignals, string | undefined][] = [
    [{ reducedMotion: false, still: false, deviceMemory: 8, hardwareConcurrency: 8 }, undefined],
    [{ reducedMotion: false, still: false, deviceMemory: 4, hardwareConcurrency: 8 }, undefined],
    [{ reducedMotion: false, still: false, hardwareConcurrency: 8, saveData: true }, undefined],
    [{ reducedMotion: true, still: false, deviceMemory: 8, hardwareConcurrency: 8 }, 'full'],
    [{ reducedMotion: false, still: true, deviceMemory: 8, hardwareConcurrency: 8 }, undefined],
    [{ reducedMotion: false, still: false, forced: 'lite', hardwareConcurrency: 16 }, 'full'],
    [{ reducedMotion: false, still: false, deviceMemory: 2, hardwareConcurrency: 2 }, 'full'],
    [{ reducedMotion: false, still: false, deviceMemory: 8, hardwareConcurrency: 8 }, 'off'],
  ]

  it('chooses the same tier as initialTier', () => {
    for (const [signals, setting] of cases) {
      const expected = initialTier(signals, {
        tier: setting as MotionSettings['tier'],
      })
      expect(runScript(signals, setting).tier, JSON.stringify({ signals, setting })).toBe(expected)
    }
  })

  it('marks the root for CSS and shows the preloader once per session', () => {
    const capable = { reducedMotion: false, still: false, deviceMemory: 8, hardwareConcurrency: 8 }
    expect(runScript(capable).classes).toEqual(['motion', 'preload'])
    sessionStorage.setItem(PRELOADED_KEY, '1')
    expect(runScript(capable).classes).toEqual(['motion'])
    expect(runScript({ ...capable, still: true }).classes).toEqual(['still'])
  })

  it('falls back to still if the app never starts', () => {
    const capable = { reducedMotion: false, still: false, deviceMemory: 8, hardwareConcurrency: 8 }
    runScript(capable)
    vi.advanceTimersByTime(4000)
    expect(document.documentElement.className).toBe('still')
    expect(document.documentElement.getAttribute('data-tier')).toBe('off')
  })

  it('leaves motion on once the app has started', () => {
    const capable = { reducedMotion: false, still: false, deviceMemory: 8, hardwareConcurrency: 8 }
    sessionStorage.setItem(PRELOADED_KEY, '1')
    runScript(capable)
    document.documentElement.setAttribute(READY_ATTRIBUTE, '')
    vi.advanceTimersByTime(4000)
    expect(document.documentElement.className).toBe('motion')
  })
})
