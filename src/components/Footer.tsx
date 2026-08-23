import { SITE_URL } from '@/lib/site';

const MAIN_APP = process.env.NEXT_PUBLIC_MAIN_APP_URL || SITE_URL;

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-dark-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            &copy; {new Date().getFullYear()} WelthWest. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-gray-500 dark:text-gray-400">
            <a href={`${MAIN_APP}/contact`} className="hover:text-primary-500">Contact</a>
            <a href={`${MAIN_APP}/privacy`} className="hover:text-primary-500">Privacy</a>
            <a href={`${MAIN_APP}/terms`} className="hover:text-primary-500">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
