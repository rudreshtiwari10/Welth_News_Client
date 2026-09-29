import { SITE_URL } from '@/lib/site';

const MAIN_APP = process.env.NEXT_PUBLIC_MAIN_APP_URL || SITE_URL;

interface ProductCTAProps {
  stocks?: string[];
  variant?: 'compact' | 'full';
}

// Some already-published articles have a literal placeholder ("None",
// "N/A") stored in affected_stocks instead of an empty array — the AI
// analysis step sometimes returned that instead of [] for macro stories
// with no specific ticker. Filtered here too (not just at the source) so
// those existing articles don't keep producing /ai-screener?q=None links.
const PLACEHOLDER_VALUES = new Set(['none', 'n/a', 'na', 'not applicable', 'null', '']);

function cleanStocks(stocks?: string[]): string[] {
  if (!stocks) return [];
  return stocks.filter((s) => !PLACEHOLDER_VALUES.has(s.trim().toLowerCase()));
}

function screenerUrl(stocks?: string[]) {
  const clean = cleanStocks(stocks);
  if (clean.length > 0) {
    return `${MAIN_APP}/ai-screener?q=${encodeURIComponent(clean.slice(0, 5).join(','))}`;
  }
  return `${MAIN_APP}/ai-screener`;
}

const assistantUrl = `${MAIN_APP}/welth-ai-assistant`;

/**
 * Contextual promotion for the AI Screener + Welth AI Assistant, framed as a
 * free trial (both have real anonymous-usage allowances) rather than as a
 * paywalled upsell. `stocks` deep-links the screener straight to a quick
 * scan of the tickers mentioned in the article.
 */
export default function ProductCTA({ stocks, variant = 'full' }: ProductCTAProps) {
  const cleanedStocks = cleanStocks(stocks);
  const primaryStock = cleanedStocks.length > 0 ? cleanedStocks[0] : null;

  if (variant === 'compact') {
    return (
      <div className="flex flex-col sm:flex-row gap-2 mb-8 text-sm">
        <a
          href={screenerUrl(stocks)}
          className="flex-1 flex items-center gap-2 rounded-lg border border-primary-500/30 bg-primary-500/5 hover:bg-primary-500/10 px-4 py-3 transition-colors"
        >
          <span aria-hidden>📊</span>
          <span className="text-gray-700 dark:text-gray-300">
            {primaryStock ? (
              <>Get <strong className="text-primary-500">{primaryStock}</strong>&apos;s live AI Score — free</>
            ) : (
              <>Check any stock&apos;s live AI Score — free</>
            )}
          </span>
        </a>
        <a
          href={assistantUrl}
          className="flex-1 flex items-center gap-2 rounded-lg border border-secondary-500/30 bg-secondary-500/5 hover:bg-secondary-500/10 px-4 py-3 transition-colors"
        >
          <span aria-hidden>💬</span>
          <span className="text-gray-700 dark:text-gray-300">
            Ask <strong className="text-secondary-500">Welth AI</strong> about this story — free
          </span>
        </a>
      </div>
    );
  }

  return (
    <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
      <a
        href={screenerUrl(stocks)}
        className="group rounded-xl border border-primary-500/20 bg-primary-500/5 hover:bg-primary-500/10 p-5 transition-colors"
      >
        <div className="text-2xl mb-2" aria-hidden>📊</div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
          {primaryStock ? `See ${primaryStock}'s AI Score` : 'Run a free AI Stock Screen'}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Our algorithmic screener scores {primaryStock || 'any NSE/BSE stock'} on fundamentals, momentum, and risk — free to try, no card needed.
        </p>
        <span className="inline-block mt-3 text-sm font-medium text-primary-500 group-hover:text-primary-400">
          Try the AI Screener →
        </span>
      </a>

      <a
        href={assistantUrl}
        className="group rounded-xl border border-secondary-500/20 bg-secondary-500/5 hover:bg-secondary-500/10 p-5 transition-colors"
      >
        <div className="text-2xl mb-2" aria-hidden>💬</div>
        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
          Have questions about this story?
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Ask Welth, our finance-focused AI research assistant, for a deeper breakdown — free trial included.
        </p>
        <span className="inline-block mt-3 text-sm font-medium text-secondary-500 group-hover:text-secondary-400">
          Chat with Welth AI →
        </span>
      </a>
    </div>
  );
}
