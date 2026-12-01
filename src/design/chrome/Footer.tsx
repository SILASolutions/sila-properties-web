import { SmartLink } from '@/design/primitives/SmartLink'
import { Wordmark } from '@/design/primitives/Wordmark'

import type { FooterContent } from './types'

const isExternal = (href: string) => /^https?:\/\//.test(href)

/** The site footer (the reference's `.foot`), with the giant wordmark. */
export function Footer({ content }: { content: FooterContent }) {
  return (
    <footer className="foot">
      <div className="ft">
        <p className="t78">{content.tagline}</p>
        <nav className="fl b14" aria-label={content.linksLabel}>
          {content.columns.map((column, i) => (
            <div key={i}>
              {column.map((link) => (
                <SmartLink key={link.href} className="u" href={link.href}>
                  {link.label}
                </SmartLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="fo">
          <span className="cap">{content.office.label}</span>
          <p className="b14">{content.office.address}</p>
          <span className="cap so-l">{content.social.label}</span>
          <nav className="so b14" aria-label={content.socialLabel}>
            {content.social.links.map((link) => (
              <SmartLink
                key={link.href}
                className="u"
                href={link.href}
                newTab={isExternal(link.href)}
              >
                {link.label}
              </SmartLink>
            ))}
          </nav>
        </div>
      </div>
      {content.showWordmark ? (
        <div className="big">
          <Wordmark />
        </div>
      ) : null}
      <div className="bar">
        <span>{content.copyright}</span>
        <span className="lg">
          {content.legal.map((link) => (
            <SmartLink key={link.href} href={link.href}>
              {link.label}
            </SmartLink>
          ))}
          {content.consent ? (
            // Opens the cookie banner again, to change or withdraw consent (BLUEPRINT §10).
            <button type="button" data-consent-open="">
              {content.consent}
            </button>
          ) : null}
        </span>
        <span>{content.signature}</span>
      </div>
    </footer>
  )
}
