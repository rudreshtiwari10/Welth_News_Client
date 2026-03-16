import Link from 'next/link';
import { Blog } from '@/lib/types';

export default function BlogCard({ blog }: { blog: Blog }) {
  const image = blog.image_url || blog.imageUrl;
  const date = blog.published_at || blog.publishedAt || blog.created_at || blog.createdAt;
  const views = blog.view_count ?? blog.viewCount ?? 0;
  const readTime = blog.read_time || Math.ceil((blog.content?.length || 0) / 1000);

  return (
    <Link
      href={`/blogs/${blog.slug || blog._id}`}
      className="block bg-white dark:bg-dark-50 rounded-xl border border-gray-200 dark:border-gray-800 hover:border-primary-500/50 transition-all hover:shadow-lg group overflow-hidden"
    >
      {image && (
        <div className="h-48 overflow-hidden">
          <img
            src={image}
            alt={blog.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </div>
      )}
      <div className="p-5">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs px-2 py-0.5 rounded-full bg-secondary-500/10 text-secondary-500 font-medium">
            {blog.category}
          </span>
          {readTime > 0 && (
            <span className="text-xs text-gray-400">{readTime} min read</span>
          )}
        </div>
        <h3 className="text-base font-semibold text-gray-900 dark:text-white leading-snug line-clamp-2 group-hover:text-primary-400 transition-colors">
          {blog.title}
        </h3>
        {blog.summary && (
          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
            {blog.summary}
          </p>
        )}
        <div className="mt-4 flex items-center justify-between text-xs text-gray-400">
          <span>{blog.author}</span>
          <div className="flex items-center gap-3">
            <span>{views} views</span>
            {date && <span>{new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
          </div>
        </div>
      </div>
    </Link>
  );
}
