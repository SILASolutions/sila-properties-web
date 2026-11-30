import type { CSSProperties, ReactNode } from 'react'

import type { ButtonVariant } from '@/design/buttons'
import { cx } from '@/lib/cx'

import { SmartLink } from './SmartLink'

export type { ButtonVariant } from '@/design/buttons'

type CommonProps = {
  variant?: ButtonVariant
  className?: string
  style?: CSSProperties
  children: ReactNode
}

type LinkButtonProps = CommonProps & {
  href: string
  newTab?: boolean
  /** Counted as a call to action (analytics' cta_click; M12). */
  cta?: boolean
  /** The id of what the button is about, when its words alone don't say (a role's Apply). */
  describedBy?: string
  /** The analytics event a download names for itself, and what it's for (src/analytics). */
  event?: { name: string; item?: string }
}

type ActionButtonProps = CommonProps & {
  href?: undefined
  type?: 'button' | 'submit'
  disabled?: boolean
  onClick?: () => void
}

export type ButtonProps = LinkButtonProps | ActionButtonProps

const classes = (variant: ButtonVariant, className?: string) =>
  cx('btn', variant === 'clay' && 'clay', className)

/**
 * The design's buttons (docs/DESIGN_INVENTORY.md): `outline` (the default) takes its ground's
 * colours and leads with the copper square; `clay` is filled Fired Clay with an arrow in a
 * burgundy box (the nav's Enquire, the footer's Register your interest).
 */
export function Button(props: ButtonProps) {
  const { variant = 'outline', className, style, children } = props
  const line = <i aria-hidden="true" />

  if (props.href !== undefined) {
    return (
      <SmartLink
        href={props.href}
        newTab={props.newTab}
        className={classes(variant, className)}
        style={style}
        data-cta={props.cta ? '' : undefined}
        aria-describedby={props.describedBy}
        data-event={props.event?.name}
        data-event-item={props.event?.item}
      >
        {children}
        {line}
      </SmartLink>
    )
  }

  return (
    <button
      type={props.type ?? 'button'}
      disabled={props.disabled}
      onClick={props.onClick}
      className={classes(variant, className)}
      style={style}
    >
      {children}
      {line}
    </button>
  )
}

/** A row of buttons; stacks on the 390 frame. */
export function ButtonGroup({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('btns', className)}>{children}</div>
}
