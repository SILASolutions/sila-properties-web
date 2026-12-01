'use client'

import Link from 'next/link'
import type { ReactNode } from 'react'

import { blockSummary } from '@/payload/admin-components/block-summary'

import { getAt, imagesOf, listsOf, textsOf } from './fields'
import type { Section } from './layout-ops'
import type { SectionInfo } from './protocol'
import { SectionList } from './SectionList'
import type { CatalogBlock, MediaInfo } from './server-shared'
import { DEFAULT_SPACING, DEFAULT_THEME, SPACINGS, THEMES } from '@/design/sections'

/**
 * The visual editor's sidebar (ADR-0024): with a section chosen, its buttons, its background,
 * spacing and where it shows, every word it holds (typed here as on the page) and its pictures;
 * with none, the page's own settings and how to change it.
 */
type Props = {
  page: { id: number | string; title: string }
  layout: Section[]
  selected: number | null
  catalog: CatalogBlock[]
  media: Map<number, MediaInfo>
  onText: (path: string, value: string, done?: boolean) => void
  onSetting: (index: number, key: string, value: string) => void
  onImage: (path: string) => void
  onClearImage: (path: string) => void
  onAction: (index: number, action: 'up' | 'down' | 'duplicate' | 'delete') => void
  onDeselect: () => void
  /** The page's sections, for the list (ADR-0027). */
  sections: readonly SectionInfo[]
  onJump: (index: number) => void
  onMove: (from: number, to: number) => void
  /** Adds a section at the end of the page: the way in on an empty page. */
  onAdd: () => void
  /** Anything else the page's panel shows under its sections (search and sharing, notes). */
  pageExtras?: ReactNode
  /** Anything else a section's panel shows above its look (its notes). */
  sectionExtras?: ReactNode
  notes?: ReadonlyMap<string, number>
  /** Someone else has the page: everything here is to look at only (ADR-0027). */
  readOnly?: boolean
  /** Notes on words that outgrow their space, by their place in the data (ADR-0027). */
  fits?: Readonly<Record<string, string>>
}

// The design's grounds and spacing steps (src/design/sections.ts); a swatch reads the palette's
// token, which the admin's stylesheet also defines.
const BACKGROUNDS = THEMES.map((theme) => ({
  value: theme.value,
  label: theme.label,
  swatch: `var(--${theme.value})`,
}))

const SPACES = SPACINGS.map((step) => ({ value: step.value, label: step.label }))

const SHOW_ON = [
  { value: 'none', label: 'Everywhere' },
  { value: 'mobile', label: 'Not on phones' },
  { value: 'desktop', label: 'Phones only' },
] as const

