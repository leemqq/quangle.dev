import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
// Imported straight from zod: `astro:content`'s re-exported `z` is deprecated
// in Astro 7.
import { z } from 'zod';

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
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
  }),
});

export const collections = { blog };
