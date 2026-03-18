'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://server.welthwest.com/api';

const CATEGORIES = [
  'market-analysis', 'investing', 'trading',
  'personal-finance', 'economy', 'banking', 'ipos', 'general',
];

type PostingMode = 'default' | 'custom';

export default function AdminBlogBar() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [mode, setMode] = useState<PostingMode>('default');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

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
    status: 'published' as 'draft' | 'published',
  });

  useEffect(() => {
    try {
      const t = localStorage.getItem('access_token');
      if (!t) return;

      const payload = JSON.parse(atob(t.split('.')[1]));
      if (payload.role === 'admin' || payload.role === 'developer') {
        setIsAdmin(true);
        setToken(t);
      }
    } catch {
      // Invalid or expired token
    }
  }, []);

  const generateSlug = (title: string) =>
    title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const handleTitleChange = (title: string) => {
    setForm((prev) => ({
      ...prev,
      title,
      slug: prev.slug || generateSlug(title),
    }));
  };

  const resetForm = () => {
    setForm({
      title: '', slug: '', content: '', summary: '',
      category: 'general', tags: '', image_url: '',
      meta_title: '', meta_description: '', status: 'published',
    });
    setMessage('');
    setMode('default');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setMessage('Not authenticated. Please log in first.');
      return;
    }
    setSaving(true);
    setMessage('');

    try {
      const body: Record<string, unknown> = {
        title: form.title,
        slug: form.slug || generateSlug(form.title),
        content: form.content,
        status: form.status,
      };

      if (mode === 'default') {
        body.summary = form.summary;
        body.category = form.category;
        body.tags = form.tags.split(',').map((t) => t.trim()).filter(Boolean);
        body.image_url = form.image_url;
        body.meta_title = form.meta_title;
        body.meta_description = form.meta_description;
      } else {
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
        setMessage('Blog published successfully! Redirecting...');
        const slug = data.blog?.slug || form.slug || generateSlug(form.title);
        setTimeout(() => {
          setEditorOpen(false);
          resetForm();
          router.push(`/blogs/${slug}`);
        }, 1500);
      } else {
        setMessage(data.error || data.message || 'Failed to save blog');
      }
    } catch {
      setMessage('Error saving blog. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!isAdmin) return null;

  const inputClass =
    'w-full px-4 py-2.5 rounded-lg bg-white dark:bg-dark-50 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-primary-500 outline-none';
  const labelClass = 'block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1';

  return (
    <div className="border-b border-secondary-700">
      {/* Admin bar */}
      <div className="bg-secondary-900/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <span className="text-sm text-secondary-200 font-medium">
            Admin Panel
          </span>
          <button
            onClick={() => { setEditorOpen(!editorOpen); if (!editorOpen) setMessage(''); }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-500 text-white text-sm font-medium hover:bg-primary-600 transition-colors"
          >
            {editorOpen ? (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Close Editor
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                </svg>
                Create New Blog
              </>
            )}
          </button>
        </div>
      </div>

      {/* Expandable Blog Editor */}
      {editorOpen && (
        <div className="bg-dark-100 border-t border-gray-800">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h2 className="text-xl font-bold text-white mb-4">Create Blog Post</h2>

            {/* Mode Toggle */}
            <div className="mb-6 flex items-center gap-1 p-1 bg-dark-200 rounded-xl w-fit">
              <button
                type="button"
                onClick={() => setMode('default')}
                className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                  mode === 'default'
                    ? 'bg-dark-50 text-primary-400 shadow-sm'
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                Default
              </button>
              <button
                type="button"
                onClick={() => setMode('custom')}
                className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                  mode === 'custom'
                    ? 'bg-dark-50 text-primary-400 shadow-sm'
                    : 'text-gray-400 hover:text-gray-300'
                }`}
              >
                Custom HTML
              </button>
            </div>

            <p className="text-xs text-gray-500 mb-5">
              {mode === 'default'
                ? 'Structured post with title, summary, category, image, tags, and SEO fields.'
                : 'Freeform HTML post — paste any HTML content. Only title and content required.'}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Title */}
              <div>
                <label className={labelClass}>Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className={inputClass}
                  placeholder="Blog title..."
                />
              </div>

              {/* Slug */}
              <div>
                <label className={labelClass}>Slug</label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className={inputClass}
                  placeholder="blog-url-slug (auto-generated from title)"
                />
              </div>

              {/* Category + Status */}
              <div className={mode === 'default' ? 'grid grid-cols-2 gap-4' : ''}>
                {mode === 'default' && (
                  <div>
                    <label className={labelClass}>Category</label>
                    <select
                      value={form.category}
                      onChange={(e) => setForm({ ...form, category: e.target.value })}
                      className={inputClass}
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
                  <label className={labelClass}>Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as 'draft' | 'published' })}
                    className={inputClass}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>
              </div>

              {/* DEFAULT MODE FIELDS */}
              {mode === 'default' && (
                <>
                  <div>
                    <label className={labelClass}>Summary</label>
                    <textarea
                      value={form.summary}
                      onChange={(e) => setForm({ ...form, summary: e.target.value })}
                      rows={2}
                      className={`${inputClass} resize-none`}
                      placeholder="Brief summary for cards and SEO..."
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Content (HTML) *</label>
                    <textarea
                      required
                      value={form.content}
                      onChange={(e) => setForm({ ...form, content: e.target.value })}
                      rows={14}
                      className={`${inputClass} font-mono resize-y`}
                      placeholder={'<h2>Introduction</h2>\n<p>Your blog content here...</p>'}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Cover Image URL</label>
                    <input
                      type="url"
                      value={form.image_url}
                      onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                      className={inputClass}
                      placeholder="https://..."
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Tags (comma-separated)</label>
                    <input
                      type="text"
                      value={form.tags}
                      onChange={(e) => setForm({ ...form, tags: e.target.value })}
                      className={inputClass}
                      placeholder="stocks, nifty, analysis"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Meta Title (SEO)</label>
                      <input
                        type="text"
                        value={form.meta_title}
                        onChange={(e) => setForm({ ...form, meta_title: e.target.value })}
                        className={inputClass}
                        placeholder="Custom SEO title..."
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Meta Description (SEO)</label>
                      <input
                        type="text"
                        value={form.meta_description}
                        onChange={(e) => setForm({ ...form, meta_description: e.target.value })}
                        className={inputClass}
                        placeholder="Custom SEO description..."
                      />
                    </div>
                  </div>
                </>
              )}

              {/* CUSTOM MODE FIELDS */}
              {mode === 'custom' && (
                <>
                  <div>
                    <label className={labelClass}>Blog Content (HTML — paste anything) *</label>
                    <textarea
                      required
                      value={form.content}
                      onChange={(e) => setForm({ ...form, content: e.target.value })}
                      rows={20}
                      className={`${inputClass} font-mono resize-y`}
                      placeholder={'Paste any HTML here. Examples:\n\n<h1>My Custom Blog</h1>\n<img src="https://..." alt="photo" />\n<p>Write anything you want...</p>\n<blockquote>A great quote</blockquote>\n<ul><li>Point 1</li><li>Point 2</li></ul>'}
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Tags (optional, comma-separated)</label>
                    <input
                      type="text"
                      value={form.tags}
                      onChange={(e) => setForm({ ...form, tags: e.target.value })}
                      className={inputClass}
                      placeholder="stocks, nifty, analysis"
                    />
                  </div>
                </>
              )}

              {/* Message */}
              {message && (
                <p className={`text-sm font-medium px-4 py-3 rounded-lg ${
                  message.includes('success')
                    ? 'bg-green-500/10 text-green-400 border border-green-500/20'
                    : 'bg-red-500/10 text-red-400 border border-red-500/20'
                }`}>
                  {message}
                </p>
              )}

              {/* Actions */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-lg bg-primary-500 text-white text-sm font-medium hover:bg-primary-600 disabled:opacity-50 transition-colors"
                >
                  {saving ? 'Publishing...' : form.status === 'draft' ? 'Save Draft' : 'Publish Blog'}
                </button>
                <button
                  type="button"
                  onClick={() => { setEditorOpen(false); resetForm(); }}
                  className="px-6 py-2.5 rounded-lg border border-gray-700 text-gray-400 text-sm font-medium hover:bg-dark-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
