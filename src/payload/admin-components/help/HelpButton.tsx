'use client'

import { Icon } from '@/visual-editor/Icon'

import { useHelp } from './HelpProvider'

/** "Help" at the top right of every admin screen: opens the guide to it, beside it (ADR-0023). */
export function HelpButton() {
  const { open, toggleHelp } = useHelp()
  return (
    <button
      type="button"
      className="sila-help-button"
      data-tour="help-button"
      aria-expanded={open}
      aria-controls="sila-help-panel"
      onClick={toggleHelp}
    >
      {/* The brand's support icon: the square itself is never merged with a sign (ADR-0025). */}
      <Icon name="24x7-support" />
      Help
    </button>
  )
}
