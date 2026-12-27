import crypto from 'node:crypto';
import fs from 'node:fs';
// The Batch 01 designs, from the copied catalogue: which /tees/<slug> are served by app/b01. Anything else is a 404 as before.
const DESIGNS = Object.keys(JSON.parse(fs.readFileSync(new URL('./lib/batch01/designs.json', import.meta.url), 'utf8'))).join('|');
// One short hash of the storefront's own scripts and styles, put on their addresses: a changed file is a new address.
const ASSETS = crypto.createHash('sha256').update(['batch01/catalogue.js', 'batch01/catalogue.css', 'batch01/product.js', 'batch01/bag.js', 'edition-product.css'].map((f) => fs.readFileSync(new URL(`./public/${f}`, import.meta.url), 'utf8')).join('')).digest('hex').slice(0, 10);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: { unoptimized: true },
  // The store switch, baked into the build. Unset means 'false' (closed); only the exact text 'true' opens the shop. See lib/store.ts.
  env: { NEXT_PUBLIC_STORE_OPEN: process.env.ADRENL_STAGING_STORE === 'open' ? 'true' : 'false', B01_ASSETS: ASSETS }, // ADRENL_STAGING_STORE: local staging builds only (pay/scripts/staging.sh)
  // lib/batch01/home.html is a template read as text at build time.
  webpack: (c) => { c.module.rules.push({ test: /\.html$/, type: 'asset/source' }); return c; },
  // The pitch deck: a static page in public/pitch (made by pitch-deck/site.sh), not linked from the site and kept out of search.
  async rewrites() {
    return {
      // Local preview only: one stable /edition URL, without root-layout tracking.
      beforeFiles: process.env.NODE_ENV === 'development' && process.env.ADRENL_LOCAL_STUDY === '1'
        ? [{ source: '/', destination: '/art-direction.html' }, { source: '/edition', destination: '/art-direction.html' }, { source: '/edition/tees/:slug', destination: '/edition-products/:slug.html' }]
        : [{ source: '/', destination: '/b01' }, { source: `/tees/:slug(${DESIGNS})`, destination: '/b01/tees/:slug' }],
      afterFiles: [
        { source: '/pitch', destination: '/pitch/index.html' },
        { source: '/pitch/video', destination: '/pitch/ADRENL-pitch-video.mp4' },
      ],
    };
  },
  async redirects() {
    return [
      ...(process.env.NODE_ENV === 'development' && process.env.ADRENL_LOCAL_STUDY === '1' ? [{ source: '/edition-products/:slug.html', destination: '/edition/tees/:slug', permanent: false }] : []),
      ...(process.env.NODE_ENV === 'production' ? [{source:'/edition',destination:'/',permanent:false},{source:'/edition/tees/:slug',destination:'/tees/:slug',permanent:false},{source:'/edition-products/:slug.html',destination:'/tees/:slug',permanent:false},{source:'/batch01/index.html',destination:'/',permanent:false},{source:'/batch01/:slug.html',destination:'/tees/:slug',permanent:false},{source:'/b01',destination:'/',permanent:false},{source:'/b01/tees/:slug',destination:'/tees/:slug',permanent:false},{source:'/art-direction.html',destination:'/',permanent:false},{source:'/tees/icefall',destination:'/#collection',permanent:false}] : []),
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
      // Batch 01 pictures have a hash of their bytes in the name (pay/scripts/batch01-photos.mjs): a changed picture is a new address.
      { source: '/img/b01/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/pitch', headers: noindex },
      { source: '/pitch/:path+', headers: noindex },
    ];
  },
};
export default nextConfig;
