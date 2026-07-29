import { describe, expect, it } from 'vitest';

import { filterDrafts, selectPosts, sortByDateDesc, type PostLike } from './posts';

function post(id: string, publishDate: string, draft = false): PostLike {
  return { id, data: { publishDate: new Date(publishDate), draft } };
}

const older = post('older', '2026-01-10');
const newer = post('newer', '2026-06-01');
const newest = post('newest', '2026-07-29');
const draft = post('unfinished', '2026-07-01', true);

describe('sortByDateDesc', () => {
  it('orders newest first', () => {
    expect(sortByDateDesc([older, newest, newer]).map((p) => p.id)).toEqual([
      'newest',
      'newer',
      'older',
    ]);
  });

  it('breaks same-day ties on descending id so build output is deterministic', () => {
    const a = post('a-first', '2026-03-03');
    const b = post('b-second', '2026-03-03');
    expect(sortByDateDesc([a, b]).map((p) => p.id)).toEqual(['b-second', 'a-first']);
    expect(sortByDateDesc([b, a]).map((p) => p.id)).toEqual(['b-second', 'a-first']);
  });

  it('does not mutate its input', () => {
    const input = [older, newest];
    sortByDateDesc(input);
    expect(input.map((p) => p.id)).toEqual(['older', 'newest']);
  });
});

describe('filterDrafts', () => {
  it('drops drafts by default', () => {
    expect(filterDrafts([newer, draft]).map((p) => p.id)).toEqual(['newer']);
  });

  it('keeps drafts when asked', () => {
    expect(filterDrafts([newer, draft], true).map((p) => p.id)).toEqual(['newer', 'unfinished']);
  });
});

describe('selectPosts', () => {
  const all = [older, draft, newest, newer];

  it('excludes drafts and sorts newest first', () => {
    expect(selectPosts(all).map((p) => p.id)).toEqual(['newest', 'newer', 'older']);
  });

  it('includes drafts in their date position when includeDrafts is set', () => {
    expect(selectPosts(all, { includeDrafts: true }).map((p) => p.id)).toEqual([
      'newest',
      'unfinished',
      'newer',
      'older',
    ]);
  });

  it('applies the limit after filtering, not before', () => {
    // A naive `slice` before the draft filter would return only `newest` here,
    // because the draft would eat the second slot.
    expect(selectPosts(all, { limit: 2 }).map((p) => p.id)).toEqual(['newest', 'newer']);
  });

  it('treats a limit of zero as "none" and a negative limit as the same', () => {
    expect(selectPosts(all, { limit: 0 })).toEqual([]);
    expect(selectPosts(all, { limit: -5 })).toEqual([]);
  });

  it('is unbothered by an empty collection', () => {
    expect(selectPosts([])).toEqual([]);
    expect(selectPosts([], { limit: 3 })).toEqual([]);
  });
});
