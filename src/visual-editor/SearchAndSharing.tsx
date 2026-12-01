'use client'

import { seoGaps } from '@/payload/admin-components/seo-gaps'

import type { Meta } from './changes'
import type { MediaInfo } from './server-shared'

/**
 * Search and sharing, in the page's panel (ADR-0027): how the page shows in a Google result and
 * when shared, as the site's metadata helper writes it (ADR-0014: its title and the site's name,
 * its description or the site's, its share image or the generated one), with its fields to change
 * beside them and the SEO check's notes.
 */
type Props = {
  pageId: number
  title: string
  path: string | null
  meta: Meta
  site: { name: string; description: string; url: string }
  media: ReadonlyMap<number, MediaInfo>
  /** Typing in a field; `done` when it loses focus, for one step of undo. */
  onText: (path: string, value: string, done?: boolean) => void
  onNoindex: (value: boolean) => void
  onImage: () => void
  onClearImage: () => void
}

/** Google shows about this much of a title, and of a description. */
const TITLE_SHOWN = 60
const DESCRIPTION_SHOWN = 160

const cut = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text

export function SearchAndSharing(props: Props) {
  const { meta, site } = props
  const name = meta.title || props.title
  const fullTitle = name ? `${name} | ${site.name}` : site.name
  const description =
    meta.description || site.description || 'Search engines quote some text from the page.'
  const host = (() => {
    try {
      return new URL(site.url).host
    } catch {
      return site.url
    }
  })()
  const crumbs = [host, ...(props.path ?? '/').split('/').filter(Boolean)].join(' › ')
  const image = meta.image ? props.media.get(meta.image) : null
  const picture = image?.url || `/api/og?kind=pages&id=${props.pageId}`
  const gaps = seoGaps(meta)

  return (
    <section className="sila-ve-seo" aria-labelledby="sila-ve-seo">
      <h3 id="sila-ve-seo" className="sila-ve-side__heading">
        Search and sharing
      </h3>

      <p className="sila-ve-seo__label">In a Google result</p>
      <div className="sila-ve-google" aria-label="How it shows in a Google result">
        <span className="sila-ve-google__site">{site.name}</span>
        <span className="sila-ve-google__url">{crumbs}</span>
        <span className="sila-ve-google__title">{cut(fullTitle, TITLE_SHOWN)}</span>
        <span className="sila-ve-google__text">{cut(description, DESCRIPTION_SHOWN)}</span>
      </div>

      <p className="sila-ve-seo__label">When it’s shared</p>
      <div className="sila-ve-share" aria-label="How it shows when shared">
        {/* eslint-disable-next-line @next/next/no-img-element -- its share image, as sent. */}
        <img src={picture} alt="" />
        <span className="sila-ve-share__host">{host}</span>
        <strong>{cut(fullTitle, 70)}</strong>
        <span>{cut(description, 110)}</span>
      </div>

      <label className="sila-ve-field">
        <span>Search title</span>
        <input
          value={meta.title ?? ''}
          placeholder={props.title}
          onChange={(e) => props.onText('meta.title', e.target.value)}
          onBlur={(e) => props.onText('meta.title', e.target.value, true)}
        />
        <small className="sila-ve-count">
          {fullTitle.length} of about {TITLE_SHOWN} characters, with the site’s name.
          {meta.title ? '' : ' Empty: the page’s name is used.'}
        </small>
      </label>
      <label className="sila-ve-field">
        <span>Search description</span>
        <textarea
          rows={3}
          value={meta.description ?? ''}
          placeholder={site.description}
          onChange={(e) => props.onText('meta.description', e.target.value)}
          onBlur={(e) => props.onText('meta.description', e.target.value, true)}
        />
        <small className="sila-ve-count">
          {(meta.description ?? '').length} characters: aim for 50 to {DESCRIPTION_SHOWN}.
        </small>
      </label>
      <div className="sila-ve-photo">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- a thumbnail from the media library.
          <img src={image.thumb || image.url} alt={image.alt} />
        ) : (
          <span className="sila-ve-photo__empty">Made for it</span>
        )}
        <div>
          <span>Share image</span>
          <div className="sila-ve-photo__buttons">
            <button type="button" className="sila-ve-btn" onClick={props.onImage}>
              {image ? 'Change' : 'Choose'}
            </button>
            {image ? (
              <button
                type="button"
                className="sila-ve-btn sila-ve-btn--quiet"
                onClick={props.onClearImage}
              >
                Remove
              </button>
            ) : null}
          </div>
        </div>
      </div>
      <label className="sila-ve-check">
        <input
          type="checkbox"
          checked={Boolean(meta.noindex)}
          onChange={(e) => props.onNoindex(e.target.checked)}
        />
        <span>Keep out of search engines</span>
      </label>
      {gaps.length ? (
        <ul className="sila-ve-gaps">
          {gaps.map((gap) => (
            <li key={gap}>{gap}</li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
