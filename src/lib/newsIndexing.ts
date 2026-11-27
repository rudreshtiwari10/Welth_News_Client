import type { MarketArticle } from '@/lib/types';
import recentlyPerformingLegacySlugs from './recentlyPerformingLegacySlugs.json';

// Which /news/[slug] articles are allowed into Google's index.
//
// History: a prior version noindexed everything except a ~200-slug
// keep-list + a 14-day recency window (see SEO_CHANGELOG.md, "Oct 16
// Recovery Mission"). Reverted 2026-10-26 since that was a speculative
// bet made without data. This version is different: it's scoped to a
// specific, repeatedly-confirmed population, not a guess.
//
// GSC's full Coverage drilldown (2026-11-27, cross-referenced against
// our own DB for ~2,000 articles) showed the "Crawled - currently not
// indexed" bucket (2,688 pages) is 96% articles published Mar-Jun 2026
// -- the pre-quality-rewrite high-volume era -- re-crawled repeatedly as
// recently as November and rejected every time. Essentially none of the
// July+ content shows this pattern, meaning the Nov quality/volume
// rewrite is working; this is a bounded legacy problem, not a site-wide
// one. These pages get zero indexed impressions today regardless, so
// noindexing them costs nothing currently and frees crawl budget Google
// is otherwise spending re-confirming a decision it's already made.
//
// recentlyPerformingLegacySlugs.json guards against over-reach: any
// Mar-Jun article that actually had real GSC impressions in the last 90
// days (as of 2026-11-27) is excluded from this rule and stays
// indexable, same as everything from July onward. Regenerate this list
// periodically from fresh GSC data rather than hand-editing it.
const LEGACY_CUTOFF = new Date('2026-07-01T00:00:00Z').getTime();
const PROTECTED_LEGACY_SLUGS = new Set<string>(recentlyPerformingLegacySlugs as string[]);

type IndexingFields = Pick<MarketArticle, 'slug' | 'published_at' | 'impact_score' | 'canonical_slug'>;

// A near-duplicate whose canonical points at a sibling article (set by
// backfill_dedup_canonicals.py — see SEO_CHANGELOG.md).
export function isCanonicalisedDuplicate(article: IndexingFields): boolean {
  return Boolean(article.canonical_slug && article.canonical_slug !== article.slug);
}

// Whether the page should emit noindex. Canonicalised duplicates are NOT
// noindexed: the team chose canonical-tag-only handling for them, and
// noindex + a cross-page canonical sends Google contradictory signals.
export function isNewsIndexable(article: IndexingFields): boolean {
  if (isCanonicalisedDuplicate(article)) return true;
  const published = new Date(article.published_at).getTime();
  if (isNaN(published) || published >= LEGACY_CUTOFF) return true;
  return PROTECTED_LEGACY_SLUGS.has(article.slug);
}
