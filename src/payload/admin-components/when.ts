/**
 * A time as the admin shows it: in India, whatever zone the server runs in (Vercel's is UTC), so
 * a publisher reads the time they scheduled.
 */
export const whenInIndia = (at: string | Date) =>
  `${new Date(at).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'medium',
    timeStyle: 'short',
  })} IST`
