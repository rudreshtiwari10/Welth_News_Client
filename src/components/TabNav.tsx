'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/blogs', label: 'Blogs' },
  { href: '/news', label: 'News & Analysis' },
  { href: '/news/live', label: 'Live Feed' },
];

export default function TabNav() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/news') return pathname === '/news' || (pathname.startsWith('/news/') && !pathname.startsWith('/news/live'));
    if (href === '/news/live') return pathname === '/news/live';
    if (href === '/blogs') return pathname === '/blogs' || pathname.startsWith('/blogs/');
    return false;
  };

  return (
    <div className="flex gap-1 bg-gray-100 dark:bg-dark-50 rounded-xl p-1 w-fit">
      {TABS.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            isActive(tab.href)
              ? 'bg-white dark:bg-dark-200 text-gray-900 dark:text-white shadow-sm'
              : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
