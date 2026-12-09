'use client';

import Link from 'next/link';

export default function ArticleError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
        Couldn't load this article
      </h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6 max-w-md">
        Something went wrong fetching this page. This is usually temporary — try again in a moment.
      </p>
      <div className="flex gap-3">
        <button
          onClick={() => reset()}
          className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700"
        >
          Try again
        </button>
        <Link
          href="/news"
          className="px-4 py-2 border border-gray-300 dark:border-gray-700 text-sm font-medium rounded-lg"
        >
          Back to News
        </Link>
      </div>
    </div>
  );
}
