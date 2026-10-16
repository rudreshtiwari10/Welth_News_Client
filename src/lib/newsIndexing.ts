import type { MarketArticle } from '@/lib/types';
import keepList from '@/lib/newsKeepList.json';

// Which /news/[slug] articles are allowed into Google's index.
//
// GSC data (Apr–Oct 2026) showed ~5,400 auto-generated articles earning 92%
// of the site's impressions at a 0.35% CTR, then Google demoted them
// ("Crawled - currently not indexed") and the low-quality signal dragged
// down /blogs and core pages with it. So by default an article is
// noindex,follow: it stays live and its links still pass signal, but it no
// longer counts against the site. An article is indexable only if:
//   1. it's in newsKeepList.json — slugs that earned >= 2 clicks or >= 500
//      impressions in GSC (regenerate from fresh GSC data, don't hand-edit), or
//   2. it's recent and not flagged Low impact, so new coverage still gets
//      a chance to prove itself before ageing out.
const RECENT_DAYS = 14;
const KEEP = new Set<string>(keepList as string[]);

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
  if (KEEP.has(article.slug)) return true;
  if (article.impact_score === 'Low') return false;
  const published = new Date(article.published_at).getTime();
  if (isNaN(published)) return false;
  return Date.now() - published <= RECENT_DAYS * 24 * 60 * 60 * 1000;
}
