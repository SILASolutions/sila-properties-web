'use client'

import { useEffect, useRef } from 'react'

import { Button } from '@/design/primitives/Button'
import { SmartLink } from '@/design/primitives/SmartLink'
import { Wordmark } from '@/design/primitives/Wordmark'
import { cx } from '@/lib/cx'

import type { LinkItem, MobileMenuContent } from './types'

type MobileMenuProps = {
  id?: string
  content: MobileMenuContent
  home: LinkItem
  open: boolean
  onClose?: () => void
  /**
   * Shows the menu in place, open, without taking over the page (the kitchen sink). The live
   * menu is a modal dialog over the whole viewport.
   */
  preview?: boolean
}

const FOCUSABLE = 'a[href], button:not([disabled])'

/** Full-screen menu for the 390 frame and tablets (the reference's `.mmenu`). */
export function MobileMenu({ id, content, home, open, onClose, preview = false }: MobileMenuProps) {
  const ref = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  // While open: the page behind doesn't scroll, focus moves to Close (as in the reference), Tab
  // stays inside the dialog and Escape closes it.
  useEffect(() => {
    if (preview || !open) return
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    const timer = window.setTimeout(() => closeRef.current?.focus(), 50)

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose?.()
        return
      }
      if (event.key !== 'Tab' || !ref.current) return
      const focusable = [...ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)]
      const first = focusable[0]
      const last = focusable.at(-1)
      if (!first || !last) return
      const inside = ref.current.contains(document.activeElement)
      if (event.shiftKey && (document.activeElement === first || !inside)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || !inside)) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = overflow
    }
  }, [open, preview, onClose])

  const close = () => onClose?.()
  const dialog = preview
    ? { 'aria-label': content.dialogLabel }
    : { role: 'dialog', 'aria-modal': true, 'aria-label': content.dialogLabel }

  return (
    <div
      ref={ref}
      id={id}
      className={cx('mmenu', preview && 'in-place')}
      data-open={open}
      data-snap-ignore=""
      {...dialog}
    >
      <div className="top">
        <SmartLink className="home" href={home.href} aria-label={home.label} onClick={close}>
          <Wordmark />
        </SmartLink>
        <button ref={closeRef} type="button" className="close" onClick={close}>
          {content.closeLabel}
        </button>
      </div>
      <nav aria-label={content.navLabel}>
        {content.items.map((item) => (
          <MenuEntry key={item.href} item={item} onNavigate={close} />
        ))}
      </nav>
      <Button href={content.cta.href} variant="light">
        {content.cta.label}
      </Button>
      <p className="addr">{content.address}</p>
    </div>
  )
}

function MenuEntry({
  item,
  onNavigate,
}: {
  item: MobileMenuContent['items'][number]
  onNavigate: () => void
}) {
  return (
    <>
      <SmartLink href={item.href} onClick={onNavigate}>
        {item.label}
      </SmartLink>
      {item.children?.length ? (
        <div className="sub">
          {item.children.map((child) => (
            <SmartLink key={child.href} href={child.href} onClick={onNavigate}>
              {child.label}
            </SmartLink>
          ))}
        </div>
      ) : null}
    </>
  )
}
