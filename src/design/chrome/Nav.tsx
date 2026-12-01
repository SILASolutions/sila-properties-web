'use client'

import { usePathname } from 'next/navigation'
import { type FocusEvent, useCallback, useEffect, useId, useRef, useState } from 'react'

import { Button } from '@/design/primitives/Button'
import { SmartLink } from '@/design/primitives/SmartLink'
import { Wordmark } from '@/design/primitives/Wordmark'
import { cx } from '@/lib/cx'

import { isCurrent } from './is-current'
import { MobileMenu } from './MobileMenu'
import type { NavContent, NavItem } from './types'

export type NavTone = 'light' | 'dark'

type NavProps = {
  content: NavContent
  /** Text colour for the ground underneath (the design's nav is white on every page). */
  tone?: NavTone
  /** Filled bar with a bottom rule (shown when scrolling back up). */
  solid?: boolean
  /**
   * Slid up out of view (scrolling down), from the scroll system. The design keeps its nav in view
   * on every page (owner, ADR-0003), so this bar ignores it.
   */
  hidden?: boolean
  /** `inline` places the bar in its container instead of fixing it to the viewport (kitchen sink). */
  layout?: 'fixed' | 'inline'
  /** Overrides the current path used for the active link (kitchen sink). */
  currentPath?: string
}

/** How long the pointer may be away from the button and dropdown before it closes. */
const HOVER_GRACE_MS = 200

/**
 * The site header (docs/DESIGN_INVENTORY.md, "Nav"): the lock-up over the gradient line, the links
 * with the Portfolio dropdown, and Enquire; the mobile menu replaces the links on phones.
 */
export function Nav({
  content,
  tone = 'light',
  solid = false,
  layout = 'fixed',
  currentPath,
}: NavProps) {
  const pathname = usePathname()
  const path = currentPath ?? pathname
  const [dropOpen, setDropOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [openedOn, setOpenedOn] = useState(pathname)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuId = useId()

  // Close everything when the page changes (state adjusted during render, not in an effect).
  if (pathname !== openedOn) {
    setOpenedOn(pathname)
    setDropOpen(false)
    setMenuOpen(false)
  }

  const closeMenu = useCallback(() => {
    setMenuOpen(false)
    menuButtonRef.current?.focus({ preventScroll: true })
  }, [])

  return (
    <>
      <header
        className={cx(
          'nav',
          tone === 'dark' && 'dark-nav',
          solid && 'solid',
          layout === 'inline' && 'in-place',
        )}
        aria-label={content.siteLabel}
      >
        <SmartLink className="home" href={content.home.href} aria-label={content.home.label}>
          <Wordmark />
        </SmartLink>
        <nav className="links" aria-label={content.primaryLabel}>
          {content.items.map((item, i) =>
            item.type === 'link' ? (
              <SmartLink
                key={i}
                href={item.href}
                className="u"
                aria-current={isCurrent(item.href, path) ? 'page' : undefined}
              >
                {item.label}
              </SmartLink>
            ) : (
              <Dropdown
                key={i}
                item={item}
                path={path}
                open={dropOpen}
                onOpenChange={setDropOpen}
              />
            ),
          )}
        </nav>
        <Button href={content.cta.href} variant="clay" className="cta">
          {content.cta.label}
        </Button>
        <button
          ref={menuButtonRef}
          type="button"
          className="menu-btn"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onClick={() => setMenuOpen(true)}
        >
          {content.menuLabel}
          <i aria-hidden="true" />
        </button>
      </header>
      <div
        className="scrim"
        data-open={dropOpen}
        aria-hidden="true"
        onClick={() => setDropOpen(false)}
      />
      <MobileMenu
        id={menuId}
        content={content.mobileMenu}
        home={content.home}
        open={menuOpen}
        onClose={closeMenu}
      />
    </>
  )
}

type DropdownProps = {
  item: Extract<NavItem, { type: 'dropdown' }>
  path: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * The services dropdown. On devices with a hover pointer it opens on hover and stays open while
 * the pointer is over the button or the panel (with a short grace period), as in the reference.
 * Click, Enter and Space toggle it. It sits right after its button, so Tab moves into its links.
 */
function Dropdown({ item, path, open, onOpenChange }: DropdownProps) {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const hoverTimer = useRef<number | undefined>(undefined)
  const openedByHover = useRef(false)
  const [left, setLeft] = useState(16)
  const panelId = useId()
  const current = item.items.some((link) => isCurrent(link.href, path))

  // The panel's links line up with the button's label (and the panel stays 16px from the edge).
  const place = useCallback(() => {
    const rect = buttonRef.current?.getBoundingClientRect()
    const panel = panelRef.current
    const inset = panel ? parseFloat(getComputedStyle(panel).paddingLeft) || 0 : 0
    if (rect) setLeft(Math.max(16, rect.left - inset))
  }, [])

  // While open: follow the button on resize, and Escape closes (returning focus from the panel).
  useEffect(() => {
    if (!open) return
    place()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (panelRef.current?.contains(document.activeElement)) buttonRef.current?.focus()
      onOpenChange(false)
    }
    window.addEventListener('resize', place)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, place, onOpenChange])

  useEffect(() => () => window.clearTimeout(hoverTimer.current), [])

  const canHover = () => window.matchMedia('(hover: hover)').matches

  const onPointerEnter = () => {
    if (!canHover()) return
    window.clearTimeout(hoverTimer.current)
    if (!open) openedByHover.current = true
    onOpenChange(true)
  }

  const onPointerLeave = () => {
    if (!canHover()) return
    window.clearTimeout(hoverTimer.current)
    hoverTimer.current = window.setTimeout(() => {
      const hovered = buttonRef.current?.matches(':hover') || panelRef.current?.matches(':hover')
      if (!hovered) onOpenChange(false)
    }, HOVER_GRACE_MS)
  }

  // A click on a dropdown that hover has just opened keeps it open instead of closing it again.
  const onClick = () => {
    if (open && openedByHover.current) {
      openedByHover.current = false
      return
    }
    openedByHover.current = false
    onOpenChange(!open)
  }

  // Close once focus has left both the button and the panel.
  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    const next = event.relatedTarget as Node | null
    if (next && event.currentTarget.contains(next)) return
    if (next) onOpenChange(false)
  }

  return (
    <div className="dd" onBlur={onBlur}>
      <button
        ref={buttonRef}
        type="button"
        className="dd-btn u"
        aria-expanded={open}
        aria-controls={panelId}
        aria-current={current ? 'page' : undefined}
        onClick={onClick}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
      >
        {item.label}
        <span className="chev" aria-hidden="true" />
      </button>
      <div
        ref={panelRef}
        id={panelId}
        className="drop"
        data-open={open}
        role="region"
        aria-label={item.label}
        style={{ left }}
        onPointerEnter={() => window.clearTimeout(hoverTimer.current)}
        onPointerLeave={onPointerLeave}
        data-snap-ignore=""
      >
        <span className="cap">{item.caption}</span>
        {item.items.map((link, i) => (
          <SmartLink
            key={i}
            href={link.href}
            className={link.sub ? 'kid' : undefined}
            onClick={() => onOpenChange(false)}
          >
            {link.label}
          </SmartLink>
        ))}
      </div>
    </div>
  )
}
