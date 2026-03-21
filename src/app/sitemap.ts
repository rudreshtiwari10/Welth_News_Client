import type { MetadataRoute } from 'next';
import { fetchBlogs, fetchMarketArticles } from '@/lib/api';

// Generate sitemap on each request, not at build time
export const dynamic = 'force-dynamic';

const BASE_URL = 'https://welthwest.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // ── All static pages across the entire website ────────────────────────────
  const staticPages: MetadataRoute.Sitemap = [
    // Homepage
    { url: BASE_URL, lastModified: new Date(), changeFrequency: 'weekly', priority: 1.0 },

    // Core Product Pages (highest priority — main features)
    { url: `${BASE_URL}/ai-screener`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/backtest`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/stock`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/welth-ai-assistant`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.9 },

    // News & Content (high priority — traffic drivers)
    { url: `${BASE_URL}/news`, lastModified: new Date(), changeFrequency: 'hourly', priority: 0.9 },
    { url: `${BASE_URL}/blogs`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
    { url: `${BASE_URL}/news/live`, lastModified: new Date(), changeFrequency: 'hourly', priority: 0.7 },

    // Product Feature Pages
    { url: `${BASE_URL}/product/market-regime`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/product/anomaly-detector`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/product/backtesting-engine`, changeFrequency: 'monthly', priority: 0.8 },

    // Pricing
    { url: `${BASE_URL}/premium`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/pricing`, changeFrequency: 'monthly', priority: 0.7 },

    // Company & About
    { url: `${BASE_URL}/about`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/contact`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/case-studies`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/technical-overview`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/how-it-works`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/security`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/trust`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${BASE_URL}/feedback`, changeFrequency: 'monthly', priority: 0.5 },

    // Auth
    { url: `${BASE_URL}/login`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/register`, changeFrequency: 'monthly', priority: 0.5 },

    // Legal
    { url: `${BASE_URL}/privacy-policy`, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${BASE_URL}/terms-and-conditions`, changeFrequency: 'yearly', priority: 0.4 },
  ];

  // ── Dynamic blog pages ────────────────────────────────────────────────────
  let blogPages: MetadataRoute.Sitemap = [];
  try {
    const data = await fetchBlogs(1, 500);
    blogPages = (data.blogs || []).map((blog) => ({
      url: `${BASE_URL}/blogs/${blog.slug || blog._id}`,
      lastModified: new Date(blog.updated_at || blog.published_at || blog.publishedAt || blog.created_at || ''),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }));
  } catch {
    // Sitemap will still work with static pages
  }

  // ── Dynamic market article pages ──────────────────────────────────────────
  let articlePages: MetadataRoute.Sitemap = [];
  try {
    const data = await fetchMarketArticles(1, 500);
    articlePages = (data.articles || []).map((article) => ({
      url: `${BASE_URL}/news/${article.slug}`,
      lastModified: new Date(article.updated_at || article.published_at || ''),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }));
  } catch {
    // Sitemap will still work without articles
  }

  return [...staticPages, ...blogPages, ...articlePages];
}
