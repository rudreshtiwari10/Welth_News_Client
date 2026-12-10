import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/site';
import { fetchBlogs } from '@/lib/api';
import BlogCard from '@/components/BlogCard';
import AdminBlogBar from '@/components/AdminBlogBar';
import EditBlogLoader from '@/components/EditBlogLoader';
import TabNav from '@/components/TabNav';
import Link from 'next/link';
import { Suspense } from 'react';

// Same fix as app/news/page.tsx -- see comment there.
export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Financial Blogs - Expert Insights & Analysis | WelthWest',
  description:
    'Read expert financial blogs on stock market strategies, investment tips, portfolio management, and Indian market analysis from WelthWest.',
  keywords: [
    'financial blogs India', 'stock market blog', 'investment tips',
    'share market analysis', 'trading strategies', 'portfolio management blog',
  ],
  alternates: { canonical: `${SITE_URL}/blogs` },
};

const CATEGORIES = [
  { id: '', label: 'All' },
  { id: 'market-analysis', label: 'Market Analysis' },
  { id: 'investing', label: 'Investing' },
  { id: 'trading', label: 'Trading' },
  { id: 'personal-finance', label: 'Personal Finance' },
  { id: 'economy', label: 'Economy' },
];

interface Props {
  searchParams: Promise<{ category?: string; page?: string }>;
}

export default async function BlogsPage({ searchParams }: Props) {
  const params = await searchParams;
  const category = params.category || '';
  const page = parseInt(params.page || '1', 10);

  let data;
  try {
    data = await fetchBlogs(page, 12, category || undefined);
  } catch {
    data = { success: false, blogs: [], total: 0, page: 1, limit: 12, totalPages: 0 };
  }

  const blogs = data.blogs || [];
  const totalPages = data.totalPages || 0;

  return (
    <div className="min-h-screen">
      {/* Admin bar - only visible to admins */}
      <AdminBlogBar />
      <Suspense><EditBlogLoader /></Suspense>

      {/* Hero */}
      <section className="relative bg-gradient-to-br from-secondary-900 via-dark-100 to-primary-900 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            Financial Blogs
          </h1>
          <p className="text-gray-300 max-w-2xl mb-6">
            Expert insights, market analysis, and investment strategies from our team.
          </p>
          <TabNav />
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              href={cat.id ? `/blogs?category=${cat.id}` : '/blogs'}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                category === cat.id
                  ? 'bg-secondary-500 text-white'
                  : 'bg-gray-100 dark:bg-dark-50 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-dark-100'
              }`}
            >
              {cat.label}
            </Link>
          ))}
        </div>

        {/* Blog grid */}
        {blogs.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              No blogs available yet. Check back soon!
            </p>
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-400 mb-4">
              {data.total} blog{data.total !== 1 ? 's' : ''} &middot; Page {page} of {totalPages}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {blogs.map((blog) => (
                <BlogCard key={blog._id || blog.slug} blog={blog} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-10 flex justify-center gap-2">
                {page > 1 && (
                  <Link
                    href={`/blogs?page=${page - 1}${category ? `&category=${category}` : ''}`}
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
                      href={`/blogs?page=${p}${category ? `&category=${category}` : ''}`}
                      className={`px-3.5 py-2 rounded-lg text-sm font-medium ${
                        p === page
                          ? 'bg-secondary-500 text-white'
                          : 'bg-gray-100 dark:bg-dark-50 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-100'
                      }`}
                    >
                      {p}
                    </Link>
                  );
                })}
                {page < totalPages && (
                  <Link
                    href={`/blogs?page=${page + 1}${category ? `&category=${category}` : ''}`}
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
