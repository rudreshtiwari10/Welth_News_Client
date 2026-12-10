import type { Metadata } from 'next';
import { fetchMarketArticles } from '@/lib/api';
import { SITE_URL } from '@/lib/site';
import ArticleCard from '@/components/ArticleCard';
import TabNav from '@/components/TabNav';
import Link from 'next/link';

// Caches the rendered hub page itself, not just the underlying fetch --
// same CPU-usage fix as news/[slug]/page.tsx. Shorter than the article
// pages since new articles land here regularly and should show up
// reasonably fast.
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'News & Analysis - AI-Powered Market Intelligence | WelthWest',
  description:
    'AI-powered financial market analysis, stock insights, and investment intelligence. Original research on Indian stocks, sectors, and global market impact.',
  keywords: [
    'stock market analysis India', 'financial market intelligence', 'AI stock analysis',
    'Indian stock market insights', 'market research India', 'NSE BSE analysis',
    'investment analysis', 'sector analysis India',
  ],
  // ?page= / ?category= variants all consolidate onto the hub itself.
  alternates: { canonical: `${SITE_URL}/news` },
};

const CATEGORIES = [
  { id: '', label: 'All' },
  { id: 'market-pulse', label: 'Market Pulse' },
  { id: 'deep-analysis', label: 'Deep Analysis' },
  { id: 'stock-signals', label: 'Stock Signals' },
  { id: 'global-impact', label: 'Global Impact' },
];

interface Props {
  searchParams: Promise<{ category?: string; page?: string }>;
}

export default async function NewsAnalysisPage({ searchParams }: Props) {
  const params = await searchParams;
  const category = params.category || '';
  const page = parseInt(params.page || '1', 10);

  let data;
  try {
    data = await fetchMarketArticles(page, 12, category || undefined);
  } catch {
    data = { success: false, articles: [], total: 0, page: 1, limit: 12, totalPages: 0 };
  }

  const articles = data.articles || [];
  const totalPages = data.totalPages || 0;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'WelthWest News & Analysis',
    description: 'AI-powered financial market intelligence and analysis',
    url: `${SITE_URL}/news`,
    publisher: {
      '@type': 'Organization',
      name: 'WelthWest',
      url: SITE_URL,
    },
  };

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-900 via-dark-100 to-secondary-900 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            News & Analysis
          </h1>
          <p className="text-gray-300 max-w-2xl mb-6">
            AI-powered market intelligence from WelthWest Research Desk. Original analysis, not just news.
          </p>
          <TabNav />
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category filters */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={cat.id ? `/news?category=${cat.id}` : '/news'}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                category === cat.id
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 dark:bg-dark-50 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-dark-100'
              }`}
            >
              {cat.label}
            </Link>
          ))}
        </div>

        {/* Articles grid */}
        {articles.length === 0 ? (
          <div className="text-center py-20">
            <div className="mb-4">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
              </svg>
            </div>
            <p className="text-gray-500 dark:text-gray-400 text-lg mb-2">
              No analysis articles yet
            </p>
            <p className="text-gray-400 dark:text-gray-500 text-sm">
              Our AI research desk is preparing fresh market insights. Check back soon!
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-400 mb-4">
              {data.total} article{data.total !== 1 ? 's' : ''} &middot; Page {page} of {totalPages}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {articles.map((article) => (
                <ArticleCard key={article._id || article.slug} article={article} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex justify-center gap-2">
                {page > 1 && (
                  <Link
                    href={`/news?page=${page - 1}${category ? `&category=${category}` : ''}`}
                    className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-dark-50 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-100"
                  >
                    Previous
                  </Link>
                )}
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  const p = page <= 3 ? i + 1 : page - 2 + i;
                  if (p < 1 || p > totalPages) return null;
                  return (
                    <Link
                      key={p}
                      href={`/news?page=${p}${category ? `&category=${category}` : ''}`}
                      className={`px-3.5 py-2 rounded-lg text-sm font-medium ${
                        p === page
                          ? 'bg-primary-500 text-white'
                          : 'bg-gray-100 dark:bg-dark-50 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-100'
                      }`}
                    >
                      {p}
                    </Link>
                  );
                })}
                {page < totalPages && (
                  <Link
                    href={`/news?page=${page + 1}${category ? `&category=${category}` : ''}`}
                    className="px-4 py-2 rounded-lg bg-gray-100 dark:bg-dark-50 text-sm text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-100"
                  >
                    Next
                  </Link>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
