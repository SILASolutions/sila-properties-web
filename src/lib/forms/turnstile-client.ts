'use client'

import { useCallback, useEffect, useRef } from 'react'

/**
 * Cloudflare Turnstile in the browser (M8): the script loads on the first focus in a form, the
 * widget renders "interaction-only" (it shows only when Cloudflare needs an answer), and a form
 * asks for the token when it sends. Without a site key nothing loads.
 */
const TURNSTILE_SCRIPT = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

type TurnstileApi = {
  render(el: HTMLElement, options: Record<string, unknown>): string
  getResponse(id: string): string | undefined
  reset(id: string): void
  remove(id: string): void
}

const turnstileApi = () => (window as unknown as { turnstile?: TurnstileApi }).turnstile

let loadingTurnstile: Promise<void> | null = null

function loadTurnstile() {
  loadingTurnstile ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = TURNSTILE_SCRIPT
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      loadingTurnstile = null
      reject(new Error('Turnstile did not load'))
    }
    document.head.appendChild(script)
  })
  return loadingTurnstile
}

export function useTurnstile(siteKey: string | undefined, locale: string) {
  const container = useRef<HTMLDivElement>(null)
  const widget = useRef<string | null>(null)
  const ready = useRef<Promise<void> | null>(null)

  const prepare = useCallback(() => {
    if (!siteKey || ready.current) return
    ready.current = loadTurnstile()
      .then(() => {
        const api = turnstileApi()
        if (!api || !container.current || widget.current) return
        widget.current = api.render(container.current, {
          sitekey: siteKey,
          appearance: 'interaction-only',
          language: locale,
          'response-field': false,
        })
      })
      .catch(() => {
        ready.current = null
      })
  }, [siteKey, locale])

  /** The token, waiting up to 10s for the check to finish. */
  const token = useCallback(async () => {
    if (!siteKey) return undefined
    prepare()
    await ready.current
    for (let i = 0; i < 40; i++) {
      const value = widget.current ? turnstileApi()?.getResponse(widget.current) : undefined
      if (value) return value
      await new Promise((resolve) => setTimeout(resolve, 250))
    }
    return undefined
  }, [siteKey, prepare])

  const reset = useCallback(() => {
    if (widget.current) turnstileApi()?.reset(widget.current)
  }, [])

  useEffect(
    () => () => {
      if (widget.current) turnstileApi()?.remove(widget.current)
    },
    [],
  )

  return { container, prepare, token, reset }
}
