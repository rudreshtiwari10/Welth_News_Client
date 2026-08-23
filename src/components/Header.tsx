'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from '@/providers/ThemeProvider';
import { useEffect, useState } from 'react';
import { SunIcon, MoonIcon } from '@heroicons/react/24/outline';
import { SITE_URL } from '@/lib/site';

const MAIN_APP = process.env.NEXT_PUBLIC_MAIN_APP_URL || SITE_URL;

export default function Header() {
  const pathname = usePathname();
  const { isDark, toggle } = useTheme();
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);

  useEffect(() => {
    try {
      const token = localStorage.getItem('access_token');
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({ username: payload.username, role: payload.role });
      }
    } catch {}
  }, []);

  const navLinks = [
    { href: `${MAIN_APP}/`, label: 'Home' },
    { href: '/news', label: 'News', local: true },
    { href: '/blogs', label: 'Blogs', local: true },
    { href: `${MAIN_APP}/welth-ai-assistant`, label: 'AI Assistant' },
    { href: `${MAIN_APP}/ai-screener`, label: 'AI Screener' },
    { href: `${MAIN_APP}/backtest-beta`, label: 'Backtesting' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-dark-100/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <a href={MAIN_APP} className="flex items-center gap-2">
            <span className="text-xl font-bold bg-gradient-to-r from-primary-400 to-secondary-400 bg-clip-text text-transparent">
              WelthWest
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = link.local
                ? pathname === link.href || pathname.startsWith(link.href + '/')
                : false;
              const Component = link.local ? Link : 'a';
              return (
                <Component
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-primary-500/10 text-primary-500'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-dark-50'
                  }`}
                >
                  {link.label}
                </Component>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={toggle}
              className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-dark-50"
            >
              {isDark ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
            </button>
            {user ? (
              <a
                href={`${MAIN_APP}/profile`}
                className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-primary-500"
              >
                {user.username}
              </a>
            ) : (
              <a
                href={`${MAIN_APP}/login`}
                className="px-4 py-2 text-sm font-medium text-white bg-primary-500 rounded-lg hover:bg-primary-600"
              >
                Login
              </a>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
