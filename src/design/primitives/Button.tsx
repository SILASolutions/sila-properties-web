import type { CSSProperties, ReactNode } from 'react'

import { cx } from '@/lib/cx'

import { SmartLink } from './SmartLink'

/** ink on light grounds, light on dark grounds, ghost (outline) on dark grounds. */
export type ButtonVariant = 'ink' | 'light' | 'ghost'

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
}

type ActionButtonProps = CommonProps & {
  href?: undefined
  type?: 'button' | 'submit'
  disabled?: boolean
  onClick?: () => void
}

export type ButtonProps = LinkButtonProps | ActionButtonProps

const classes = (variant: ButtonVariant, className?: string) =>
  cx('btn', variant !== 'ink' && variant, className)

/** The reference's `.btn`: caps label and a line that grows on hover. */
export function Button(props: ButtonProps) {
  const { variant = 'ink', className, style, children } = props
  const line = <i aria-hidden="true" />

  if (props.href !== undefined) {
    return (
      <SmartLink
        href={props.href}
        newTab={props.newTab}
        className={classes(variant, className)}
        style={style}
        data-cta={props.cta ? '' : undefined}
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
