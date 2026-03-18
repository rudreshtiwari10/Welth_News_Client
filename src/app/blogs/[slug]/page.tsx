import type { Metadata } from 'next';
import { fetchBlogBySlug } from '@/lib/api';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import BlogDetailAdmin from '@/components/BlogDetailAdmin';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const { blog } = await fetchBlogBySlug(slug);
    return {
      title: blog.meta_title || `${blog.title} | WelthWest Blog`,
      description: blog.meta_description || blog.summary || blog.title,
      keywords: blog.tags,
      openGraph: {
        title: blog.title,
        description: blog.summary || blog.title,
        type: 'article',
        publishedTime: blog.published_at || blog.publishedAt,
        authors: [blog.author],
        images: blog.image_url || blog.imageUrl ? [{ url: (blog.image_url || blog.imageUrl)! }] : [],
      },
    };
  } catch {
    return { title: 'Blog Not Found | WelthWest' };
  }
}

export default async function BlogDetailPage({ params }: Props) {
  const { slug } = await params;

  let blog;
  try {
    const res = await fetchBlogBySlug(slug);
    blog = res.blog;
  } catch {
    notFound();
  }

  if (!blog) notFound();

  const image = blog.image_url || blog.imageUrl;
  const date = blog.published_at || blog.publishedAt || blog.created_at || blog.createdAt;
  const views = blog.view_count ?? blog.viewCount ?? 0;
  const readTime = blog.read_time || Math.ceil((blog.content?.length || 0) / 1000);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: blog.title,
    description: blog.summary || blog.title,
    author: { '@type': 'Person', name: blog.author },
    publisher: {
      '@type': 'Organization',
      name: 'WelthWest',
      url: 'https://welthwest.com',
    },
    datePublished: date || undefined,
    dateModified: blog.updated_at || date || undefined,
    image: image || undefined,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://welthwest.com/blogs/${slug}`,
    },
    keywords: blog.tags?.join(', '),
  };

  return (
    <div className="min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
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
              <span>By {blog.author}</span>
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

        {blog.summary && (
          <p className="text-lg text-gray-500 dark:text-gray-400 mb-6 italic border-l-4 border-secondary-500 pl-4">
            {blog.summary}
          </p>
        )}

        <div
          className="prose prose-lg dark:prose-invert max-w-none
            prose-headings:text-gray-900 dark:prose-headings:text-white
            prose-p:text-gray-600 dark:prose-p:text-gray-300
            prose-a:text-primary-500 hover:prose-a:text-primary-400
            prose-strong:text-gray-900 dark:prose-strong:text-white
            prose-code:bg-gray-100 dark:prose-code:bg-dark-50 prose-code:px-1 prose-code:rounded
            prose-img:rounded-xl"
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />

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
    </div>
  );
}
