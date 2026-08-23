import type { MetadataRoute } from 'next';
import { fetchBlogs } from '@/lib/api';
import { SITE_URL as BASE_URL } from '@/lib/site';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://server.welthwest.com/api';

// `export const revalidate` doesn't reliably cache this route: the internal
// fetches below use `cache: 'no-store'` (needed for a fresh article list),
// which forces the whole route dynamic on Vercel regardless of the
// route-level revalidate setting — verified live (every hit still took
// 100s+, back to back). Memoize explicitly instead: one warm serverless
// instance regenerates at most once per hour and every other request during
// that window returns the cached result immediately.
const CACHE_TTL_MS = 60 * 60 * 1000;
let cache: { data: MetadataRoute.Sitemap; generatedAt: number } | null = null;

function safeDate(dateStr?: string | null): Date {
  if (!dateStr) return new Date();
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? new Date() : d;
}

/**
 * Fetch market articles with a generous timeout (30s) for sitemap generation.
 * The default fetchWithTimeout (8s) is too short for large result sets.
 */
async function fetchAllArticlesForSitemap(): Promise<
  { slug: string; updated_at?: string; published_at?: string }[]
> {
  const PAGE_SIZE = 100;
  const allArticles: { slug: string; updated_at?: string; published_at?: string }[] = [];

  // First request to get total count
  const firstRes = await fetch(
    `${API_URL}/markets/articles?page=1&limit=${PAGE_SIZE}`,
    { signal: AbortSignal.timeout(30000), cache: 'no-store' },
  );
  if (!firstRes.ok) return [];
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

  return allArticles;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (cache && Date.now() - cache.generatedAt < CACHE_TTL_MS) {
    return cache.data;
  }

  const data = await generateSitemap();
  cache = { data, generatedAt: Date.now() };
  return data;
}

async function generateSitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // ── Static pages ──────────────────────────────────────────────────────────
  const staticPages: MetadataRoute.Sitemap = [
    { url: BASE_URL, lastModified: now, changeFrequency: 'daily', priority: 1.0 },

    // Core product pages
    { url: `${BASE_URL}/stock`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/ai-screener`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/backtest`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/welth-ai-assistant`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },

    // Content hubs
    { url: `${BASE_URL}/news`, lastModified: now, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${BASE_URL}/blogs`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/news/live`, lastModified: now, changeFrequency: 'always', priority: 0.8 },

    // Product feature pages
    { url: `${BASE_URL}/product/market-regime`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/product/anomaly-detector`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/product/backtesting-engine`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },

    // Pricing
    { url: `${BASE_URL}/premium`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },

    // Trust & authority (E-E-A-T)
    { url: `${BASE_URL}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/case-studies`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/technical-overview`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/security`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/feedback`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },

    // Legal
    { url: `${BASE_URL}/privacy-policy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/terms-and-conditions`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  // ── Dynamic blog pages ────────────────────────────────────────────────────
  let blogPages: MetadataRoute.Sitemap = [];
  try {
    const data = await fetchBlogs(1, 1000);
    blogPages = (data.blogs || []).map((blog) => ({
      url: `${BASE_URL}/blogs/${blog.slug || blog._id}`,
      lastModified: safeDate(blog.updated_at || blog.published_at || blog.publishedAt || blog.created_at),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));
  } catch {
    // Sitemap still works with static pages if API is down
  }

  // ── Dynamic market article/news pages ─────────────────────────────────────
  let articlePages: MetadataRoute.Sitemap = [];
  try {
    const articles = await fetchAllArticlesForSitemap();
    articlePages = articles
      .filter((a) => a.slug)
      .map((article) => ({
        url: `${BASE_URL}/news/${article.slug}`,
        lastModified: safeDate(article.updated_at || article.published_at),
        changeFrequency: 'daily' as const,
        priority: 0.8,
      }));
  } catch {
    // Sitemap still works without articles if API is down
  }

  return [...staticPages, ...blogPages, ...articlePages];
}
