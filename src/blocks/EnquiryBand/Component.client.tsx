'use client'

import type { ButtonVariant } from '@/design/buttons'
import {
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

import { track } from '@/analytics/track'
import { Button } from '@/design/primitives/Button'
import { cx } from '@/lib/cx'
import { type FormStrings, messageFor, thanksFor } from '@/lib/forms/messages'
import { checkField, type InputField } from '@/lib/forms/rules'
import { useTurnstile } from '@/lib/forms/turnstile-client'
import type { SubmitResult } from '@/lib/forms/submit'

/**
 * The enquiry forms' behaviour (M8, BLUEPRINT §8.1), after the reference's script: the first
 * field that's wrong is marked, focused and explained; sending posts to /api/forms/submit; the
 * send row then gives way to the thank-you. Turnstile: src/lib/forms/turnstile-client.ts.
 */
type Status = 'idle' | 'sending' | 'sent'

export function FormShell({
  className,
  formId,
  locale,
  rules,
  strings,
  submitLabel,
  buttonVariant,
  preselect,
  siteKey,
  confirmation,
  download,
  children,
}: {
  className: string
  formId: number
  locale: string
  rules: InputField[]
  strings: FormStrings
  submitLabel: string
  buttonVariant: ButtonVariant
  preselect?: string
  siteKey?: string
  /** The form's own thank-you, rendered on the server; else UI Strings' line. */
  confirmation?: ReactNode
  /** A gated download this form unlocks. */
  download?: number
  children: ReactNode
}) {
  const form = useRef<HTMLFormElement>(null)
  const sent = useRef<HTMLDivElement>(null)
  const errorId = useId()
  const [status, setStatus] = useState<Status>('idle')
  const [error, setError] = useState('')
  const [name, setName] = useState('')
  const [file, setFile] = useState<{ url: string; filename?: string } | null>(null)
  const { container: botCheck, prepare, token, reset } = useTurnstile(siteKey, locale)

  useEffect(() => {
    if (status === 'sent') sent.current?.focus()
  }, [status])

  /** Marks the field (the reference marks one at a time), points it at the message, focuses it. */
  const mark = (field: string | null) => {
    const root = form.current
    if (!root) return
    root.querySelectorAll('.f.err').forEach((el) => el.classList.remove('err'))
    root.querySelectorAll('[aria-invalid]').forEach((el) => {
      el.removeAttribute('aria-invalid')
      el.removeAttribute('aria-describedby')
    })
    if (!field) return
    const wrapper = [...root.querySelectorAll('[name]')]
      .find((el) => el.getAttribute('name') === field)
      ?.closest('.f')
    const control = wrapper?.querySelector<HTMLElement>(
      'input:not([type="hidden"]), textarea, .sel-btn',
    )
    wrapper?.classList.add('err')
    control?.setAttribute('aria-invalid', 'true')
    control?.setAttribute('aria-describedby', errorId)
    control?.focus()
  }

  const fail = (field: InputField | undefined, message: string) => {
    setError(message)
    mark(field?.name ?? null)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (status === 'sending') return
    const entries = new FormData(event.currentTarget)
    const data: Record<string, string | boolean> = {}
    for (const rule of rules) {
      const value = entries.get(rule.name)
      data[rule.name] =
        rule.blockType === 'consent' || rule.blockType === 'checkbox'
          ? value === 'on'
          : typeof value === 'string'
            ? value
            : ''
    }
    for (const rule of rules) {
      const code = checkField(rule, data[rule.name])
      if (code) return fail(rule, messageFor(rule, code, strings))
    }
    fail(undefined, '')
    setStatus('sending')

    let result: SubmitResult | null = null
    try {
      const response = await fetch('/api/forms/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          form: formId,
          data,
          token: await token(),
          website: String(entries.get('website') ?? ''),
          page: window.location.href,
          locale,
          download,
        }),
      })
      result = (await response.json()) as SubmitResult
    } catch {
      result = null
    }

    if (result?.ok) {
      const answer = (key: string) => {
        const value = data[key]
        return typeof value === 'string' && value.trim() ? value.trim() : undefined
      }
      // Counted before anything else: a form with a thank-you page of its own leaves this one.
      track('lead_submit', {
        division: answer('division'),
        project: answer('project'),
        form: String(formId),
      })
      // A preferred visit date makes the enquiry a request for a visit too (ADR-0008).
      if (answer('visitDate'))
        track('visit_request', { project: answer('project'), form: String(formId) })
      if (result.redirect) {
        window.location.assign(result.redirect)
        return
      }
      setName(typeof data.name === 'string' ? data.name : '')
      setFile(result.download ?? null)
      setStatus('sent')
      return
    }
    reset()
    setStatus('idle')
    const fields = result?.fields
    const first = fields ? rules.find((rule) => fields[rule.name]) : undefined
    if (first && fields?.[first.name])
      return fail(first, messageFor(first, fields[first.name]!, strings))
    const words =
      result?.error === 'rateLimited'
        ? strings.tooMany
        : result?.error === 'botCheck'
          ? strings.botCheck
          : strings.error
    fail(undefined, words)
  }

  const again = () => {
    form.current?.reset()
    reset()
    setFile(null)
    setError('')
    setStatus('idle')
    form.current?.querySelector<HTMLElement>('input:not([type="hidden"]), textarea')?.focus()
  }

  return (
    <form
      ref={form}
      className={className}
      noValidate
      onSubmit={submit}
      onFocus={prepare}
      aria-busy={status === 'sending'}
      data-form={formId}
      data-pre={preselect}
      data-snap-ignore=""
    >
      {children}
      {/* The honeypot: kept off screen and from screen readers; only bots fill it in. */}
      <div className="hp" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" aria-label={strings.honeypot} />
      </div>
      {siteKey ? <div className="ts" ref={botCheck} /> : null}
      {status === 'sent' ? (
        <div className="sent" ref={sent} tabIndex={-1} role="status">
          {confirmation ?? <p className="b24">{thanksFor(strings.thanks, name)}</p>}
          {file ? (
            <p className="b14 dl">
              <span>{strings.downloadReady}</span>
              <a className="u" href={file.url} download={file.filename}>
                {strings.download}
              </a>
            </p>
          ) : null}
          <Button variant={buttonVariant} onClick={again}>
            {strings.sendAnother}
          </Button>
        </div>
      ) : (
        <div className="send">
          <span className="b12 err-t" id={errorId} aria-live="polite">
            {error}
          </span>
          <Button type="submit" variant={buttonVariant} disabled={status === 'sending'}>
            {status === 'sending' ? strings.sending : submitLabel}
          </Button>
        </div>
      )}
    </form>
  )
}

