# WelthWest News & Blogs

Server-side rendered (SSR) News and Blogs pages for [WelthWest](https://welthwest.com), built with Next.js for SEO optimization.

## Why

The main WelthWest app is a React SPA which serves empty HTML to search engines. This Next.js app renders full HTML on the server, making news and blog content indexable by Google.

## Pages

- `/blogs` — Blog listing with categories and pagination
- `/blogs/[slug]` — Blog detail with structured data (JSON-LD) for rich snippets
- `/news` — Aggregated financial news with category filters and search
- `/admin/blog-editor` — Admin-only blog creation (requires JWT auth)
- `/sitemap.xml` — Auto-generated sitemap
- `/robots.txt` — Crawler instructions

## Setup

```bash
npm install
cp .env.example .env.local  # configure API URL
npm run dev
```

## Environment Variables

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API URL (e.g. `https://server.welthwest.com/api`) |
| `NEXT_PUBLIC_MAIN_APP_URL` | Main app URL (e.g. `https://welthwest.com`) |

## Deployment

Deployed on Vercel. Connected to the main WelthWest domain via Vercel rewrites — users see `welthwest.com/news` and `welthwest.com/blogs` seamlessly.

## Tech Stack

- Next.js 16 (App Router, Server Components)
- TypeScript
- Tailwind CSS 3
- ISR (Incremental Static Regeneration) for caching
