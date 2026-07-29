import { describe, expect, it } from 'vitest';

import { formatDate, toDateAttribute } from './date';

describe('formatDate', () => {
  it('renders a long-form British date', () => {
    expect(formatDate(new Date('2026-07-29'))).toBe('29 July 2026');
  });

  it('does not zero-pad the day', () => {
    expect(formatDate(new Date('2026-02-04'))).toBe('4 February 2026');
  });

  it('keeps a bare YYYY-MM-DD on its own calendar day', () => {
    // Frontmatter dates parse as midnight UTC. Formatting in local time would
    // show the previous day for any reader west of Greenwich, so the formatter
    // pins the timezone to UTC.
    expect(formatDate(new Date('2026-01-01'))).toBe('1 January 2026');
    expect(formatDate(new Date('2026-12-31'))).toBe('31 December 2026');
  });
});

describe('toDateAttribute', () => {
  it('emits the machine-readable form used by <time datetime>', () => {
    expect(toDateAttribute(new Date('2026-07-29'))).toBe('2026-07-29');
  });

  it('drops any time component', () => {
    expect(toDateAttribute(new Date('2026-07-29T13:45:12Z'))).toBe('2026-07-29');
  });
});