type Option = { label: string; value: string }

const subscribeNever = () => () => {}
const readSearch = () => window.location.search
const readNoSearch = () => ''

/** The index of the option an event happened on, or -1. */
const optionAt = (target: EventTarget) =>
  Number((target as Element).closest?.('[role="option"]')?.getAttribute('data-i') ?? -1)

/**
 * The reference's select: a button over a list (`.sel`). It opens on click or the arrow keys;
 * the arrows, Home and End move through the options, Enter or Space chooses, Escape and Tab
 * close. The form's routed field takes its choice from the address (`?division=`, or the field
 * the form routes on, such as `?project=`), as CTA links carry it.
 */
export function SelectControl({
  id,
  name,
  label,
  placeholder,
  options,
  preselect,
  fromAddress,
  className,
  onChange,
  value: held,
  required,
}: {
  id: string
  name: string
  label: string
  placeholder: string
  /** Marks the field with the design's asterisk (the choice itself is checked on sending). */
  required?: boolean
  options: Option[]
  preselect?: string
  /** The address's query parameter that chooses an option. */
  fromAddress?: string
  className?: string
  /** Told of each choice (the careers filters). */
  onChange?: (value: string) => void
  /**
   * The choice, when the caller holds it (the project directory, whose map and address choose
   * too); without it, the control keeps its own.
   */
  value?: string
}) {
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const valid = (value: string | null | undefined) =>
    value && options.some((option) => option.value === value) ? value : ''
  // The address's choice (read once hydrated; the server renders the block's), else the block's.
  const search = useSyncExternalStore(subscribeNever, readSearch, readNoSearch)
  const fallback =
    (fromAddress ? valid(new URLSearchParams(search).get(fromAddress)) : '') || valid(preselect)
  const [picked, setPicked] = useState<string | null>(null)
  const value = held ?? picked ?? fallback
  const [open, setOpen] = useState(false)
  const [up, setUp] = useState(false)
  const [active, setActive] = useState(0)

  useEffect(() => {
    const form = root.current?.closest('form')
    const onReset = () => setPicked(null)
    form?.addEventListener('reset', onReset)
    return () => form?.removeEventListener('reset', onReset)
  }, [])

  useEffect(() => {
    if (!open) return
    list.current?.focus()
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])

  const index = options.findIndex((option) => option.value === value)
  const show = () => {
    setActive(Math.max(0, index))
    // The list opens upward when it would run past the bottom of the screen and fits above: a
    // sideways page's panel clips it there (ADR-0021), and a stacked page needn't scroll for it.
    const box = root.current?.getBoundingClientRect()
    const height = list.current?.offsetHeight ?? 0
    setUp(!!box && box.bottom + height > window.innerHeight && box.top - height >= 0)
    setOpen(true)
  }
  const choose = (i: number) => {
    const next = options[i]?.value ?? ''
    setPicked(next)
    onChange?.(next)
    setOpen(false)
    button.current?.focus()
  }
  const keys = (event: KeyboardEvent<HTMLUListElement>) => {
    const last = options.length - 1
    const moves: Record<string, () => void> = {
      ArrowDown: () => setActive((a) => Math.min(last, a + 1)),
      ArrowUp: () => setActive((a) => Math.max(0, a - 1)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => choose(active),
      ' ': () => choose(active),
      Escape: () => {
        setOpen(false)
        button.current?.focus()
      },
    }
    if (event.key === 'Tab') return setOpen(false)
    const move = moves[event.key]
    if (!move) return
    event.preventDefault()
    move()
  }
  const chosen = options[index]

  return (
    <div
      ref={root}
      className={cx('f sel', className)}
      data-open={open ? 'true' : 'false'}
      data-required={required ? '' : undefined}
    >
      <span className="lab" id={`${id}-label`}>
        {label}
      </span>
      <button
        ref={button}
        type="button"
        className="sel-btn"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-labelledby={`${id}-label ${id}-value`}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
          event.preventDefault()
          show()
        }}
      >
        <span id={`${id}-value`} className={cx('sv', !chosen && 'ph-t')}>
          {chosen?.label ?? placeholder}
        </span>
        <span className="chev" aria-hidden="true" />
      </button>
      <ul
        ref={list}
        className={cx('sel-list', up && 'up')}
        role="listbox"
        tabIndex={-1}
        id={`${id}-list`}
        aria-labelledby={`${id}-label`}
        aria-activedescendant={open ? `${id}-opt-${active}` : undefined}
        onKeyDown={keys}
        onClick={(event) => {
          const i = optionAt(event.target)
          if (i >= 0) choose(i)
        }}
        onPointerMove={(event) => {
          const i = optionAt(event.target)
          if (i >= 0) setActive(i)
        }}
      >
        {options.map((option, i) => (
          <li
            key={option.value}
            id={`${id}-opt-${i}`}
            role="option"
            aria-selected={option.value === value}
            data-i={i}
            className={cx(open && i === active && 'act')}
          >
            {option.label}
          </li>
        ))}
      </ul>
      <input type="hidden" name={name} value={value} />
    </div>
  )
}
