/**
 * Post selection: draft filtering and ordering.
 *
 * Deliberately free of `astro:content` imports so it stays a plain unit under
 * test. Callers fetch the collection and hand the entries in; the structural
 * `PostLike` type is all this module needs to know about them.
 */

export interface PostLike {
  id: string;
  data: {
    publishDate: Date;
    draft: boolean;
  };
}

export interface SelectOptions {
  /**
   * Include posts flagged `draft: true`. Pages pass `import.meta.env.DEV`, so
   * drafts are previewable with `npm run dev` and absent from every production
   * artefact — pages, RSS and sitemap alike.
   */
  includeDrafts?: boolean;
  /** Truncate to the N most recent posts. Omit for all of them. */
  limit?: number;
}

/**
 * Newest first. Ties on `publishDate` — two posts on the same day — fall back
 * to descending id so the order is stable across builds rather than dependent
 * on the filesystem's directory order.
 */
export function sortByDateDesc<T extends PostLike>(posts: readonly T[]): T[] {
  return [...posts].sort((a, b) => {
    const delta = b.data.publishDate.getTime() - a.data.publishDate.getTime();
    return delta !== 0 ? delta : b.id.localeCompare(a.id);
  });
}

/** Drop drafts unless explicitly asked for them. */
export function filterDrafts<T extends PostLike>(posts: readonly T[], includeDrafts = false): T[] {
  return includeDrafts ? [...posts] : posts.filter((post) => !post.data.draft);
}

/** Filter, sort and optionally truncate in one call — what every page wants. */
export function selectPosts<T extends PostLike>(
  posts: readonly T[],
  { includeDrafts = false, limit }: SelectOptions = {},
): T[] {
  const selected = sortByDateDesc(filterDrafts(posts, includeDrafts));
  return limit === undefined ? selected : selected.slice(0, Math.max(0, limit));
}
