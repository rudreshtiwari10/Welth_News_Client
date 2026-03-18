'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAdmin } from './AdminContext';
import { Blog } from '@/lib/types';

export default function EditBlogLoader() {
  const searchParams = useSearchParams();
  const { editBlog } = useAdmin();

  useEffect(() => {
    if (searchParams.get('action') === 'edit') {
      try {
        const stored = sessionStorage.getItem('editBlog');
        if (stored) {
          const blog: Blog = JSON.parse(stored);
          sessionStorage.removeItem('editBlog');
          editBlog(blog);
        }
      } catch {
        // Ignore parse errors
      }
    }
  }, [searchParams, editBlog]);

  return null;
}
