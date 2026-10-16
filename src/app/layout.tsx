import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ThemeProvider from '@/providers/ThemeProvider';
import AdminProvider from '@/components/AdminContext';
import { SITE_URL } from '@/lib/site';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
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
  // No site-wide canonical here: Next.js merges this into every page that
  // doesn't set its own, which made /news, /blogs and /news/live all
  // declare the HOMEPAGE as their canonical — Google then treated the
  // article hubs as homepage duplicates and stopped indexing them.
  verification: {
    // Add your Google Search Console verification code here
    // google: 'your-verification-code',
  },
};

const organizationLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'WelthWest',
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  description: 'AI-powered market intelligence platform for Indian equity traders. Features WelthAI Assistant, Welth Market Regime (AI Screener), Backtesting Engine, market news & analysis, and expert financial blogs.',
  foundingDate: '2024',
  sameAs: [
    'https://x.com/WelthWest',
    'https://www.linkedin.com/company/108673007',
    'https://www.youtube.com/@WelthWest',
    'https://www.instagram.com/welthwest',
  ],
};

const websiteLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'WelthWest',
  url: SITE_URL,
  description: 'AI-powered financial news intelligence and market analysis for Indian investors',
  publisher: {
    '@type': 'Organization',
    name: 'WelthWest',
  },
};

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        {GA_ID && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${GA_ID}', { page_path: window.location.pathname });
                `,
              }}
            />
          </>
        )}
      </head>
      <body className={`${inter.className} bg-white dark:bg-dark-200 text-gray-900 dark:text-gray-100 min-h-screen flex flex-col`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
        />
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
