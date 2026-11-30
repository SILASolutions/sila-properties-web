/**
 * How fast the cursor lens catches up with the pointer, per second, in the Field and the Lens.
 * The reference's 8 trailed the pointer by about an eighth of a second, which read as lag; 20
 * keeps the glide but stays close behind (ADR-0020).
 */
export const FOLLOW_RATE = 20
