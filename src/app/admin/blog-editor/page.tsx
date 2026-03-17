'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://server.welthwest.com/api';

const CATEGORIES = [
  'market-analysis', 'investing', 'trading',
  'personal-finance', 'economy', 'banking', 'ipos', 'general',
];

type PostingMode = 'default' | 'custom';

export default function BlogEditorPage() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [mode, setMode] = useState<PostingMode>('default');

  const [form, setForm] = useState({
    title: '',
    slug: '',
    content: '',
    summary: '',
    category: 'general',
    tags: '',
    image_url: '',
    meta_title: '',
    meta_description: '',
    status: 'draft' as 'draft' | 'published',
  });

  useEffect(() => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        setLoading(false);
        return;
      }

      // Decode JWT payload locally to avoid CORS issues
      // (same approach as Header.tsx — the token already contains role info)
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.role === 'admin' || payload.role === 'developer') {
        setIsAdmin(true);
      }
    } catch {
      // Invalid or expired token
    } finally {
      setLoading(false);
    }
  }, []);

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const handleTitleChange = (title: string) => {
    setForm((prev) => ({
      ...prev,
      title,
      slug: prev.slug || generateSlug(title),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    const token = localStorage.getItem('access_token');
    if (!token) {
      setMessage('Not authenticated. Please log in first.');
      setSaving(false);
      return;
    }

    try {
      const body: Record<string, unknown> = {
        title: form.title,
        slug: form.slug,
        content: form.content,
        status: form.status,
      };

      // In default mode, include all structured fields
      if (mode === 'default') {
        body.summary = form.summary;
        body.category = form.category;
        body.tags = form.tags.split(',').map((t) => t.trim()).filter(Boolean);
        body.image_url = form.image_url;
        body.meta_title = form.meta_title;
        body.meta_description = form.meta_description;
      } else {
        // Custom mode — send tags only if provided
        if (form.tags.trim()) {
          body.tags = form.tags.split(',').map((t) => t.trim()).filter(Boolean);
        }
        if (form.category !== 'general') {
          body.category = form.category;
        }
      }

      const res = await fetch(`${API_URL}/admin/blogs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (data.success) {
        setMessage('Blog published successfully!');
        setTimeout(() => router.push(`/blogs/${form.slug}`), 1500);
      } else {
        setMessage(data.error || data.message || 'Failed to save blog');
      }
    } catch {
      setMessage('Error saving blog. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Access Denied</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-4">Only admins can create blog posts.</p>
          <Link
            href="/blogs"
            className="text-primary-500 hover:text-primary-400 text-sm font-medium"
          >
            ← Back to Blogs
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <Link
              href="/blogs"
              className="text-sm text-gray-400 hover:text-primary-400 transition-colors mb-1 inline-block"
            >
              ← Back to Blogs
            </Link>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Create Blog Post
            </h1>
          </div>
        </div>

        {/* Mode Toggle */}
        <div className="mb-6 flex items-center gap-1 p-1 bg-gray-100 dark:bg-dark-50 rounded-xl w-fit">
          <button
            type="button"
            onClick={() => setMode('default')}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${mode === 'default'
                ? 'bg-white dark:bg-dark-100 text-primary-500 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
          >
            📝 Default
          </button>
          <button
            type="button"
            onClick={() => setMode('custom')}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${mode === 'custom'
                ? 'bg-white dark:bg-dark-100 text-primary-500 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
          >
            🎨 Custom
          </button>
        </div>

        {mode === 'default' && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">
            Structured post with title, summary, category, image, tags, and SEO fields.
          </p>
        )}
        {mode === 'custom' && (
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-4">
            Freeform HTML post — paste any HTML content you want. Only title and content are required.
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* ===== SHARED FIELDS (both modes) ===== */}

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-dark-50 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              placeholder="Blog title..."
            />
          </div>

          {/* Slug */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Slug
            </label>
            <input
              type="text"
              required
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-dark-50 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              placeholder="blog-url-slug (auto-generated from title)"
            />
          </div>

          {/* Status */}
          <div className={mode === 'default' ? 'grid grid-cols-2 gap-4' : ''}>
            {mode === 'default' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-dark-50 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as 'draft' | 'published' })}
                className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-dark-50 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          {/* ===== DEFAULT MODE FIELDS ===== */}
          {mode === 'default' && (
            <>
              {/* Summary */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Summary
                </label>
                <textarea
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-dark-50 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none resize-none"
                  placeholder="Brief summary for cards and SEO..."
                />
              </div>

              {/* Content (HTML) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Content (HTML) *
                </label>
                <textarea
                  required
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  rows={16}
                  className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-dark-50 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm font-mono focus:ring-2 focus:ring-primary-500 outline-none resize-y"
                  placeholder="<h2>Introduction</h2><p>Your blog content...</p>"
                />
              </div>

              {/* Image URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Cover Image URL
                </label>
                <input
                  type="url"
                  value={form.image_url}
                  onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-dark-50 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                  placeholder="https://..."
                />
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-dark-50 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                  placeholder="stocks, nifty, analysis"
                />
              </div>

              {/* SEO fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Meta Title (SEO)
                  </label>
                  <input
                    type="text"
                    value={form.meta_title}
                    onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-dark-50 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                    placeholder="Custom SEO title..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Meta Description (SEO)
                  </label>
                  <input
                    type="text"
                    value={form.meta_description}
                    onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-dark-50 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                    placeholder="Custom SEO description..."
                  />
                </div>
              </div>
            </>
          )}

          {/* ===== CUSTOM MODE FIELDS ===== */}
          {mode === 'custom' && (
            <>
              {/* Freeform Content */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Blog Content (HTML — paste anything) *
                </label>
                <textarea
                  required
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  rows={24}
                  className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-dark-50 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm font-mono focus:ring-2 focus:ring-primary-500 outline-none resize-y"
                  placeholder={`Paste any HTML here. Examples:\n\n<h1>My Custom Blog</h1>\n<img src="https://..." alt="photo" />\n<p>Write anything you want...</p>\n<blockquote>A great quote</blockquote>\n<ul><li>Point 1</li><li>Point 2</li></ul>`}
                />
              </div>

              {/* Optional tags for custom mode */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Tags (optional, comma-separated)
                </label>
                <input
                  type="text"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-lg bg-white dark:bg-dark-50 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                  placeholder="stocks, nifty, analysis"
                />
              </div>
            </>
          )}

          {/* Message */}
          {message && (
            <p className={`text-sm font-medium px-4 py-3 rounded-lg ${message.includes('success')
                ? 'bg-green-500/10 text-green-500 border border-green-500/20'
                : 'bg-red-500/10 text-red-500 border border-red-500/20'
              }`}>
              {message}
            </p>
          )}

          {/* Submit */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-lg bg-primary-500 text-white text-sm font-medium hover:bg-primary-600 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Publishing...' : form.status === 'draft' ? 'Save Draft' : 'Publish Blog'}
            </button>
            <Link
              href="/blogs"
              className="px-6 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 text-sm font-medium hover:bg-gray-50 dark:hover:bg-dark-50 transition-colors"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
