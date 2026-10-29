import type { MarketArticle } from '@/lib/types';

// Which /news/[slug] articles are allowed into Google's index.
//
// A prior version of this file noindexed everything except a ~200-slug
// keep-list + a 14-day recency window, trading reach for concentrating
// crawl budget/quality signal on proven performers (see SEO_CHANGELOG.md,
// "Oct 16 Recovery Mission" entry). Explicitly reverted per user decision
// (2026-10-26): the site is too early-stage for that trade-off right now
// -- the priority is maximizing impressions/reach, not yet protecting an
// established ranking position. Every article is indexable again, aside
// from canonicalised duplicates (a separate, already-agreed-upon policy,
// not a volume decision -- see isCanonicalisedDuplicate below).

type IndexingFields = Pick<MarketArticle, 'slug' | 'published_at' | 'impact_score' | 'canonical_slug'>;

// A near-duplicate whose canonical points at a sibling article (set by
// backfill_dedup_canonicals.py — see SEO_CHANGELOG.md).
export function isCanonicalisedDuplicate(article: IndexingFields): boolean {
  return Boolean(article.canonical_slug && article.canonical_slug !== article.slug);
}

// Whether the page should emit noindex. Canonicalised duplicates are NOT
// noindexed: the team chose canonical-tag-only handling for them, and
// noindex + a cross-page canonical sends Google contradictory signals.
export function isNewsIndexable(_article: IndexingFields): boolean {
  return true;
}
