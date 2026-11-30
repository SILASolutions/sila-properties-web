import { Button } from '@/design/primitives/Button'
import { SmartLink } from '@/design/primitives/SmartLink'
import { Wordmark } from '@/design/primitives/Wordmark'

import type { FooterContent, LinkItem } from './types'

const isExternal = (href: string) => /^https?:\/\//.test(href)

function Links({ links }: { links: LinkItem[] }) {
  return links.map((link) => (
    <SmartLink key={link.href} className="u" href={link.href} newTab={isExternal(link.href)}>
      {link.label}
    </SmartLink>
  ))
}

/**
 * The site footer (docs/DESIGN_INVENTORY.md, "Footer"): the tagline with the Register your
 * interest button, five labelled columns (the link columns, the office, the social links and the
 * legal links), the disclaimer with Back to top, and the giant lock-up in Champagne.
 */
export function Footer({ content }: { content: FooterContent }) {
  return (
    <footer className="foot dark">
      <div className="ft">
        <p className="t88 ftg">{content.tagline}</p>
        <div className="fc">
          {content.cta ? (
            <Button href={content.cta.href} variant="clay">
              {content.cta.label}
            </Button>
          ) : null}
          <p className="b18 sig">{content.signature}</p>
        </div>
      </div>
      <div className="fg b18">
        {content.columns.map((column, i) => (
          <nav key={i} className="fl" aria-label={column.label || content.linksLabel}>
            {column.label ? <p className="cap">{column.label}</p> : null}
            <Links links={column.links} />
          </nav>
        ))}
        <div className="fl">
          <p className="cap">{content.office.label}</p>
          <address>{content.office.address}</address>
        </div>
        {content.social.links.length ? (
          <nav className="fl so" aria-label={content.social.label || content.socialLabel}>
            <p className="cap">{content.social.label}</p>
            <Links links={content.social.links} />
          </nav>
        ) : (
          // No addresses yet: the column keeps its place, so Legal stays in the fifth.
          <div className="fl" />
        )}
        <div className="fl lg">
          <p className="cap">{content.legalLabel}</p>
          <Links links={content.legal} />
          <span>{content.copyright}</span>
          {content.consent ? (
            // Opens the cookie banner again, to change or withdraw consent (BLUEPRINT §10). Not in
            // the design: it goes last, so the designed lines keep their places.
            <button type="button" className="u" data-consent-open="">
              {content.consent}
            </button>
          ) : null}
        </div>
      </div>
      <div className="fb">
        {content.disclaimer ? <p className="b15 m">{content.disclaimer}</p> : null}
        {/* "#top" scrolls to the top of the page by itself, with or without script. */}
        <a className="btt b15" href="#top">
          {content.backToTop}
          <i aria-hidden="true" />
        </a>
      </div>
      {content.showWordmark ? (
        <div className="big">
          <Wordmark />
        </div>
      ) : null}
    </footer>
  )
}
