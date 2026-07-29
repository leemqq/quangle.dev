/**
 * Checks what the blog post claims the schema does: "A typo in a date, a missing
 * description, a `draft` flag spelled `drafts` — the build fails instead of
 * quietly shipping something wrong."
 *
 * The third of those only holds because the schema is a `strictObject`. Astro
 * calls `schema.safeParseAsync(data)` with no strictness of its own, so a plain
 * `z.object` would strip `drafts` and publish the post — which is why the claim
 * is asserted here rather than trusted.
 *
 * These assertions run against the same object `src/content.config.ts` hands to
 * `defineCollection`, not a copy of it.
 *
 * There is deliberately no sweep over the committed posts' own frontmatter here.
 * The strict schema already enforces that at build time for every file the glob
 * loader reads, drafts included, and `npm run verify` builds before it tests — so
 * an undeclared key fails earlier, with zod naming the offender. A second
 * frontmatter parser would only add a way to disagree with real YAML.
 */
import { describe, expect, it } from 'vitest';

import { blogSchema } from './blog-schema';

const VALID = {
  title: 'A post',
  description: 'One sentence.',
  publishDate: '2026-07-29',
};

describe('the blog frontmatter schema', () => {
  it('accepts the minimum a post has to declare', () => {
    const parsed = blogSchema.safeParse(VALID);
    expect(parsed.success).toBe(true);
    expect(parsed.data?.draft).toBe(false);
    expect(parsed.data?.tags).toEqual([]);
    expect(parsed.data?.publishDate).toEqual(new Date('2026-07-29'));
  });

  it('rejects a typo in the date', () => {
    const parsed = blogSchema.safeParse({ ...VALID, publishDate: '2026-13-45' });
    expect(parsed.success).toBe(false);
  });

  it('rejects a missing description', () => {
    const { description: _omitted, ...withoutDescription } = VALID;
    expect(blogSchema.safeParse(withoutDescription).success).toBe(false);
  });

  it('rejects an empty description rather than shipping a blank meta tag', () => {
    expect(blogSchema.safeParse({ ...VALID, description: '' }).success).toBe(false);
  });

  it('rejects `draft` misspelled as `drafts`, naming the key', () => {
    const parsed = blogSchema.safeParse({ ...VALID, drafts: true });
    expect(parsed.success).toBe(false);
    expect(JSON.stringify(parsed.error?.issues)).toContain('drafts');
  });

  it('rejects any unrecognised key, not just that one spelling', () => {
    expect(blogSchema.safeParse({ ...VALID, publishedDate: '2026-07-29' }).success).toBe(false);
    expect(blogSchema.safeParse({ ...VALID, author: 'Quang Le' }).success).toBe(false);
  });
});
