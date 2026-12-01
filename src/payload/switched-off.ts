/**
 * The engine's modules this site keeps in its schema but doesn't use (ADR-0001, ADR-0004,
 * ADR-0009). Their collections leave the admin's menu, and the fields that point at them leave
 * the admin's forms, so no one fills in what the site never shows. Their data and API stay.
 * Turning a module on is taking it off this list. A skin list: sila-web's is empty.
 */
export const SWITCHED_OFF = ['insights', 'divisions', 'sectors', 'clients'] as const

export const switchedOff = (slug: string): boolean =>
  (SWITCHED_OFF as readonly string[]).includes(slug)
