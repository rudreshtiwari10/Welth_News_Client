'use client';

import { useState } from 'react';

const FAQS = [
  {
    q: 'What is WelthWest?',
    a: 'WelthWest is a financial technology platform built for Indian stock market investors. It offers AI-powered stock screening, strategy backtesting, real-time market news aggregation, and expert-written financial blogs — all in one place.',
  },
  {
    q: 'Who writes the blogs on WelthWest?',
    a: 'Our blogs are written by a team of financial analysts and market experts who specialize in Indian equities, trading strategies, portfolio management, and macroeconomic analysis.',
  },
  {
    q: 'How often are new blogs published?',
    a: 'We publish new content regularly covering market analysis, trading strategies, investment tips, IPO reviews, and economy updates. Check back frequently or follow us for the latest posts.',
  },
  {
    q: 'Can I use WelthWest tools for free?',
    a: 'Yes! News, blogs, and basic market data are freely accessible. Advanced features like the AI Screener, backtesting engine, and AI trading assistant are available with a premium subscription.',
  },
  {
    q: 'What markets does WelthWest cover?',
    a: 'WelthWest primarily focuses on Indian stock markets — NSE, BSE, NIFTY, SENSEX — along with IPOs, banking, economy news, and global market trends that impact Indian investors.',
  },
  {
    q: 'How can I get started with WelthWest?',
    a: 'Simply create a free account at welthwest.com to access news, blogs, and basic tools. You can upgrade to premium anytime to unlock AI-powered screening and backtesting features.',
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section className="border-t border-gray-200 dark:border-gray-800">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Frequently Asked Questions
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-8">
          Common questions about WelthWest and our financial content
        </p>

        <div className="space-y-3">
          {FAQS.map((faq, i) => {
            const isOpen = openIndex === i;
            return (
              <div
                key={i}
                className="rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  className="w-full flex items-center justify-between px-5 py-4 text-left bg-white dark:bg-dark-50 hover:bg-gray-50 dark:hover:bg-dark-100 transition-colors"
                >
                  <span className="text-sm font-medium text-gray-900 dark:text-white pr-4">
                    {faq.q}
                  </span>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className={`h-5 w-5 text-gray-400 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 bg-white dark:bg-dark-50">
                    <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                      {faq.a}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
