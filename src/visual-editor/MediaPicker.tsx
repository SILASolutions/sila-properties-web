'use client'

import { useCallback, useEffect, useState } from 'react'

import { type MediaInfo, toMediaInfo } from './server-shared'

/**
 * Choose a picture (ADR-0024): the media library as a grid of photos, newest first, a search,
 * and an upload that asks for the photo's description first (every image needs one).
 */
export function MediaPicker({
  onPick,
  onClose,
}: {
  onPick: (media: MediaInfo) => void
  onClose: () => void
}) {
  const [items, setItems] = useState<MediaInfo[]>([])
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [file, setFile] = useState<File | null>(null)
  const [alt, setAlt] = useState('')
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async (q: string) => {
    setLoading(true)
    const params = new URLSearchParams({ limit: '60', depth: '0', sort: '-createdAt' })
    params.set('where[mimeType][like]', 'image')
    if (q) params.set('where[or][0][alt][like]', q)
    if (q) params.set('where[or][1][filename][like]', q)
    try {
      const response = await fetch(`/api/media?${params.toString()}`, { credentials: 'include' })
      const { docs } = (await response.json()) as { docs: Parameters<typeof toMediaInfo>[0][] }
      setItems(docs.map(toMediaInfo))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => void load(query.trim()), 250)
    return () => window.clearTimeout(timer)
  }, [query, load])

  const upload = async () => {
    if (!file || !alt.trim()) return
    setError(null)
    const form = new FormData()
    form.append('file', file)
    form.append('_payload', JSON.stringify({ alt: alt.trim() }))
    const response = await fetch('/api/media', {
      method: 'POST',
      body: form,
      credentials: 'include',
    })
    if (!response.ok) {
      setError('The photo couldn’t be uploaded. JPEG, PNG, WebP, AVIF or GIF only.')
      return
    }
    const { doc } = (await response.json()) as { doc: Parameters<typeof toMediaInfo>[0] }
    onPick(toMediaInfo(doc))
  }

  return (
    <div
      className="sila-ve-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sila-ve-media-title"
    >
      <div className="sila-ve-modal__box sila-ve-modal__box--wide">
        <header className="sila-ve-modal__header">
          <h2 id="sila-ve-media-title">Choose a photo</h2>
          <button type="button" className="sila-ve-btn sila-ve-btn--quiet" onClick={onClose}>
            Close
          </button>
        </header>
        <div className="sila-ve-upload">
          <label className="sila-ve-upload__file">
            <span>{file ? file.name : '+ Upload a new photo'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
          {file ? (
            <>
              <input
                className="sila-ve-search"
                placeholder="Describe the photo, e.g. “A technician servicing a rooftop unit”"
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
              />
              <button
                type="button"
                className="sila-ve-btn sila-ve-btn--primary"
                onClick={upload}
                disabled={!alt.trim()}
              >
                Upload and use
              </button>
            </>
          ) : null}
          {error ? <p className="sila-ve-error">{error}</p> : null}
        </div>
        <input
          className="sila-ve-search"
          type="search"
          placeholder="Search the library"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Escape' && onClose()}
        />
        <div className="sila-ve-modal__body">
          {loading && !items.length ? <p className="sila-ve-empty">Loading the photos…</p> : null}
          <ul className="sila-ve-media">
            {items.map((item) => (
              <li key={item.id}>
                <button type="button" onClick={() => onPick(item)} title={item.alt}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a thumbnail from the media library. */}
                  <img src={item.thumb || item.url} alt={item.alt} loading="lazy" />
                </button>
              </li>
            ))}
          </ul>
          {!loading && !items.length ? <p className="sila-ve-empty">No photo matches.</p> : null}
        </div>
      </div>
    </div>
  )
}
