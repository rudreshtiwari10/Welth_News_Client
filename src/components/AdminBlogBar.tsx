'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function AdminBlogBar() {
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return;

      // Decode JWT payload locally (same approach as Header.tsx)
      // This avoids CORS issues when the news app is on a different origin
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.role === 'admin' || payload.role === 'developer') {
        setIsAdmin(true);
      }
    } catch {
      // Invalid or expired token
    }
  }, []);

  if (!isAdmin) return null;

  return (
    <div className="bg-secondary-900/80 border-b border-secondary-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
        <span className="text-sm text-secondary-200 font-medium">
          Admin Panel
        </span>
        <Link
          href="/admin/blog-editor"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-500 text-white text-sm font-medium hover:bg-primary-600 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
          </svg>
          Create New Blog
        </Link>
      </div>
    </div>
  );
}
