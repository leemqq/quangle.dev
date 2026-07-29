/** Date helpers shared by the blog index, post pages and the RSS feed. */

const DISPLAY_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/**
 * Human-readable date, e.g. `4 February 2026`.
 *
 * Forced to UTC so a post dated `2026-02-04` never renders as the 3rd for
 * readers (or build machines) west of Greenwich.
 */
export function formatDate(date: Date): string {
  return DISPLAY_FORMAT.format(date);
}

/** `YYYY-MM-DD`, for the `datetime` attribute of a `<time>` element. */
export function toDateAttribute(date: Date): string {
  return date.toISOString().slice(0, 10);
}
