'use client';

import Link from 'next/link';
import { Blog } from '@/lib/types';
import { resolveBlogSummary } from '@/lib/summary';
import { useAdmin } from './AdminContext';

export default function BlogCard({ blog }: { blog: Blog }) {
  const { isAdmin, editBlog, deleteBlog } = useAdmin();
  const image = blog.image_url || blog.imageUrl;
  const date = blog.published_at || blog.publishedAt || blog.created_at || blog.createdAt;
  const views = blog.view_count ?? blog.viewCount ?? 0;
  const readTime = blog.read_time || Math.ceil((blog.content?.length || 0) / 1000);
  const summary = resolveBlogSummary(blog.summary, blog.content, 160);

  return (
    <div className="relative bg-white dark:bg-dark-50 rounded-xl border border-gray-200 dark:border-gray-800 hover:border-primary-500/50 transition-all hover:shadow-lg group overflow-hidden">
      <Link href={`/blogs/${blog.slug || blog._id}`} className="block">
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
          {summary && (
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
              {summary}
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

      {/* Admin actions overlay */}
      {isAdmin && (
        <div className="absolute top-2 right-2 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); editBlog(blog); }}
            className="p-1.5 rounded-lg bg-dark-200/90 backdrop-blur text-primary-400 hover:text-primary-300 hover:bg-dark-100 transition-colors"
            title="Edit blog"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
            </svg>
          </button>
          <button
            onClick={(e) => { e.preventDefault(); e.stopPropagation(); deleteBlog(blog._id, blog.title); }}
            className="p-1.5 rounded-lg bg-dark-200/90 backdrop-blur text-red-400 hover:text-red-300 hover:bg-dark-100 transition-colors"
            title="Delete blog"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
