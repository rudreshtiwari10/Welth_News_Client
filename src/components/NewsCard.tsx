import { NewsItem } from '@/lib/types';

function stripHtml(str: string) {
  return str.replace(/<[^>]*>/g, '').replace(/&[#\w]+;/g, ' ').trim();
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NewsCard({ item }: { item: NewsItem }) {
  const url = item.source_url || item.sourceUrl;
  const image = item.image_url || item.imageUrl;
  const date = item.published_at || item.publishedAt;
  const source = item.source_name || item.sourceName;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="block bg-white dark:bg-dark-50 rounded-xl border border-gray-200 dark:border-gray-800 hover:border-primary-500/50 transition-all hover:shadow-lg group overflow-hidden"
    >
      {image && (
        <div className="h-44 overflow-hidden">
          <img
            src={image}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        </div>
      )}
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary-500/10 text-primary-500 font-medium">
            {item.category}
          </span>
          {date && <span className="text-xs text-gray-400">{timeAgo(date)}</span>}
        </div>
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white leading-snug line-clamp-2 group-hover:text-primary-400 transition-colors">
          {stripHtml(item.title)}
        </h3>
        {item.summary && (
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
            {stripHtml(item.summary)}
          </p>
        )}
        {source && <p className="mt-3 text-xs text-gray-400">{source}</p>}
      </div>
    </a>
  );
}
