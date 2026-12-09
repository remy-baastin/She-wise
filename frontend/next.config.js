/** @type {import('next').NextConfig} */
// Two modes:
// - dev / `next start`: /api/* is proxied to the Flask backend on :5000
// - STATIC_EXPORT=1 next build: plain static site in out/ (Cloudflare Pages);
//   /api/* is proxied by the Pages Function in functions/api/[[path]].js
const isExport = process.env.STATIC_EXPORT === '1';

const nextConfig = {
  reactStrictMode: true,
  ...(isExport
    ? { output: 'export', trailingSlash: true }
    : {
        async rewrites() {
          return [{ source: '/api/:path*', destination: 'http://localhost:5000/api/:path*' }];
        },
      }),
};

module.exports = nextConfig;
