import { NewsResponse, BlogsResponse, BlogResponse, MarketArticlesResponse, MarketArticleResponse } from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://server.welthwest.com/api';

function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 8000): Promise<Response> {
  return fetch(url, { ...options, signal: AbortSignal.timeout(timeoutMs) });
}

export async function fetchNews(
  category: string = 'all',
  region: string = 'indian',
  limit: number = 50
): Promise<NewsResponse> {
  const params = new URLSearchParams({ category, region, limit: String(limit) });
  const res = await fetchWithTimeout(`${API_URL}/news?${params}`, {
    next: { revalidate: 300 },
  });
  if (!res.ok) throw new Error('Failed to fetch news');
  return res.json();
}

export async function searchNews(
  query: string,
  category: string = 'all',
  limit: number = 20
): Promise<NewsResponse> {
  const params = new URLSearchParams({ q: query, category, limit: String(limit) });
  const res = await fetchWithTimeout(`${API_URL}/news/search?${params}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to search news');
  return res.json();
}

export async function fetchBlogs(
  page: number = 1,
  limit: number = 12,
  category?: string
): Promise<BlogsResponse> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (category) params.append('category', category);
  const res = await fetchWithTimeout(`${API_URL}/blogs?${params}`, {
    next: { revalidate: 120 },
  });
  if (!res.ok) throw new Error('Failed to fetch blogs');
  return res.json();
}

export async function fetchBlogBySlug(slug: string): Promise<BlogResponse> {
  const res = await fetchWithTimeout(`${API_URL}/blogs/slug/${slug}`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error('Blog not found');
  return res.json();
}

export async function fetchBlogCategories(): Promise<{ success: boolean; categories: string[] }> {
  const res = await fetchWithTimeout(`${API_URL}/blogs/categories`, {
    next: { revalidate: 600 },
  });
  if (!res.ok) return { success: false, categories: [] };
  return res.json();
}

// ── Market Articles API ─────────────────────────────────────

export async function fetchMarketArticles(
  page: number = 1,
  limit: number = 12,
  category?: string,
  sector?: string,
  sentiment?: string,
): Promise<MarketArticlesResponse> {
  const params = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (category) params.append('category', category);
  if (sector) params.append('sector', sector);
  if (sentiment) params.append('sentiment', sentiment);
  const res = await fetchWithTimeout(`${API_URL}/markets/articles?${params}`, {
    next: { revalidate: 120 },
  });
  if (!res.ok) throw new Error('Failed to fetch market articles');
  return res.json();
}

export async function fetchMarketArticleBySlug(slug: string): Promise<MarketArticleResponse> {
  const res = await fetchWithTimeout(`${API_URL}/markets/articles/${slug}`, {
    next: { revalidate: 60 },
  });
  if (!res.ok) throw new Error('Article not found');
  return res.json();
}

export async function fetchMarketCategories(): Promise<{
  success: boolean;
  categories: { id: string; label: string; count: number }[];
}> {
  const res = await fetchWithTimeout(`${API_URL}/markets/categories`, {
    next: { revalidate: 300 },
  });
  if (!res.ok) return { success: false, categories: [] };
  return res.json();
}
