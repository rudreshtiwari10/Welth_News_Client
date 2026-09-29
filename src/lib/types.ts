export interface NewsItem {
  title: string;
  summary: string;
  source_name?: string;
  source_url?: string;
  sourceName?: string;
  sourceUrl?: string;
  published_at?: string;
  publishedAt?: string;
  category: string;
  image_url?: string;
  imageUrl?: string;
}

export interface NewsResponse {
  success: boolean;
  data: NewsItem[];
  count: number;
  category: string;
  region: string;
  timestamp: string;
  disclaimer: string;
}

export interface Blog {
  _id: string;
  title: string;
  slug: string;
  content: string;
  author: string;
  category: string;
  tags: string[];
  summary?: string;
  image_url?: string;
  imageUrl?: string;
  status: 'draft' | 'published';
  published_at?: string;
  publishedAt?: string;
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  view_count?: number;
  viewCount?: number;
  like_count?: number;
  likeCount?: number;
  meta_title?: string;
  meta_description?: string;
  read_time?: number;
}

export interface BlogsResponse {
  success: boolean;
  blogs: Blog[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface BlogResponse {
  success: boolean;
  blog: Blog;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
}

export interface MarketArticle {
  _id: string;
  title: string;
  slug: string;
  content: string;
  summary: string;
  key_takeaway: string;
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
  impact_score: 'Low' | 'Medium' | 'High';
  time_horizon: 'Short-term' | 'Long-term';
  affected_stocks: string[];
  sector: string;
  category: 'market-pulse' | 'deep-analysis' | 'stock-signals' | 'global-impact';
  tags: string[];
  source_articles: string[];
  meta_title: string;
  meta_description: string;
  image_url?: string;
  /** Set only on near-duplicates of another article — points canonical
   * SEO signal at that article's slug instead of this one. See
   * backfill_dedup_canonicals.py in Welthwest_server_updated. */
  canonical_slug?: string;
  status: 'draft' | 'published';
  created_at: string;
  published_at: string;
  updated_at: string;
  view_count: number;
}

export interface MarketArticlesResponse {
  success: boolean;
  articles: MarketArticle[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface MarketArticleResponse {
  success: boolean;
  article: MarketArticle;
  related: MarketArticle[];
}

export interface MarketCategory {
  id: string;
  label: string;
  count: number;
}
