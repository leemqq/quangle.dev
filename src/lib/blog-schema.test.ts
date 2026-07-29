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
 */
import { readFileSync, readdirSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { blogSchema } from './blog-schema';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const POSTS = join(ROOT, 'src/content/blog');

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

/**
 * Top-level keys of a post's YAML frontmatter. Deliberately shallow: the schema
 * has no nested objects, so a `^key:` sweep of the leading `---` block is enough
 * to catch a key that was used before it was declared.
 */
function frontmatterKeys(markdown: string): string[] {
  const block = /^---\r?\n([\s\S]*?)\r?\n---/.exec(markdown)?.[1] ?? '';
  return [...block.matchAll(/^([A-Za-z_][\w-]*):/gm)].map((match) => match[1] as string);
}

const postFiles = readdirSync(POSTS).filter((file) => ['.md', '.mdx'].includes(extname(file)));

describe('the committed posts', () => {
  it('found posts to check', () => {
    expect(postFiles.length).toBeGreaterThan(0);
  });

  it.each(postFiles)('%s uses only keys the schema declares', (file) => {
    const declared = Object.keys(blogSchema.shape);
    const used = frontmatterKeys(readFileSync(join(POSTS, file), 'utf8'));
    expect(used.length).toBeGreaterThan(0);
    expect(used.filter((key) => !declared.includes(key))).toEqual([]);
  });
});
