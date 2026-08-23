// Single source of truth for the canonical site origin.
// welthwest.com (apex, no www) 301-redirects to this domain at the DNS/host
// level — every canonical/OG/JSON-LD/sitemap URL must use this value, or
// Googlebot is told to trust a URL that immediately redirects.
export const SITE_URL = 'https://www.welthwest.com';
