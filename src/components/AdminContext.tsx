'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Blog } from '@/lib/types';
// hello

interface AdminContextType {
  isAdmin: boolean;
  token: string | null;
  editBlog: (blog: Blog) => void;
  deleteBlog: (blogId: string, blogTitle: string) => void;
  editorOpen: boolean;
  setEditorOpen: (open: boolean) => void;
  editingBlog: Blog | null;
  setEditingBlog: (blog: Blog | null) => void;
  deleteTarget: { id: string; title: string } | null;
  setDeleteTarget: (target: { id: string; title: string } | null) => void;
}

const AdminContext = createContext<AdminContextType>({
  isAdmin: false,
  token: null,
  editBlog: () => {},
  deleteBlog: () => {},
  editorOpen: false,
  setEditorOpen: () => {},
  editingBlog: null,
  setEditingBlog: () => {},
  deleteTarget: null,
  setDeleteTarget: () => {},
});

export const useAdmin = () => useContext(AdminContext);

export default function AdminProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);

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

  const editBlog = (blog: Blog) => {
    setEditingBlog(blog);
    setEditorOpen(true);
    // Scroll to top where the editor is
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteBlog = (blogId: string, blogTitle: string) => {
    setDeleteTarget({ id: blogId, title: blogTitle });
  };

  return (
    <AdminContext.Provider
      value={{
        isAdmin, token,
        editBlog, deleteBlog,
        editorOpen, setEditorOpen,
        editingBlog, setEditingBlog,
        deleteTarget, setDeleteTarget,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}
