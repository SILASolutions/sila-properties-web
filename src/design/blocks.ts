/**
 * The type a block's heading uses. BlockHeader (an engine part) reads these, so a site's design
 * sets its section titles, ledes, body copy and sub-labels here, not in the engine (ADR-0005).
 */
export const HEADING = {
  /** Section titles: the design's d88 (docs/DESIGN_INVENTORY.md, "Type"). */
  title: 't88',
  /** The header's compact title. */
  compactTitle: 't64',
  /** The lede beside or under the title: lead24. */
  lede: 'b24',
  /** Body copy: t18. */
  body: 'b18',
  /** The sub-label under a title: sub15, Terracotta on light grounds and Fired Clay on dark. */
  sub: 'sub',
} as const
