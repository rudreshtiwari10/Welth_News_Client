import type { Metadata } from 'next';
import { fetchMarketArticleBySlug, ArticleNotFoundError } from '@/lib/api';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArticleCard from '@/components/ArticleCard';
import ArticleDetailAdmin from '@/components/ArticleDetailAdmin';
import FaqSection from '@/components/FaqSection';
import ProductCTA from '@/components/ProductCTA';
import { SITE_URL } from '@/lib/site';
import { isNewsIndexable } from '@/lib/newsIndexing';
import { toIsoDate } from '@/lib/seoFormat';

// `revalidate` alone wasn't enough -- with ~1,600 articles each visited by
// several different crawlers (Googlebot, GPTBot, ClaudeBot, PerplexityBot,
// etc., all allowed through Cloudflare) spread across a whole day, most
// hits are the FIRST visit to a given slug in that cache window, which a
// time-based cache can't help at all. generateStaticParams below
// pre-renders every known article at build time instead, so crawler/visitor
// hits serve a static file with zero function invocation -- confirmed via
// Vercel's per-route Active CPU breakdown that this route was dominating
// usage even after the revalidate change (CPU went up, not down).
export const revalidate = 3600;

export async function generateStaticParams() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://server.welthwest.com/api';
  const PAGE_SIZE = 100;
  const slugs: { slug: string }[] = [];

  try {
    const firstRes = await fetch(`${API_URL}/markets/articles?page=1&limit=${PAGE_SIZE}`, {
      signal: AbortSignal.timeout(30000),
    });
    if (!firstRes.ok) {
      console.error(`[generateStaticParams/news] first page returned ${firstRes.status}`);
      return [];
    }
    const firstData = await firstRes.json();
    slugs.push(...(firstData.articles || []).map((a: { slug: string }) => ({ slug: a.slug })));

    const totalPages = firstData.totalPages || 1;
    const remainingPages = Array.from({ length: totalPages - 1 }, (_, i) => i + 2);
    // Kept small on purpose -- the backend appears to choke on higher
    // concurrency during build (confirmed: batches of 15 caused timeouts
    // that emptied this whole list). A slower, gentler crawl here that
    // actually succeeds beats a fast one that returns nothing.
    const BATCH_SIZE = 4;
    for (let i = 0; i < remainingPages.length; i += BATCH_SIZE) {
      const batch = remainingPages.slice(i, i + BATCH_SIZE);
      const results = await Promise.allSettled(
        batch.map(async (page) => {
          const res = await fetch(`${API_URL}/markets/articles?page=${page}&limit=${PAGE_SIZE}`, {
            signal: AbortSignal.timeout(30000),
          });
          if (!res.ok) return [];
          const data = await res.json();
          return (data.articles || []).map((a: { slug: string }) => ({ slug: a.slug }));
        }),
      );
      for (const result of results) {
        if (result.status === 'fulfilled') {
          slugs.push(...result.value);
        } else {
          console.error('[generateStaticParams/news] page batch failed:', result.reason);
        }
      }
    }
  } catch (err) {
    // A failure here just means this build falls back to fully on-demand
    // rendering (dynamicParams defaults to true) -- not ideal, but never a
    // build-breaking error over a backend hiccup during build.
    console.error('[generateStaticParams/news] failed entirely:', err);
    return [];
  }

  console.log(`[generateStaticParams/news] resolved ${slugs.length} slugs`);

  return slugs.filter((s) => s.slug);
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { article } = await fetchMarketArticleBySlug(slug);
    const title = article.meta_title || `${article.title} | WelthWest Research`;
    const description = article.meta_description || article.summary || article.title;
    // A near-duplicate of another article (same underlying story, covered
    // separately before de-dup existed) points its canonical at that
    // article instead of itself — consolidates the ranking signal onto
    // one URL without redirecting/removing this one. Set by the
    // backfill_dedup_canonicals.py script, not the live pipeline.
    const canonicalSlug = article.canonical_slug || slug;
    return {
      title,
      description,
      keywords: article.tags,
      // See lib/newsIndexing.ts — thin/aged articles stay live but are
      // kept out of the index so they stop suppressing the rest of the site.
      robots: isNewsIndexable(article) ? undefined : { index: false, follow: true },
      alternates: {
        canonical: `${SITE_URL}/news/${canonicalSlug}`,
      },
      openGraph: {
        title: article.title,
        description,
        type: 'article',
        publishedTime: toIsoDate(article.published_at),
        modifiedTime: toIsoDate(article.updated_at || article.published_at),
        authors: ['WelthWest Research Desk'],
        section: article.sector,
        tags: article.tags,
        url: `${SITE_URL}/news/${slug}`,
        images: article.image_url ? [{ url: article.image_url, width: 1200, height: 630 }] : [],
      },
      twitter: {
        card: 'summary_large_image',
        title: article.title,
        description,
        images: article.image_url ? [article.image_url] : [],
      },
    };
  } catch (err) {
    if (err instanceof ArticleNotFoundError) {
      return { title: 'Article Not Found | WelthWest' };
    }
    // Same build-safety guard as the page body below.
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      return { title: 'Article Not Found | WelthWest' };
    }
    // A transient failure isn't "not found" -- don't emit metadata that
    // tells Google this URL is permanently gone.
    throw err;
  }
}

