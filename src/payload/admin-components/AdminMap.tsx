import type { SanitizedPermissions } from 'payload'

import { Icon } from '@/visual-editor/Icon'

import { ADMIN_MAP, hrefOf, iconOf } from './admin-map'

/**
 * The bottom of the dashboard (ADR-0023): every part of the admin the person can open, grouped,
 * each saying what it's for, in place of Payload's bare cards.
 */
type Props = { permissions?: SanitizedPermissions }

export function AdminMap({ permissions }: Props) {
  const canRead = (kind: 'collection' | 'global', slug: string) => {
    const entity =
      kind === 'global'
        ? (permissions?.globals as Record<string, { read?: unknown }> | undefined)?.[slug]
        : (permissions?.collections as Record<string, { read?: unknown }> | undefined)?.[slug]
    return Boolean(entity?.read)
  }
  const groups = ADMIN_MAP.map(({ group, entries }) => ({
    group,
    entries: entries.filter((entry) => canRead(entry.kind, entry.slug)),
  })).filter(({ entries }) => entries.length)

  if (!groups.length) return null
  return (
    <section className="sila-map" data-tour="admin-map" aria-labelledby="sila-map-title">
      <h2 id="sila-map-title" className="sila-section-title">
        Everything you can work on
      </h2>
      {groups.map(({ group, entries }) => (
        <div key={group} className="sila-map__group">
          <h3 className="sila-map__heading">{group}</h3>
          <ul className="sila-cards">
            {entries.map((entry) => (
              <li key={entry.slug}>
                <a className="sila-card" href={hrefOf(entry)}>
                  <span className="sila-card__title">
                    <Icon name={iconOf(hrefOf(entry))} />
                    {entry.title}
                  </span>
                  <span className="sila-card__text">{entry.description}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
