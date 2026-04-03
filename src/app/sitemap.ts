import type { MetadataRoute } from 'next';
import { fetchBlogs, fetchMarketArticles } from '@/lib/api';

export const dynamic = 'force-dynamic';

const BASE_URL = 'https://welthwest.com';

function safeDate(dateStr?: string | null): Date {
  if (!dateStr) return new Date();
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? new Date() : d;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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
    const data = await fetchMarketArticles(1, 1000);
    articlePages = (data.articles || []).map((article) => ({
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
