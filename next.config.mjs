/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: { unoptimized: true },
  // The store switch, baked into the build. Unset means 'false' (closed); only the exact text 'true' opens the shop. See lib/store.ts.
  env: { NEXT_PUBLIC_STORE_OPEN: process.env.NEXT_PUBLIC_STORE_OPEN === 'true' ? 'true' : 'false' },
  // The pitch deck: a static page in public/pitch (made by pitch-deck/site.sh), not linked from the site and kept out of search.
  async rewrites() {
    return [
      { source: '/pitch', destination: '/pitch/index.html' },
      { source: '/pitch/video', destination: '/pitch/ADRENL-pitch-video.mp4' },
    ];
  },
  async redirects() {
    return [
      { source: '/pitchdeck', destination: '/pitch', permanent: false },
      { source: '/deck', destination: '/pitch', permanent: false },
      { source: '/pitchvideo', destination: '/pitch/video', permanent: false },
      { source: '/video', destination: '/pitch/video', permanent: false },
    ];
  },
  async headers() {
    const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }];
    return [
      // Hero films and stills are named per film and never overwritten, so browsers and the CDN may keep them for a year.
      { source: '/video/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/pitch', headers: noindex },
      { source: '/pitch/:path+', headers: noindex },
    ];
  },
};
export default nextConfig;
