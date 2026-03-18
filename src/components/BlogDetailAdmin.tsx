'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Blog } from '@/lib/types';
import { useAdmin } from './AdminContext';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://server.welthwest.com/api';

export default function BlogDetailAdmin({ blog }: { blog: Blog }) {
  const router = useRouter();
  const { isAdmin, token } = useAdmin();
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (!isAdmin) return null;

  const handleEdit = () => {
    // Navigate to blogs page with edit query param — the AdminBlogBar will pick it up
    // But actually, we need to use the context. Since we're on a different page,
    // redirect to /blogs and trigger edit there. Store blog data in sessionStorage.
    sessionStorage.setItem('editBlog', JSON.stringify(blog));
    router.push('/blogs?action=edit');
  };

  const handleDelete = async () => {
    if (!token) return;
    setDeleting(true);
    try {
      const res = await fetch(`${API_URL}/admin/blogs/${blog._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        router.push('/blogs');
        router.refresh();
      } else {
        alert(data.error || 'Failed to delete blog');
      }
    } catch {
      alert('Error deleting blog.');
    } finally {
      setDeleting(false);
      setShowConfirm(false);
    }
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <button
          onClick={handleEdit}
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

      {/* Delete Confirmation */}
      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-dark-100 border border-gray-700 rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Delete Blog</h3>
            <p className="text-sm text-gray-400 mb-1">Are you sure you want to delete:</p>
            <p className="text-sm text-white font-medium mb-4 truncate">&ldquo;{blog.title}&rdquo;</p>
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
    </>
  );
}
