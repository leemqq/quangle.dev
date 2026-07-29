/**
 * Frontmatter schema for the `blog` collection.
 *
 * It lives here rather than inline in `src/content.config.ts` so tests can
 * import the same object the build validates against. A redeclared copy would
 * drift and give exactly the false assurance the tests exist to prevent.
 */
// Imported straight from zod: `astro:content`'s re-exported `z` is deprecated
// in Astro 7.
import { z } from 'zod';

/**
 * `strictObject`, not `object`: an unrecognised key fails the build instead of
 * being silently stripped. A `draft` flag typed as `drafts` would otherwise
 * publish the post, and a loud build error naming the key beats that — the cost
 * of a genuinely new key is declaring it here at the moment it is needed.
 */
export const blogSchema = z.strictObject({
  /** Rendered as the <h1> and the <title> prefix. */
  title: z.string().min(1),
  /** Used for the meta description, the OG description and the blog index. */
  description: z.string().min(1),
  /** `YYYY-MM-DD` in frontmatter; coerced to a Date at build time. */
  publishDate: z.coerce.date(),
  /** Set when a published post is materially revised. */
  updatedDate: z.coerce.date().optional(),
  tags: z.array(z.string().min(1)).default([]),
  /**
   * Drafts are excluded from production builds (and from the RSS feed and
   * sitemap) but stay visible in `astro dev` so they can be previewed.
   */
  draft: z.boolean().default(false),
});
