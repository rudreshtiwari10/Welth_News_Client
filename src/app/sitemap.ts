import type { MetadataRoute } from 'next';
import { fetchBlogs, fetchMarketArticles } from '@/lib/api';

export const dynamic = 'force-dynamic';
export const revalidate = 3600; // Re-generate at most once per hour

const BASE_URL = 'https://welthwest.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // ── Static pages ──────────────────────────────────────────────────────────
  const staticPages: MetadataRoute.Sitemap = [
    // Homepage — highest priority
    { url: BASE_URL, lastModified: now, changeFrequency: 'daily', priority: 1.0 },

    // Core product pages — these are your money pages
    { url: `${BASE_URL}/stock`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/ai-screener`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/backtest`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/welth-ai-assistant`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },

    // Content hubs — major traffic drivers
    { url: `${BASE_URL}/news`, lastModified: now, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${BASE_URL}/blogs`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${BASE_URL}/news/live`, lastModified: now, changeFrequency: 'always', priority: 0.8 },

    // Product feature pages — SEO landing pages
    { url: `${BASE_URL}/product/market-regime`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/product/anomaly-detector`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/product/backtesting-engine`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },

    // Pricing & conversion
    { url: `${BASE_URL}/premium`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },

    // Trust & authority pages (E-E-A-T signals)
    { url: `${BASE_URL}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/case-studies`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/technical-overview`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/security`, lastModified: now, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/feedback`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },

    // Legal (required but low priority)
    { url: `${BASE_URL}/privacy-policy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/terms-and-conditions`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ];

  // ── Dynamic blog pages ────────────────────────────────────────────────────
  let blogPages: MetadataRoute.Sitemap = [];
  try {
    const data = await fetchBlogs(1, 1000);
    blogPages = (data.blogs || []).map((blog) => ({
      url: `${BASE_URL}/blogs/${blog.slug || blog._id}`,
      lastModified: new Date(blog.updated_at || blog.published_at || blog.publishedAt || blog.created_at || ''),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    }));
  } catch {
    // Sitemap still works with static pages if API is down
  }

  // ── Dynamic market article/news pages ─────────────────────────────────────
  let articlePages: MetadataRoute.Sitemap = [];
  try {
    const data = await fetchMarketArticles(1, 1000);
    articlePages = (data.articles || []).map((article) => ({
      url: `${BASE_URL}/news/${article.slug}`,
      lastModified: new Date(article.updated_at || article.published_at || ''),
      changeFrequency: 'daily' as const,
      priority: 0.8,
    }));
  } catch {
    // Sitemap still works without articles if API is down
  }

  return [...staticPages, ...blogPages, ...articlePages];
}
