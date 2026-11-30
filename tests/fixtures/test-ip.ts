/**
 * Visitor addresses for the forms and careers tests, new on every run: their rate-limit windows
 * live in the database for ten minutes, so a rerun must not share them. IPv6 documentation
 * addresses (2001:db8::/32), stamped with the run's start.
 */
const STAMP = Date.now().toString(16).slice(-8).padStart(8, '0')
let count = 0

export const freshIp = () =>
  `2001:db8:${STAMP.slice(0, 4)}:${STAMP.slice(4)}::${(count++).toString(16)}`
