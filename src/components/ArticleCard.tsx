import Link from 'next/link';
import type { MarketArticle } from '@/lib/types';

const SENTIMENT_COLORS = {
  Bullish: 'bg-green-500/10 text-green-500',
  Bearish: 'bg-red-500/10 text-red-500',
  Neutral: 'bg-gray-500/10 text-gray-400',
};

const IMPACT_COLORS = {
  High: 'text-red-400',
  Medium: 'text-yellow-400',
  Low: 'text-gray-400',
};

const CATEGORY_LABELS: Record<string, string> = {
  'market-pulse': 'Market Pulse',
  'deep-analysis': 'Deep Analysis',
  'stock-signals': 'Stock Signals',
  'global-impact': 'Global Impact',
};

export default function ArticleCard({ article }: { article: MarketArticle }) {
  const date = article.published_at || article.created_at;

  return (
    <Link href={`/news/${article.slug}`} className="group block">
      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-dark-50 overflow-hidden hover:border-primary-500/50 transition-colors h-full flex flex-col">
        {article.image_url && (
          <div className="h-40 overflow-hidden">
            <img
              src={article.image_url}
              alt={article.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}

        <div className="p-4 flex flex-col flex-1">
          {/* Top row: category + sentiment */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase tracking-wider font-semibold text-secondary-400">
              {CATEGORY_LABELS[article.category] || article.category}
            </span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${SENTIMENT_COLORS[article.sentiment] || SENTIMENT_COLORS.Neutral}`}>
              {article.sentiment}
            </span>
          </div>

          {/* Title */}
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-1.5 line-clamp-2 group-hover:text-primary-500 transition-colors">
            {article.title}
          </h3>

          {/* Summary */}
          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3 flex-1">
            {article.summary || article.key_takeaway}
          </p>

          {/* Affected stocks */}
          {article.affected_stocks && article.affected_stocks.length > 0 && (
            <div className="flex flex-wrap gap-1 mb-3">
              {article.affected_stocks.slice(0, 3).map((stock) => (
                <span key={stock} className="text-[10px] px-1.5 py-0.5 rounded bg-primary-500/10 text-primary-400 font-medium">
                  {stock}
                </span>
              ))}
              {article.affected_stocks.length > 3 && (
                <span className="text-[10px] text-gray-400">+{article.affected_stocks.length - 3}</span>
              )}
            </div>
          )}

          {/* Bottom row: impact, time horizon, date */}
          <div className="flex items-center justify-between text-[10px] text-gray-400 mt-auto pt-2 border-t border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <span className={IMPACT_COLORS[article.impact_score] || ''}>
                {article.impact_score} Impact
              </span>
              <span>&middot;</span>
              <span>{article.time_horizon}</span>
            </div>
            {date && (
              <span>
                {new Date(date).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                })}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
