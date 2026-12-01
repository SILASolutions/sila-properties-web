import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'

import type { Role } from '../../access/roles'
import { GuideView } from './GuideView'
import { guidesFor } from './guides'

/**
 * The help centre, /admin/help (ADR-0023): every guide the person can use, listed on the left,
 * the chosen one beside it with its pictures. The Help panel opens any guide here, full size.
 */
export function HelpCentre({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, locale, permissions, visibleEntities } = initPageResult
  if (!req.user) redirect('/admin/login?redirect=%2Fadmin%2Fhelp')
  const roles = ((req.user as { roles?: Role[] | null }).roles ?? []) as Role[]
  const guides = guidesFor(roles)
  const asked = typeof searchParams?.guide === 'string' ? searchParams.guide : null
  const guide = guides.find((g) => g.slug === asked) ?? guides[0]

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      searchParams={searchParams}
      user={req.user ?? undefined}
      visibleEntities={visibleEntities}
    >
      <Gutter>
        <div className="sila-help-centre">
          <header className="sila-help-centre__header">
            <h1>Help centre</h1>
            <p>
              Step-by-step guides to the admin, with pictures. The <strong>Help</strong> button at
              the top right of every screen opens the guide to that screen beside it.
            </p>
          </header>
          <div className="sila-help-centre__layout">
            <nav className="sila-help-centre__nav" aria-label="Guides">
              <ul>
                {guides.map((g) => (
                  <li key={g.slug}>
                    <Link
                      href={`/admin/help?guide=${g.slug}`}
                      aria-current={g.slug === guide?.slug ? 'page' : undefined}
                    >
                      {g.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link className="sila-help-centre__tour" href="/admin?tour=dashboard">
                Take the welcome tour
              </Link>
            </nav>
            <div className="sila-help-centre__guide">
              {guide ? <GuideView guide={guide} size="page" /> : null}
            </div>
          </div>
        </div>
      </Gutter>
    </DefaultTemplate>
  )
}
