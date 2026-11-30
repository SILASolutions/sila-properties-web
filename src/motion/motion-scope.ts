/**
 * Whether an element sits in a section whose motion is off (a block's section settings write
 * `data-motion="off"`). Such sections show every effect in its final state, whatever the tier.
 */
export const motionOff = (el: Element | null | undefined): boolean =>
  Boolean(el?.closest('[data-motion="off"]'))
