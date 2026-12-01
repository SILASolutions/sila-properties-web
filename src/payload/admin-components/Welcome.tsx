import type { TypedUser } from 'payload'

import type { Role } from '../access/roles'
import { Icon } from '@/visual-editor/Icon'

import { iconOf, quickActions, ROLE_DESCRIPTION, ROLE_LABEL } from './admin-map'

/**
 * The top of the dashboard (ADR-0023): a greeting, what the person's role lets them do, and the
 * things they do most, one click away. The tour starts here on a first sign-in.
 */
type Props = { user?: TypedUser | null }

/** Morning, afternoon or evening in India, wherever the server runs. */
function partOfDay(now = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat('en-IN', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' })
      .format(now)
      .replace(/\D/g, ''),
  )
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export function Welcome({ user }: Props) {
  const roles = ((user as { roles?: Role[] | null } | null)?.roles ?? []) as Role[]
  const name = ((user as { name?: string | null } | null)?.name ?? '').split(' ')[0]
  const actions = quickActions(roles)
  return (
    <section className="sila-welcome" aria-labelledby="sila-welcome-title">
      <h1 id="sila-welcome-title" className="sila-welcome__title">
        {partOfDay()}
        {name ? `, ${name}` : ''}
      </h1>
      {roles.length ? (
        <div className="sila-welcome__roles">
          {roles.map((role) => (
            <p key={role}>
              <strong>{ROLE_LABEL[role]}.</strong> {ROLE_DESCRIPTION[role]}
            </p>
          ))}
        </div>
      ) : null}
      <p className="sila-welcome__help">
        New here? Press <strong>Help</strong> at the top right for a step-by-step guide to the
        screen you’re on, or take the tour again from there.
      </p>

      {actions.length ? (
        <div data-tour="quick-actions">
          <h2 className="sila-section-title">What would you like to do?</h2>
          <ul className="sila-cards">
            {actions.map((action) => (
              <li key={action.href}>
                <a className="sila-card" href={action.href}>
                  <span className="sila-card__title">
                    <Icon name={iconOf(action.href)} />
                    {action.title}
                  </span>
                  <span className="sila-card__text">{action.description}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
