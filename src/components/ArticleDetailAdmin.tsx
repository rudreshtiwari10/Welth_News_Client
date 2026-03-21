'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MarketArticle } from '@/lib/types';
import { useAdmin } from './AdminContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://server.welthwest.com/api';

export default function ArticleDetailAdmin({ article }: { article: MarketArticle }) {
  const router = useRouter();
  const { isAdmin, token } = useAdmin();
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Editable fields
  const [title, setTitle] = useState(article.title);
  const [content, setContent] = useState(article.content);
  const [summary, setSummary] = useState(article.summary);
  const [keyTakeaway, setKeyTakeaway] = useState(article.key_takeaway);
  const [tags, setTags] = useState(article.tags?.join(', ') || '');

  if (!isAdmin) return null;

  const handleDelete = async () => {
    if (!token) return;
    setDeleting(true);
    try {
      const res = await fetch(`${API_URL}/markets/articles/${article.slug}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        router.push('/news');
        router.refresh();
      } else {
        alert(data.error || 'Failed to delete article');
      }
    } catch {
      alert('Error deleting article.');
    } finally {
      setDeleting(false);
      setShowConfirm(false);
    }
  };

  const handleSave = async () => {
    if (!token) return;
    setSaving(true);
    try {
      const res = await fetch(`${API_URL}/markets/articles/${article.slug}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          content,
          summary,
          key_takeaway: keyTakeaway,
          tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setEditing(false);
        router.refresh();
      } else {
        alert(data.error || 'Failed to update article');
      }
    } catch {
      alert('Error updating article.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {/* Admin buttons */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => setEditing(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-primary-500/10 text-primary-400 text-sm font-medium hover:bg-primary-500/20 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
          </svg>
          Edit
        </button>
        <button
          onClick={() => setShowConfirm(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-500/10 text-red-400 text-sm font-medium hover:bg-red-500/20 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          Delete
        </button>
      </div>

      {/* Delete Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-dark-100 border border-gray-700 rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Delete Article</h3>
            <p className="text-sm text-gray-400 mb-1">Are you sure you want to delete:</p>
            <p className="text-sm text-white font-medium mb-4 truncate">&ldquo;{article.title}&rdquo;</p>
            <p className="text-xs text-red-400 mb-6">This action cannot be undone.</p>
            <div className="flex items-center gap-3 justify-end">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={deleting}
                className="px-4 py-2 rounded-lg border border-gray-700 text-gray-400 text-sm font-medium hover:bg-dark-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm overflow-y-auto py-8">
          <div className="bg-dark-100 border border-gray-700 rounded-2xl p-6 max-w-3xl w-full mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-white mb-4">Edit Article</h3>

            <div className="space-y-4">
              {/* Title */}
              <div>
                <label className="block text-xs text-gray-400 mb-1 font-medium">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-dark-200 border border-gray-700 text-white text-sm focus:border-primary-500 focus:outline-none"
                />
              </div>

              {/* Key Takeaway */}
              <div>
                <label className="block text-xs text-gray-400 mb-1 font-medium">Key Takeaway</label>
                <textarea
                  value={keyTakeaway}
                  onChange={(e) => setKeyTakeaway(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 rounded-lg bg-dark-200 border border-gray-700 text-white text-sm focus:border-primary-500 focus:outline-none resize-y"
                />
              </div>

              {/* Summary */}
              <div>
                <label className="block text-xs text-gray-400 mb-1 font-medium">Summary</label>
                <textarea
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg bg-dark-200 border border-gray-700 text-white text-sm focus:border-primary-500 focus:outline-none resize-y"
                />
              </div>

              {/* Content (HTML) */}
              <div>
                <label className="block text-xs text-gray-400 mb-1 font-medium">Content (HTML)</label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={12}
                  className="w-full px-3 py-2 rounded-lg bg-dark-200 border border-gray-700 text-white text-sm font-mono focus:border-primary-500 focus:outline-none resize-y"
                />
              </div>

              {/* Tags */}
              <div>
                <label className="block text-xs text-gray-400 mb-1 font-medium">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-dark-200 border border-gray-700 text-white text-sm focus:border-primary-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 justify-end mt-6">
              <button
                onClick={() => setEditing(false)}
                disabled={saving}
                className="px-4 py-2 rounded-lg border border-gray-700 text-gray-400 text-sm font-medium hover:bg-dark-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-primary-600 text-white text-sm font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
