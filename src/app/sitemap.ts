import type { MetadataRoute } from 'next';
import { unstable_cache } from 'next/cache';
import { fetchBlogs } from '@/lib/api';
import { SITE_URL as BASE_URL } from '@/lib/site';
import { isNewsIndexable, isCanonicalisedDuplicate } from '@/lib/newsIndexing';
import type { MarketArticle } from '@/lib/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://server.welthwest.com/api';

// Force this ROUTE to always execute per-request rather than being
// prerendered once at `next build` time. Without this, Next.js statically
// baked the sitemap at build time — and when the build-time fetch to the
// articles API failed/timed out, the pre-existing try/catch silently
// swallowed it, permanently caching a sitemap with only the 20 static
// pages and ZERO of the ~4,400 news/blog URLs (confirmed live in
// production). `unstable_cache` below still caches the expensive
// computation itself across real invocations — this only stops Next from
// snapshotting a single (possibly-failed) build-time run forever.
export const dynamic = 'force-dynamic';

// `export const revalidate` doesn't reliably cache this route on its own:
// the internal fetches below use `cache: 'no-store'` (needed for a fresh
// article list), which forces the route dynamic regardless of route-level
// revalidate. `unstable_cache` is backed by Vercel's persistent Data
// Cache, not tied to a single warm instance, so it holds across
// invocations even though the route itself runs on every request.
type SitemapEntry = { url: string; lastModified?: string; changeFrequency: NonNullable<MetadataRoute.Sitemap[number]['changeFrequency']>; priority: number };

const getCachedSitemapEntries = unstable_cache(
  async (): Promise<SitemapEntry[]> => generateSitemapEntries(),
  // v3: bumped again to force-invalidate a cache entry recorded while
  // the EC2 rebuild (Oct 2026, new AWS account) was briefly connected
  // to the wrong MongoDB database -- only 2 articles existed from that
  // connection's point of view, so the sitemap "succeeded" with 22
  // total URLs instead of ~5,400. The 1hr TTL alone wouldn't clear it
  // fast enough once the correct database was reconnected.
  // v4: noindexed news articles are now excluded (see lib/newsIndexing.ts).
  ['sitemap-xml-v4'],
  { revalidate: 3600 },
);

// Omit lastmod rather than invent one — a fabricated "now" is worse than none.
function safeDate(dateStr?: string | null): string | undefined {
  if (!dateStr) return undefined;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? undefined : d.toISOString();
}

/**
 * Fetch market articles with a generous timeout (30s) for sitemap generation.
 * The default fetchWithTimeout (8s) is too short for large result sets.
 */
type SitemapArticle = Pick<MarketArticle, 'slug' | 'published_at' | 'impact_score' | 'canonical_slug'> & { updated_at?: string };

async function fetchAllArticlesForSitemap(): Promise<SitemapArticle[]> {
  const PAGE_SIZE = 100;
  const allArticles: SitemapArticle[] = [];

  // First request to get total count
  const firstRes = await fetch(
    `${API_URL}/markets/articles?page=1&limit=${PAGE_SIZE}`,
    { signal: AbortSignal.timeout(30000), cache: 'no-store' },
  );
  if (!firstRes.ok) {
    throw new Error(`Articles API returned ${firstRes.status} — backend likely unreachable`);
  }
  const firstData = await firstRes.json();
  const articles = firstData.articles || [];
  allArticles.push(...articles);

  const totalPages = firstData.totalPages || 1;
  if (totalPages <= 1) return allArticles;

  // Fetch remaining pages in parallel (batched to avoid overwhelming the server)
  const remainingPages = Array.from({ length: totalPages - 1 }, (_, i) => i + 2);
  const BATCH_SIZE = 15;

  for (let i = 0; i < remainingPages.length; i += BATCH_SIZE) {
    const batch = remainingPages.slice(i, i + BATCH_SIZE);
    const results = await Promise.allSettled(
      batch.map(async (page) => {
        const res = await fetch(
          `${API_URL}/markets/articles?page=${page}&limit=${PAGE_SIZE}`,
          { signal: AbortSignal.timeout(30000), cache: 'no-store' },
        );
        if (!res.ok) return [];
        const data = await res.json();
        return data.articles || [];
      }),
    );
    for (const result of results) {
      if (result.status === 'fulfilled') {
        allArticles.push(...result.value);
      }
    }
  }

  // Per-page failures above are deliberately swallowed (one slow page
  // shouldn't kill the whole sitemap) -- but that silence is exactly how
  // a sitemap went from ~5,500 URLs to 289 without ever throwing: most of
  // ~55 paginated requests queued behind each other past this request's
  // 30s abort timeout on a backend that wasn't actually handling them
  // concurrently (fixed server-side, but this guard catches the failure
  // mode generally, not just that one cause). A handful of dropped pages
  // is tolerable; losing most of them is the same class of problem the
  // zero-articles check above already guards against.
  const expectedTotal = firstData.total ?? 0;
  if (expectedTotal > 0 && allArticles.length < expectedTotal * 0.9) {
    throw new Error(
      `Sitemap fetch incomplete: got ${allArticles.length} of ${expectedTotal} articles -- refusing to publish a sitemap missing most of its content`
    );
  }

  return allArticles;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return getCachedSitemapEntries();
}

