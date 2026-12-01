'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

import {
  CONSENT_OPEN_ATTRIBUTE,
  consentSnapshot,
  saveConsent,
  subscribeConsent,
  unknownConsent,
} from '@/analytics/consent-store'
import { type Choice, readConsent } from '@/lib/consent'

import { Button } from '../primitives/Button'
import type { ConsentContent } from './types'

const NONE: Choice = { analytics: false, marketing: false }

/**
 * "Accept all": every category the banner offers, and only those. Consent is to what the visitor
 * was shown, so a category the Cookie consent global doesn't list (marketing, today) stays off.
 */
const allShown = (content: ConsentContent): Choice => {
  const shown = new Set(content.categories.map((category) => category.key))
  return { analytics: shown.has('analytics'), marketing: shown.has('marketing') }
}

/**
 * The cookie banner (M12, BLUEPRINT §10; DPDP Act 2023; no reference design, ADR-0001), from
 * the Cookie consent global. On a first visit it asks, with "Necessary only" as easy as "Accept
 * all", and "Cookie settings" to choose by category; nothing that needs consent loads until the
 * visitor chooses. The footer's "Cookie settings" opens it again, to change or withdraw consent.
 * Rendered only once the browser knows the choice, so a returning visitor never sees it flash.
 */
export function ConsentBanner({ content }: { content: ConsentContent }) {
  const cookie = useSyncExternalStore(subscribeConsent, consentSnapshot, unknownConsent)
  const consent = cookie === null ? undefined : readConsent(cookie)
  const [reopened, setReopened] = useState(false)
  const [settings, setSettings] = useState(false)
  const [picked, setPicked] = useState<Choice | null>(null)
  const panel = useRef<HTMLElement>(null)

  // The footer's link is rendered on the server, so its clicks are caught here.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null
      if (!target?.closest(`[${CONSENT_OPEN_ATTRIBUTE}]`)) return
      event.preventDefault()
      setReopened(true)
      setSettings(true)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

  // Reopened from the footer: the keyboard moves into the banner.
  useEffect(() => {
    if (reopened) panel.current?.focus()
  }, [reopened])

  if (consent === undefined || (consent && !reopened)) return null

  const current: Choice = picked ?? (consent ? { ...consent } : NONE)
  const choose = (choice: Choice) => {
    saveConsent(choice)
    setReopened(false)
    setSettings(false)
    setPicked(null)
  }
  const titleId = 'consent-title'

  return (
    <section ref={panel} className="cb" aria-labelledby={titleId} tabIndex={-1} data-snap-ignore="">
      <div className="cbt">
        <h2 id={titleId} className="cap">
          {content.title}
        </h2>
        <p className="b14 m">
          {content.body}
          {content.policy ? (
            <a className="u" href={content.policy.href}>
              {content.policy.label}
            </a>
          ) : null}
        </p>
      </div>
      {settings ? (
        <fieldset className="cbc">
          <legend className="sr-only">{content.manage}</legend>
          {content.categories.map((category) => {
            const fixed = Boolean(category.required) || category.key === 'necessary'
            const key = category.key as keyof Choice
            return (
              <label key={category.key} className="cbo">
                <input
                  type="checkbox"
                  name={category.key}
                  checked={fixed || current[key]}
                  disabled={fixed}
                  onChange={(event) => setPicked({ ...current, [key]: event.target.checked })}
                />
                <span className="b14">{category.label}</span>
                {category.description ? (
                  <span className="b12 m">{category.description}</span>
                ) : null}
              </label>
            )
          })}
        </fieldset>
      ) : null}
      <div className="cbb">
        <Button variant="light" onClick={() => choose(NONE)}>
          {content.rejectAll}
        </Button>
        <Button variant="light" onClick={() => choose(allShown(content))}>
          {content.acceptAll}
        </Button>
        {settings ? (
          <Button variant="ghost" onClick={() => choose(current)}>
            {content.save}
          </Button>
        ) : (
          <button type="button" className="cap cbm" onClick={() => setSettings(true)}>
            {content.manage}
          </button>
        )}
      </div>
    </section>
  )
}
