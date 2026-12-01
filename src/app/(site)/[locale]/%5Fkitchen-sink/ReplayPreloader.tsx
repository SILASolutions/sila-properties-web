'use client'

import { PRELOADED_KEY } from '@/motion/motion-init'

/** Dev only: forget that the preloader ran this session and reload, to watch it again. */
export function ReplayPreloader({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="btn"
      onClick={() => {
        sessionStorage.removeItem(PRELOADED_KEY)
        window.location.reload()
      }}
    >
      {label}
      <i aria-hidden="true" />
    </button>
  )
}
