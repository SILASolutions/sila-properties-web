/**
 * Motion tiers (BLUEPRINT §4).
 * - full: every effect.
 * - lite: canvas DPR capped at 1, no cursor lens, fields drawn once, half the mosaic tiles, the
 *   veil as a plain fade, no preloader.
 * - off: no animation; final states render at once (the reference's `.still`).
 */
export type MotionTier = 'full' | 'lite' | 'off'

/** An effect the Site Settings can switch off on its own. */
export type MotionEffect =
  'field' | 'reveal' | 'imageReveal' | 'tiles' | 'veil' | 'preloader' | 'countUp'

/** Site Settings → Motion (wired in M4). `auto` lets each device decide. */
export type MotionSettings = {
  tier?: 'auto' | MotionTier
  disabled?: MotionEffect[]
}

export type DeviceSignals = {
  reducedMotion: boolean
  /** `?still` in the URL: the review mode that shows final states. */
  still: boolean
  /** `?motion=full|lite|off` in the URL, for checking a tier on any device. */
  forced?: string | null
  deviceMemory?: number
  hardwareConcurrency?: number
  saveData?: boolean
}

const isTier = (value: unknown): value is MotionTier =>
  value === 'full' || value === 'lite' || value === 'off'

/**
 * The starting tier. Reduced motion and `?still` always win; then a URL override, then the Site
 * Settings override, then the device. A slow frame rate can still lower full to lite later.
 */
export function initialTier(signals: DeviceSignals, settings: MotionSettings = {}): MotionTier {
  if (signals.reducedMotion || signals.still) return 'off'
  if (isTier(signals.forced)) return signals.forced
  if (settings.tier && settings.tier !== 'auto') return settings.tier
  const weak =
    (signals.deviceMemory !== undefined && signals.deviceMemory <= 4) ||
    (signals.hardwareConcurrency !== undefined && signals.hardwareConcurrency <= 4) ||
    signals.saveData === true
  return weak ? 'lite' : 'full'
}

/** Below this frame rate over the probe second, full drops to lite. */
export const MIN_FPS = 45