async function generateSitemapEntries(): Promise<SitemapEntry[]> {
  // ── Static pages ──────────────────────────────────────────────────────────
  // No lastModified on static pages: stamping them with "now" on every
  // generation told Google every page changed hourly, which trains it to
  // ignore this sitemap's lastmod values altogether — including the real
  // ones on blogs and articles below.
  const staticPages: SitemapEntry[] = [
    { url: BASE_URL, changeFrequency: 'daily', priority: 1.0 },

    // Core product pages
    { url: `${BASE_URL}/stock`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/ai-screener`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/welth-lab`, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/welth-ai-assistant`, changeFrequency: 'weekly', priority: 0.9 },

    // Content hubs
    { url: `${BASE_URL}/news`, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${BASE_URL}/blogs`, changeFrequency: 'daily', priority: 0.9 },

    // Product feature pages
    { url: `${BASE_URL}/product/market-regime`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/product/anomaly-detector`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/product/backtesting-engine`, changeFrequency: 'monthly', priority: 0.8 },

    // Pricing
    { url: `${BASE_URL}/premium`, changeFrequency: 'monthly', priority: 0.8 },

    // Trust & authority (E-E-A-T)
    { url: `${BASE_URL}/about`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/contact`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/case-studies`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/technical-overview`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/security`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/feedback`, changeFrequency: 'monthly', priority: 0.5 },

    // Legal
    { url: `${BASE_URL}/privacy-policy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/terms-and-conditions`, changeFrequency: 'yearly', priority: 0.3 },
  ];

  // ── Dynamic blog pages ────────────────────────────────────────────────────
  // No try/catch here deliberately — see module comment. A backend outage
  // must fail this whole route (Google retries later, keeps serving its own
  // last-known-good copy of the sitemap) rather than succeed with a
  // sitemap missing everything, which is what actually caused the Aug 23
  // incident this file is named after fixing.
  const data = await fetchBlogs(1, 1000);
  const blogPages: SitemapEntry[] = (data.blogs || []).map((blog) => ({
    url: `${BASE_URL}/blogs/${blog.slug || blog._id}`,
    lastModified: safeDate(blog.updated_at || blog.published_at || blog.publishedAt || blog.created_at),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  // ── Dynamic market article/news pages ─────────────────────────────────────
  const articles = await fetchAllArticlesForSitemap();
  if (articles.length === 0) {
    // We have thousands of published articles — zero back means the
    // backend is unreachable or broken, not that there's genuinely no
    // content. Throw rather than silently publish a sitemap missing all
    // of it (see comment above and at the top of this file).
    throw new Error('fetchAllArticlesForSitemap returned 0 articles — refusing to generate an incomplete sitemap');
  }
  // Only articles allowed into the index, and never a canonicalised
  // duplicate — a sitemap should list canonical URLs only.
  const articlePages: SitemapEntry[] = articles
    .filter((a) => a.slug && !isCanonicalisedDuplicate(a) && isNewsIndexable(a))
    .map((article) => ({
      url: `${BASE_URL}/news/${article.slug}`,
      lastModified: safeDate(article.updated_at || article.published_at),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    }));

  return [...staticPages, ...blogPages, ...articlePages];
}
