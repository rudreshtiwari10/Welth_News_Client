import type { MetadataRoute } from 'next';
import { fetchBlogs } from '@/lib/api';

// Generate sitemap on each request, not at build time
export const dynamic = 'force-dynamic';

const BASE_URL = 'https://welthwest.com';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = [
    { url: `${BASE_URL}/news`, lastModified: new Date(), changeFrequency: 'hourly', priority: 0.9 },
    { url: `${BASE_URL}/blogs`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.8 },
  ];

  // Fetch all blog slugs for dynamic sitemap entries
  let blogPages: MetadataRoute.Sitemap = [];
  try {
    const data = await fetchBlogs(1, 100);
    blogPages = (data.blogs || []).map((blog) => ({
      url: `${BASE_URL}/blogs/${blog.slug || blog._id}`,
      lastModified: new Date(blog.updated_at || blog.published_at || blog.publishedAt || blog.created_at || ''),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    }));
  } catch {
    // Sitemap will still work with static pages
  }

  return [...staticPages, ...blogPages];
}
