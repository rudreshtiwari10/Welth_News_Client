/** @type {import('next').NextConfig} */
const nextConfig = {
  // Only set assetPrefix when actually running on Vercel — this app is
  // rewrite-proxied under welthwest.com/news, so its JS/CSS chunks need an
  // absolute URL to resolve through that proxy. `VERCEL` is only set by
  // Vercel's own build/runtime; NODE_ENV=='production' is also true for any
  // local `next build`, which was making local production builds try to
  // fetch assets from the live Vercel domain and fail silently (unstyled
  // page, since the local build's asset hashes don't exist there).
  assetPrefix: process.env.VERCEL ? 'https://welth-news-client-coral.vercel.app' : undefined,
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**' },
    ],
  },
};

module.exports = nextConfig;
