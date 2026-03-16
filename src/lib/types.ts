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