function Choices({
  label,
  value,
  options,
  onPick,
}: {
  label: string
  value: string
  options: readonly { value: string; label: string; swatch?: string }[]
  onPick: (value: string) => void
}) {
  return (
    <fieldset className="sila-ve-choices">
      <legend>{label}</legend>
      <div>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={option.value === value}
            onClick={() => onPick(option.value)}
          >
            {option.swatch ? <i style={{ background: option.swatch }} /> : null}
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export function Sidebar(props: Props) {
  const { layout, selected, catalog, media } = props
  const section = selected === null ? null : layout[selected]
  const kind = section ? catalog.find((c) => c.slug === section.blockType) : null

  if (!section || !kind || selected === null) {
    return (
      <aside className="sila-ve-side" aria-label="Page" inert={props.readOnly}>
        <h2 className="sila-ve-side__title">
          <span className="sila-ve-square" aria-hidden="true" /> This page
        </h2>
        <label className="sila-ve-field">
          <span>Page name</span>
          <input
            value={props.page.title}
            onChange={(e) => props.onText('title', e.target.value)}
            onBlur={(e) => props.onText('title', e.target.value, true)}
          />
        </label>
        <h3 className="sila-ve-side__heading">Sections</h3>
        <SectionList
          sections={props.sections}
          selected={selected}
          onJump={props.onJump}
          onMove={props.onMove}
          notes={props.notes}
        />
        <button type="button" className="sila-ve-btn sila-ve-add-section" onClick={props.onAdd}>
          + Add a section at the end
        </button>
        {props.pageExtras}
        <details className="sila-ve-howto">
          <summary>How to change it</summary>
          <ol>
            <li>
              <span>
                <strong>Click any words</strong> on the page and type. Press Enter when you’re done.
              </span>
            </li>
            <li>
              <span>
                <strong>Click a photo</strong> to choose another.
              </span>
            </li>
            <li>
              <span>
                <strong>Click a section</strong> for its buttons: move, duplicate, delete, and its
                look here on the right.
              </span>
            </li>
            <li>
              <span>
                <strong>Add a section here</strong>, under each section, adds a new one.
              </span>
            </li>
            <li>
              <span>
                <strong>Drag a section</strong> in the list above to move it.
              </span>
            </li>
            <li>
              <span>
                Changed your mind? <strong>Undo</strong> is at the top, and <strong>History</strong>{' '}
                has the earlier versions.
              </span>
            </li>
          </ol>
          <p>
            Everything saves by itself as a draft. Nothing changes on the live site until it’s
            published.
          </p>
        </details>
        <Link className="sila-ve-link" href={`/admin/collections/pages/${props.page.id}`}>
          More page settings (search, address, sideways)
        </Link>
      </aside>
    )
  }

  const path = `layout.${selected}`
  const settings = (section.section ?? {}) as Record<string, string | undefined>
  const texts = textsOf(kind.schema, section, path)
  const images = imagesOf(kind.schema, section, path)
  const lists = listsOf(kind.schema, section, path)

  return (
    <aside className="sila-ve-side" aria-label="Section" inert={props.readOnly}>
      <button type="button" className="sila-ve-back" onClick={props.onDeselect}>
        Back to the page
      </button>
      <h2 className="sila-ve-side__title">
        <span className="sila-ve-square" aria-hidden="true" /> {kind.label}
      </h2>
      <p className="sila-ve-side__summary">{blockSummary(section) ?? kind.description}</p>
      <div className="sila-ve-actions">
        {(
          [
            ['up', 'Move up'],
            ['down', 'Move down'],
            ['duplicate', 'Duplicate'],
            ['delete', 'Delete'],
          ] as const
        ).map(([action, label]) => (
          <button key={action} type="button" onClick={() => props.onAction(selected, action)}>
            {label}
          </button>
        ))}
      </div>

      {props.sectionExtras}

      <h3 className="sila-ve-side__heading">Look</h3>
      <Choices
        label="Background"
        value={settings.theme ?? DEFAULT_THEME}
        options={BACKGROUNDS}
        onPick={(v) => props.onSetting(selected, 'theme', v)}
      />
      <Choices
        label="Space above"
        value={settings.spacingTop ?? DEFAULT_SPACING}
        options={SPACES}
        onPick={(v) => props.onSetting(selected, 'spacingTop', v)}
      />
      <Choices
        label="Space below"
        value={settings.spacingBottom ?? DEFAULT_SPACING}
        options={SPACES}
        onPick={(v) => props.onSetting(selected, 'spacingBottom', v)}
      />
      <Choices
        label="Show on"
        value={settings.hideOn ?? 'none'}
        options={SHOW_ON}
        onPick={(v) => props.onSetting(selected, 'hideOn', v)}
      />

      {texts.length ? <h3 className="sila-ve-side__heading">Words</h3> : null}
      {texts.map((text) => (
        <label key={text.path} className="sila-ve-field">
          <span>{text.label}</span>
          <textarea
            rows={text.multiline || text.value.length > 60 ? 3 : 1}
            value={String(getAt({ layout }, text.path) ?? '')}
            onChange={(e) => props.onText(text.path, e.target.value)}
            onBlur={() => props.onText(text.path, String(getAt({ layout }, text.path) ?? ''), true)}
          />
          {props.fits?.[text.path] ? (
            <small className="sila-ve-fit-note">{props.fits[text.path]}</small>
          ) : null}
        </label>
      ))}

      {images.length ? <h3 className="sila-ve-side__heading">Photos</h3> : null}
      {images.map((image) => {
        const info = image.id === null ? null : media.get(image.id)
        return (
          <div key={image.path} className="sila-ve-photo">
            {info ? (
              // eslint-disable-next-line @next/next/no-img-element -- a thumbnail from the media library.
              <img src={info.thumb || info.url} alt={info.alt} />
            ) : (
              <span className="sila-ve-photo__empty">No photo</span>
            )}
            <div>
              <span>{image.label}</span>
              <div className="sila-ve-photo__buttons">
                <button
                  type="button"
                  className="sila-ve-btn"
                  onClick={() => props.onImage(image.path)}
                >
                  {info ? 'Change' : 'Choose'}
                </button>
                {info ? (
                  <button
                    type="button"
                    className="sila-ve-btn sila-ve-btn--quiet"
                    onClick={() => props.onClearImage(image.path)}
                  >
                    Remove
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        )
      })}

      {lists.length ? (
        <>
          <h3 className="sila-ve-side__heading">Lists</h3>
          <p className="sila-ve-side__note">
            Change an item’s words above or on the page. To add or remove items, use the form.
          </p>
          <ul className="sila-ve-lists">
            {lists.map((list) => (
              <li key={list.path}>
                {list.label}: {list.count} {list.count === 1 ? 'item' : 'items'}
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <Link className="sila-ve-link" href={`/admin/collections/pages/${props.page.id}`}>
        Every setting, in the form
      </Link>
    </aside>
  )
}
