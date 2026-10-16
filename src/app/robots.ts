import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';

// A crawler obeys ONLY the most specific group matching its user-agent —
// Googlebot does not also read the '*' group. Every rule that should apply
// to search engines must therefore be repeated in each named group, which
// is why the query-parameter blocks live in this shared list instead of
// only under '*' (where Googlebot was silently ignoring them and crawling
// 90+ deep /news?page= pagination variants).
const SEARCH_DISALLOW = [
  '/admin/',
  '/api/',
  '/profile/',
  '/blog-editor/',
  '/payment-success',
  '/pricing-launching-soon',
  // Query-parameter variants that cause duplicate/near-infinite URL spaces
  '/*?category=',
  '/*?page=',
  '/*?q=',
  '/*&page=',
  '/*&category=',
];

const AI_DISALLOW = ['/admin/', '/api/'];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: SEARCH_DISALLOW },
      { userAgent: 'Googlebot', allow: '/', disallow: SEARCH_DISALLOW },
      { userAgent: 'Bingbot', allow: '/', disallow: SEARCH_DISALLOW },
      // AI crawlers — let them index your content for AI search results
      { userAgent: 'GPTBot', allow: '/', disallow: AI_DISALLOW },
      { userAgent: 'OAI-SearchBot', allow: '/', disallow: AI_DISALLOW },
      { userAgent: 'ChatGPT-User', allow: '/', disallow: AI_DISALLOW },
      { userAgent: 'ClaudeBot', allow: '/', disallow: AI_DISALLOW },
      { userAgent: 'PerplexityBot', allow: '/', disallow: AI_DISALLOW },
      { userAgent: 'Google-Extended', allow: '/' },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
