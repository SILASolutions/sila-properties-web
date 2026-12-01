'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'

import { slugify } from '@/lib/slugify'

import { fresh, type Section } from './layout-ops'
import { sectionsFor, STARTING_LAYOUTS } from './layouts'
import type { CatalogBlock } from './server-shared'

/**
 * A new page, from the visual editor (ADR-0027): its name, its address, where it sits, and what it
 * starts from (a starting layout, or a copy of another page's sections). It's made as a draft and
 * opens in the editor; nothing is on the site until it's published.
 */
type PageRef = { id: number; title: string; path: string }

type Props = {
  pages: PageRef[]
  catalog: CatalogBlock[]
  starters: Record<string, Section>
}

type Start = { kind: 'layout'; key: string } | { kind: 'copy'; id: number | null }

export function NewPage({ pages, catalog, starters }: Props) {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState<string | null>(null)
  const [parent, setParent] = useState<number | null>(null)
  const [start, setStart] = useState<Start>({ kind: 'layout', key: 'service' })
  const [sideways, setSideways] = useState<boolean | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const address = slug ?? slugify(title)
  const under = pages.find((p) => p.id === parent)
  // Its address: the page it sits under's, then its own end.
  const prefix = `${under && under.path !== '/' ? under.path : ''}/`
  const layout = start.kind === 'layout' ? STARTING_LAYOUTS.find((l) => l.key === start.key) : null
  const scrollsSideways = sideways ?? layout?.sideways ?? true
  const thumbs = useMemo(
    () => new Map(catalog.map((c) => [c.slug, { label: c.label, src: c.thumbnail }])),
    [catalog],
  )

  const create = async () => {
    if (!title.trim() || !address) {
      setError('Give the page a name first.')
      return
    }
    if (start.kind === 'copy' && start.id === null) {
      setError('Choose the page to copy.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      let sections: Section[]
      if (start.kind === 'copy') {
        const response = await fetch(`/api/pages/${start.id}?draft=true&depth=0`, {
          credentials: 'include',
        })
        if (!response.ok) throw new Error('That page couldn’t be read.')
        sections = fresh(((await response.json()) as { layout?: Section[] }).layout ?? [])
      } else sections = sectionsFor(layout?.blocks ?? [], starters)

      const response = await fetch('/api/pages?draft=true', {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          slug: address,
          parent,
          layout: sections,
          sideways: scrollsSideways,
        }),
      })
      const body = (await response.json().catch(() => ({}))) as {
        doc?: { id: number }
        errors?: { message?: string; data?: { errors?: { message?: string }[] } }[]
      }
      if (!response.ok || !body.doc) {
        const reason = body.errors?.[0]?.data?.errors?.[0]?.message ?? body.errors?.[0]?.message
        throw new Error(
          reason && /slug|unique|address/i.test(reason)
            ? 'A page already has that address. Change the address, or the page it sits under.'
            : reason || 'The page couldn’t be made. Try again.',
        )
      }
      router.push(`/admin/visual/${body.doc.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The page couldn’t be made. Try again.')
      setBusy(false)
    }
  }

  return (
    <div className="sila-ve sila-ve--new">
      <header className="sila-ve-top">
        <Link className="sila-ve-top__back" href="/admin/collections/pages">
          All pages
        </Link>
        <div className="sila-ve-top__title">
          <strong>Start a new page</strong>
          <span className="sila-ve-status">
            Made as a draft: nothing is on the site until it’s published.
          </span>
        </div>
      </header>

      <form
        className="sila-ve-newpage"
        onSubmit={(e) => {
          e.preventDefault()
          void create()
        }}
      >
        <div className="sila-ve-newpage__fields">
          <label className="sila-ve-field">
            <span>Page name</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Workplace services"
              required
            />
          </label>
          <label className="sila-ve-field">
            <span>Sits under</span>
            <select
              value={parent ?? ''}
              onChange={(e) => setParent(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">Nothing: a main page</option>
              {pages
                .filter((p) => p.path !== '/')
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.path})
                  </option>
                ))}
            </select>
          </label>
          <label className="sila-ve-field">
            <span>Its address</span>
            <span className="sila-ve-newpage__address">
              <code>{prefix}</code>
              <input
                value={address}
                onChange={(e) => setSlug(slugify(e.target.value) || e.target.value)}
                aria-label="The end of its address"
              />
            </span>
          </label>
          <label className="sila-ve-check">
            <input
              type="checkbox"
              checked={scrollsSideways}
              onChange={(e) => setSideways(e.target.checked)}
            />
            <span>Scroll sideways on laptops and desktops, as most pages do</span>
          </label>
        </div>

        <fieldset className="sila-ve-newpage__starts">
          <legend>Start from</legend>
          <div className="sila-ve-newpage__grid">
            {STARTING_LAYOUTS.map((l) => (
              <label key={l.key} className="sila-ve-start">
                <input
                  type="radio"
                  name="start"
                  checked={start.kind === 'layout' && start.key === l.key}
                  onChange={() => {
                    setStart({ kind: 'layout', key: l.key })
                    setSideways(null)
                  }}
                />
                <span className="sila-ve-start__pictures" aria-hidden="true">
                  {l.blocks.length ? (
                    l.blocks.map((slug, i) => (
                      // eslint-disable-next-line @next/next/no-img-element -- the blocks' picker pictures.
                      <img key={i} src={thumbs.get(slug)?.src} alt="" />
                    ))
                  ) : (
                    <span className="sila-ve-start__empty">No sections</span>
                  )}
                </span>
                <strong>{l.name}</strong>
                <span>{l.description}</span>
                {l.blocks.length ? (
                  <small>{l.blocks.map((s) => thumbs.get(s)?.label ?? s).join(' · ')}</small>
                ) : null}
              </label>
            ))}
            <label className="sila-ve-start">
              <input
                type="radio"
                name="start"
                checked={start.kind === 'copy'}
                onChange={() => {
                  setStart({ kind: 'copy', id: start.kind === 'copy' ? start.id : null })
                  setSideways(null)
                }}
              />
              <span className="sila-ve-start__pictures sila-ve-start__pictures--copy">
                <span className="sila-ve-start__empty">A copy</span>
              </span>
              <strong>A copy of another page</strong>
              <span>Its sections, words and photos, to change into the new page’s own.</span>
              <select
                value={start.kind === 'copy' && start.id !== null ? start.id : ''}
                onChange={(e) =>
                  setStart({ kind: 'copy', id: e.target.value ? Number(e.target.value) : null })
                }
                onFocus={() => start.kind !== 'copy' && setStart({ kind: 'copy', id: null })}
                aria-label="The page to copy"
              >
                <option value="">Choose a page…</option>
                {pages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </fieldset>

        <div className="sila-ve-newpage__end">
          {error ? (
            <p className="sila-ve-newpage__error" role="alert">
              {error}
            </p>
          ) : null}
          <button type="submit" className="sila-ve-btn sila-ve-btn--primary" disabled={busy}>
            {busy ? 'Making it…' : 'Make the page and open it'}
          </button>
        </div>
      </form>
    </div>
  )
}
