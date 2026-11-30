'use client'

import { useState } from 'react'

type BioToggleProps = {
  /** The biography panel's id, over the photo. */
  target: string
  open: string
  close: string
  /** Whose biography, for screen readers ("Read bio, Sahil Vora"). */
  name: string
}

/**
 * Read bio / Close bio (the design's text link with its Clay rule): shows the biography over the
 * founder's photo, fading in over 0.6s (layout.css `.fdr-b`).
 */
export function BioToggle({ target, open, close, name }: BioToggleProps) {
  const [shown, setShown] = useState(false)
  const toggle = () => {
    const panel = document.getElementById(target)
    if (!panel) return
    const next = !shown
    if (next) {
      panel.hidden = false
      // A frame later, so the fade runs from the hidden state.
      requestAnimationFrame(() => panel.setAttribute('data-open', ''))
    } else {
      panel.removeAttribute('data-open')
      window.setTimeout(() => {
        if (!panel.hasAttribute('data-open')) panel.hidden = true
      }, 600)
    }
    setShown(next)
  }
  return (
    <button
      type="button"
      className="al fdr-t"
      data-open={shown ? '' : undefined}
      aria-expanded={shown}
      aria-controls={target}
      aria-label={`${shown ? close : open}, ${name}`}
      onClick={toggle}
    >
      {shown ? close : open}
    </button>
  )
}
