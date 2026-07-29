import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

import { SITE } from '../config';
import { selectPosts } from '../lib/posts';

export const GET: APIRoute = async (context) => {
  // Drafts are never syndicated, even in dev — a feed reader that picks one up
  // has no way to un-see it.
  const posts = selectPosts(await getCollection('blog'));

  return rss({
    title: `${SITE.title} — Blog`,
    description: SITE.description,
    // `context.site` is set because `site` is configured in astro.config.ts.
    site: context.site!,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.publishDate,
      link: `/blog/${post.id}`,
      categories: [...post.data.tags],
    })),
    // Match the canonical URLs in BaseHead and the sitemap, which are all
    // slash-free, so a post has exactly one address across every feed.
    trailingSlash: false,
    customData: `<language>en-gb</language>`,
  });
};
