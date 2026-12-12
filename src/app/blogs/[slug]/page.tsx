import type { Metadata } from 'next';
import { fetchBlogBySlug, fetchBlogs, BlogNotFoundError } from '@/lib/api';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BlogDetailAdmin from '@/components/BlogDetailAdmin';
import BlogCard from '@/components/BlogCard';
import BlogContent from '@/components/BlogContent';
import FaqSection from '@/components/FaqSection';
import { resolveBlogSummary } from '@/lib/summary';
import { SITE_URL } from '@/lib/site';
import { toIsoDate, authorLd, authorName } from '@/lib/seoFormat';

// Same fix as news/[slug]/page.tsx -- see the comment there.
export const revalidate = 3600;

export async function generateStaticParams() {
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://server.welthwest.com/api';
  const PAGE_SIZE = 100;
  const slugs: { slug: string }[] = [];

  try {
    const firstRes = await fetch(`${API_URL}/blogs?page=1&limit=${PAGE_SIZE}`, {
      signal: AbortSignal.timeout(30000),
    });
    if (!firstRes.ok) return [];
    const firstData = await firstRes.json();
    slugs.push(...(firstData.blogs || []).map((b: { slug?: string; _id: string }) => ({ slug: b.slug || b._id })));

    const totalPages = firstData.totalPages || 1;
    const remainingPages = Array.from({ length: totalPages - 1 }, (_, i) => i + 2);
    const BATCH_SIZE = 15;
    for (let i = 0; i < remainingPages.length; i += BATCH_SIZE) {
      const batch = remainingPages.slice(i, i + BATCH_SIZE);
      const results = await Promise.allSettled(
        batch.map(async (page) => {
          const res = await fetch(`${API_URL}/blogs?page=${page}&limit=${PAGE_SIZE}`, {
            signal: AbortSignal.timeout(30000),
          });
          if (!res.ok) return [];
          const data = await res.json();
          return (data.blogs || []).map((b: { slug?: string; _id: string }) => ({ slug: b.slug || b._id }));
        }),
      );
      for (const result of results) {
        if (result.status === 'fulfilled') slugs.push(...result.value);
      }
    }
  } catch {
    return [];
  }

  return slugs.filter((s) => s.slug);
}

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { blog } = await fetchBlogBySlug(slug);
    const title = blog.meta_title || `${blog.title} | WelthWest Blog`;
    const description =
      blog.meta_description ||
      resolveBlogSummary(blog.summary, blog.content, 200) ||
      blog.title;
    const image = blog.image_url || blog.imageUrl;
    return {
      title,
      description,
      keywords: blog.tags,
      alternates: {
        canonical: `${SITE_URL}/blogs/${slug}`,
      },
      openGraph: {
        title: blog.title,
        description,
        type: 'article',
        publishedTime: toIsoDate(blog.published_at || blog.publishedAt || blog.created_at),
        modifiedTime: toIsoDate(blog.updated_at),
        authors: [authorName(blog.author)],
        section: blog.category,
        tags: blog.tags,
        url: `${SITE_URL}/blogs/${slug}`,
        images: image ? [{ url: image, width: 1200, height: 630 }] : [],
      },
      twitter: {
        card: 'summary_large_image',
        title: blog.title,
        description,
        images: image ? [image] : [],
      },
    };
  } catch (err) {
    if (err instanceof BlogNotFoundError) {
      return { title: 'Blog Not Found | WelthWest' };
    }
    if (process.env.NEXT_PHASE === 'phase-production-build') {
      return { title: 'Blog Not Found | WelthWest' };
    }
    throw err;
  }
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;

  let blog;
  try {
    const res = await fetchBlogBySlug(slug);
    blog = res.blog;
  } catch (err) {
    if (err instanceof BlogNotFoundError) notFound();
    // See news/[slug]/page.tsx for why: one flaky response during
    // `next build` must not crash the whole deploy.
    if (process.env.NEXT_PHASE === 'phase-production-build') notFound();
    throw err;
  }

  if (!blog) notFound();

  const image = blog.image_url || blog.imageUrl;
  const date = blog.published_at || blog.publishedAt || blog.created_at || blog.createdAt;
  const views = blog.view_count ?? blog.viewCount ?? 0;
  const readTime = blog.read_time || Math.ceil((blog.content?.length || 0) / 1000);
  const cleanSummary = resolveBlogSummary(blog.summary, blog.content, 320);

  // Fetch suggested blogs (same category, exclude current)
  let suggestedBlogs: typeof blog[] = [];
  try {
    const related = await fetchBlogs(1, 6, blog.category);
    suggestedBlogs = (related.blogs || [])
      .filter((b) => b.slug !== blog.slug && b._id !== blog._id)
      .slice(0, 3);
  } catch {
    // Silently fail — suggestions are optional
  }

  // If not enough from same category, fill with recent blogs
  if (suggestedBlogs.length < 3) {
    try {
      const recent = await fetchBlogs(1, 6);
      const extras = (recent.blogs || [])
        .filter((b) => b.slug !== blog.slug && b._id !== blog._id && !suggestedBlogs.some((s) => s._id === b._id))
        .slice(0, 3 - suggestedBlogs.length);
      suggestedBlogs = [...suggestedBlogs, ...extras];
    } catch {
      // Silently fail
    }
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blog.title,
    description: cleanSummary || blog.title,
    author: authorLd(blog.author),
    publisher: {
      '@type': 'Organization',
      name: 'WelthWest',
      url: SITE_URL,
      logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo.png` },
    },
    datePublished: toIsoDate(date),
    dateModified: toIsoDate(blog.updated_at || date),
    image: image || undefined,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/blogs/${slug}`,
    },
    keywords: blog.tags?.join(', '),
    articleSection: blog.category,
    inLanguage: 'en-IN',
    isAccessibleForFree: true,
  };

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Blogs', item: `${SITE_URL}/blogs` },
      { '@type': 'ListItem', position: 3, name: blog.title },
    ],
  };

  // FAQ structured data for SEO
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is WelthWest?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'WelthWest is a financial technology platform providing AI-powered stock screening, backtesting tools, market news aggregation, and expert financial blogs for Indian stock market investors.',
        },
      },
      {
        '@type': 'Question',
        name: 'How often are blogs updated on WelthWest?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Our team of financial experts and analysts regularly publish blogs covering market analysis, trading strategies, investment tips, and economy updates relevant to Indian markets.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I use WelthWest tools for free?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'WelthWest offers both free and premium features. Basic news, blogs, and market data are freely accessible. Advanced tools like AI Screener, backtesting, and the AI assistant are available with a premium subscription.',
        },
      },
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
      <section className="relative bg-gradient-to-br from-secondary-900 via-dark-100 to-primary-900 py-10 sm:py-14">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/blogs"
            className="inline-flex items-center text-sm text-gray-300 hover:text-white mb-4 transition-colors"
          >
            <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Blogs
          </Link>
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs px-2.5 py-1 rounded-full bg-secondary-500/20 text-secondary-400 font-medium">
              {blog.category}
            </span>
            {readTime > 0 && (
              <span className="text-xs text-gray-400">{readTime} min read</span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight">
            {blog.title}
          </h1>
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span>By {authorName(blog.author)}</span>
              {date && (
                <span>
                  {new Date(date).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </span>
              )}
              <span>{views} views</span>
            </div>
            <BlogDetailAdmin blog={blog} />
          </div>
        </div>
      </section>

      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {image && (
          <div className="rounded-xl overflow-hidden mb-8">
            <img
              src={image}
              alt={blog.title}
              className="w-full h-64 sm:h-80 object-cover"
            />
          </div>
        )}

        {cleanSummary && (
          <p className="mb-10 pl-5 border-l-[3px] border-secondary-500 dark:border-secondary-400 text-lg md:text-xl text-gray-600 dark:text-gray-300 leading-relaxed">
            {cleanSummary}
          </p>
        )}

        <BlogContent html={blog.content} />

        {blog.tags && blog.tags.length > 0 && (
          <div className="mt-10 pt-6 border-t border-gray-200 dark:border-gray-800">
            <div className="flex flex-wrap gap-2">
              {blog.tags.map((tag) => (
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
      </article>

      {/* Suggested Blogs */}
      {suggestedBlogs.length > 0 && (
        <section className="border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-dark-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">
              You May Also Like
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
              More insights from our experts
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {suggestedBlogs.map((b) => (
                <BlogCard key={b._id || b.slug} blog={b} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Section */}
      <FaqSection />

      {/* FAQ structured data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
    </div>
  );
}
