'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

export default function NewsSearch({ currentQuery, basePath = '/news/live' }: { currentQuery?: string; basePath?: string }) {
  const [query, setQuery] = useState(currentQuery || '');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`${basePath}?q=${encodeURIComponent(query.trim())}`);
    } else {
      router.push(basePath);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative max-w-md w-full">
      <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search news..."
        className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-gray-100 dark:bg-dark-50 border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
      />
    </form>
  );
}
