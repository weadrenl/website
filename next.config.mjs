/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: { unoptimized: true },
  // The store switch, baked into the build. Unset means 'false' (closed); only the exact text 'true' opens the shop. See lib/store.ts.
  env: { NEXT_PUBLIC_STORE_OPEN: 'false' },
  // The pitch deck: a static page in public/pitch (made by pitch-deck/site.sh), not linked from the site and kept out of search.
  async rewrites() {
    return {
      // Local preview only: one stable /edition URL, without root-layout tracking.
      beforeFiles: process.env.NODE_ENV === 'development' && process.env.ADRENL_LOCAL_STUDY === '1'
        ? [{ source: '/', destination: '/art-direction.html' }, { source: '/edition', destination: '/art-direction.html' }, { source: '/edition/tees/:slug', destination: '/edition-products/:slug.html' }]
        : [{ source: '/', destination: '/batch01/index.html' }, { source: '/tees/:slug', destination: '/batch01/:slug.html' }],
      afterFiles: [
        { source: '/pitch', destination: '/pitch/index.html' },
        { source: '/pitch/video', destination: '/pitch/ADRENL-pitch-video.mp4' },
      ],
    };
  },
  async redirects() {
    return [
      ...(process.env.NODE_ENV === 'development' && process.env.ADRENL_LOCAL_STUDY === '1' ? [{ source: '/edition-products/:slug.html', destination: '/edition/tees/:slug', permanent: false }] : []),
      ...(process.env.NODE_ENV === 'production' ? [{source:'/edition',destination:'/',permanent:false},{source:'/edition/tees/:slug',destination:'/tees/:slug',permanent:false},{source:'/edition-products/:slug.html',destination:'/tees/:slug',permanent:false},{source:'/art-direction.html',destination:'/',permanent:false},{source:'/tees/icefall',destination:'/#collection',permanent:false}] : []),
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