const SENTIMENT_COLORS = {
  Bullish: 'bg-green-500/10 text-green-500 border-green-500/20',
  Bearish: 'bg-red-500/10 text-red-500 border-red-500/20',
  Neutral: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
};

const IMPACT_COLORS = {
  High: 'bg-red-500/10 text-red-400',
  Medium: 'bg-yellow-500/10 text-yellow-400',
  Low: 'bg-gray-500/10 text-gray-400',
};

const CATEGORY_LABELS: Record<string, string> = {
  'market-pulse': 'Market Pulse',
  'deep-analysis': 'Deep Analysis',
  'stock-signals': 'Stock Signals',
  'global-impact': 'Global Impact',
};

export default async function ArticleDetailPage({ params }: Props) {
  const { slug } = await params;

  let article, related;
  try {
    const res = await fetchMarketArticleBySlug(slug);
    article = res.article;
    related = res.related || [];
  } catch (err) {
    if (err instanceof ArticleNotFoundError) notFound();
    // During `next build`'s static generation pass, one flaky backend
    // response must not be able to crash the entire deploy -- skip this
    // page from the static output (it falls back to on-demand rendering
    // at runtime, same as any slug generateStaticParams didn't return).
    // Confirmed live: a single timeout mid-build aborted the whole build
    // with no other pages generated.
    if (process.env.NEXT_PHASE === 'phase-production-build') notFound();
    // Real runtime request, transient failure (timeout, 5xx, network) --
    // rethrow so the nearest error boundary renders a 500 instead of a
    // false "not found". A real article must never get permanently
    // treated as gone because the backend blipped once.
    throw err;
  }

  if (!article) notFound();

  const date = article.published_at || article.created_at;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    description: article.summary || article.title,
    author: {
      '@type': 'Organization',
      name: 'WelthWest Research Desk',
      url: SITE_URL,
    },
    publisher: {
      '@type': 'Organization',
      name: 'WelthWest',
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: `${SITE_URL}/logo.png`,
      },
    },
    datePublished: toIsoDate(article.published_at),
    dateModified: toIsoDate(article.updated_at || article.published_at),
    image: article.image_url || undefined,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/news/${slug}`,
    },
    keywords: article.tags?.join(', '),
    articleSection: article.sector,
    about: {
      '@type': 'Thing',
      name: article.sector,
    },
    inLanguage: 'en-IN',
    isAccessibleForFree: true,
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'News & Analysis', item: `${SITE_URL}/news` },
      { '@type': 'ListItem', position: 3, name: article.title },
    ],
  };

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-900 via-dark-100 to-secondary-900 py-10 sm:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/news"
            className="inline-flex items-center text-sm text-gray-300 hover:text-white mb-4 transition-colors"
          >
            <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to News & Analysis
          </Link>

          {/* Badges row */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="text-xs px-2.5 py-1 rounded-full bg-secondary-500/20 text-secondary-400 font-medium">
              {CATEGORY_LABELS[article.category] || article.category}
            </span>
            <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${SENTIMENT_COLORS[article.sentiment] || SENTIMENT_COLORS.Neutral}`}>
              {article.sentiment}
            </span>
            <span className={`text-xs px-2 py-1 rounded-full font-medium ${IMPACT_COLORS[article.impact_score] || ''}`}>
              {article.impact_score} Impact
            </span>
            <span className="text-xs text-gray-400">
              {article.time_horizon}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight">
            {article.title}
          </h1>

          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span>WelthWest Research Desk</span>
              {date && (
                <span>
                  {new Date(date).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              )}
              <span>{article.view_count} views</span>
            </div>
            <ArticleDetailAdmin article={article} />
          </div>
        </div>
      </section>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Key Takeaway */}
        {article.key_takeaway && (
          <div className="rounded-xl bg-primary-500/5 border border-primary-500/20 p-4 mb-8">
            <p className="text-xs uppercase tracking-wider text-primary-400 font-semibold mb-1">Key Takeaway</p>
            <p className="text-sm text-gray-300 leading-relaxed">{article.key_takeaway}</p>
          </div>
        )}

        {/* Image */}
        {article.image_url && (
          <div className="rounded-xl overflow-hidden mb-8">
            <img
              src={article.image_url}
              alt={article.title}
              className="w-full h-64 sm:h-80 object-cover"
            />
          </div>
        )}

        {/* Summary */}
        {article.summary && (
          <p className="text-lg text-gray-500 dark:text-gray-400 mb-6 italic border-l-4 border-primary-500 pl-4">
            {article.summary}
          </p>
        )}

        {/* Affected Stocks */}
        {article.affected_stocks && article.affected_stocks.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            <span className="text-xs text-gray-500 self-center">Stocks:</span>
            {article.affected_stocks.map((stock) => (
              <span
                key={stock}
                className="text-xs px-2.5 py-1 rounded-full bg-primary-500/10 text-primary-400 font-medium"
              >
                {stock}
              </span>
            ))}
          </div>
        )}

        <ProductCTA stocks={article.affected_stocks} variant="compact" />

        {/* Article Content */}
        <div
          className="prose prose-lg dark:prose-invert max-w-none
            prose-headings:text-gray-900 dark:prose-headings:text-white
            prose-p:text-gray-600 dark:prose-p:text-gray-300
            prose-a:text-primary-500 hover:prose-a:text-primary-400
            prose-strong:text-gray-900 dark:prose-strong:text-white
            prose-code:bg-gray-100 dark:prose-code:bg-dark-50 prose-code:px-1 prose-code:rounded
            prose-img:rounded-xl"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />

        <ProductCTA stocks={article.affected_stocks} variant="full" />

        {/* Tags */}
        {article.tags && article.tags.length > 0 && (
          <div className="mt-10 pt-6 border-t border-gray-200 dark:border-gray-800">
            <div className="flex flex-wrap gap-2">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-3 py-1 rounded-full bg-gray-100 dark:bg-dark-50 text-gray-500 dark:text-gray-400"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <div className="mt-8 p-4 rounded-lg bg-gray-50 dark:bg-dark-100 border border-gray-200 dark:border-gray-800">
          <p className="text-xs text-gray-400 leading-relaxed">
            <strong>Disclaimer:</strong> This content is generated by WelthWest Research Desk based on publicly available reports and is for informational purposes only. It does not constitute financial advice, investment recommendations, or an offer to buy or sell securities. Always consult a qualified financial advisor before making investment decisions.
          </p>
        </div>
      </article>

      {/* Related Articles */}
      {related && related.length > 0 && (
        <section className="border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-dark-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Related Analysis
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
              More insights from WelthWest Research Desk
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {related.map((r) => (
                <ArticleCard key={r._id || r.slug} article={r} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      <FaqSection />
    </div>
  );
}
