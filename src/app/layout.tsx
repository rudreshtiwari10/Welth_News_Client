import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ThemeProvider from '@/providers/ThemeProvider';
import AdminProvider from '@/components/AdminContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL('https://welthwest.com'),
  title: {
    default: 'WelthWest - Financial News & Insights | Indian Stock Market',
    template: '%s | WelthWest',
  },
  description:
    'Latest Indian stock market news, NSE/BSE updates, IPO analysis, economy news, and expert financial blogs from WelthWest.',
  keywords: [
    'Indian stock market news', 'NSE news', 'BSE news', 'share market news',
    'stock market India', 'financial blogs India', 'IPO updates', 'economy news India',
    'NIFTY news', 'SENSEX today', 'mutual funds India', 'trading strategies',
  ],
  openGraph: {
    title: 'WelthWest - Financial News & Insights',
    description: 'Latest Indian stock market news, expert analysis, and financial blogs.',
    siteName: 'WelthWest',
    type: 'website',
    locale: 'en_IN',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'WelthWest - Financial News & Insights',
    description: 'Latest Indian stock market news and expert financial blogs.',
  },
  alternates: {
    canonical: 'https://welthwest.com',
  },
  verification: {
    // Add your Google Search Console verification code here
    // google: 'your-verification-code',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-white dark:bg-dark-200 text-gray-900 dark:text-gray-100 min-h-screen flex flex-col`}>
        <ThemeProvider>
          <AdminProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </AdminProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
