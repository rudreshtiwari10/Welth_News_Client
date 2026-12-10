import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';
import { fetchNews, searchNews } from '@/lib/api';
import NewsCard from '@/components/NewsCard';
import NewsSearch from '@/components/NewsSearch';
import TabNav from '@/components/TabNav';
import Link from 'next/link';

// Short on purpose -- this page is explicitly a "live" feed of aggregated
// third-party headlines, so it shouldn't go as stale as the other list
// pages. Still caches repeat hits within a burst instead of re-rendering
// every single request.
export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Live Financial News Feed - Indian Stock Market, NSE, BSE | WelthWest',
  description:
    'Stay updated with the latest Indian stock market news, NSE & BSE updates, IPO analysis, banking news, and global market coverage.',
  keywords: [
    'Indian stock market news today', 'NSE news', 'BSE news', 'share market news India',
    'IPO news India', 'economy news', 'banking finance news', 'NIFTY SENSEX news',
  ],
  alternates: { canonical: `${SITE_URL}/news/live` },
  // Aggregated third-party headlines — no original content for Google to
  // rank, so keep it out of the index but let its links be followed.
  robots: { index: false, follow: true },
};

const CATEGORIES = [
  { id: 'all', label: 'All News' },
  { id: 'indian_markets', label: 'Indian Markets' },
  { id: 'global_markets', label: 'Global Markets' },
  { id: 'trending', label: 'Trending' },
  { id: 'nse', label: 'NSE' },
  { id: 'economy', label: 'Economy' },
  { id: 'banking', label: 'Banking & Finance' },
  { id: 'geopolitics', label: 'Geopolitics' },
  { id: 'tech', label: 'Tech' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'ipos', label: 'IPOs' },
];

interface Props {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function LiveNewsPage({ searchParams }: Props) {
  const params = await searchParams;
  const category = params.category || 'all';
  const query = params.q;

  let data;
  try {
    data = query
      ? await searchNews(query, category, 50)
      : await fetchNews(category, 'indian', 50);
  } catch {
    data = { success: false, data: [], count: 0, category, region: 'indian', timestamp: '', disclaimer: '' };
  }

  const articles = data.data || [];

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-900 via-dark-100 to-secondary-900 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Live News Feed
          </h1>
          <p className="text-gray-300 mb-6 max-w-2xl">
            Real-time market updates from India&apos;s financial markets and global sources.
          </p>
          <div className="mb-6">
            <TabNav />
          </div>
          <NewsSearch currentQuery={query} basePath="/news/live" />
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={`/news/live?category=${cat.id}`}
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
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              {query ? `No results for "${query}"` : 'No news available right now. Check back shortly.'}
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-400 mb-4">{articles.length} articles</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {articles.map((item, i) => (
                <article key={`${item.title}-${i}`}>
                  <NewsCard item={item} />
                </article>
              ))}
            </div>
          </>
        )}

        {data.disclaimer && (
          <p className="mt-10 text-xs text-gray-400 text-center">{data.disclaimer}</p>
        )}
      </div>
    </div>
  );
}
