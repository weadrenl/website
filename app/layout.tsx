import type { Metadata, Viewport } from 'next';
import './globals.css';
import { BUSINESS, HERO_FILMS, SITE } from '@/lib/data';
import { WhatsAppButton } from '@/components/WhatsApp';

const localEdition = process.env.NODE_ENV === "development" && process.env.ADRENL_LOCAL_STUDY === "1";
const title = 'ADRENL | Graphic tees for the long way';
const description = 'ADRENL makes black oversized graphic tees in 240 GSM French terry, with a big print on the back and a blind-embossed front. SUMMIT, MOLTEN and ICEFALL.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title,
  description,
  alternates: { canonical: '/' },
  keywords: ['ADRENL', 'graphic t-shirts India', 'oversized tee', 'French terry tee', '240 GSM t-shirt', 'SUMMIT tee', 'MOLTEN tee', 'ICEFALL tee'],
  openGraph: { type: 'website', url: SITE.url, siteName: 'ADRENL', title, description, locale: 'en_IN', images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'ADRENL, graphic tees for the long way' }] },
  twitter: { card: 'summary_large_image', title, description, images: ['/og.jpg'] },
  robots: { index: !localEdition, follow: !localEdition },
  icons: { icon: '/logo.svg' },
};
// viewport-fit=cover lets fixed bars at the bottom keep clear of the iPhone home bar with env(safe-area-inset-bottom).
export const viewport: Viewport = { themeColor: '#0d0e10', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

// Brand-level structured data. Each tee's Product and offer is on its own page (app/tees/[slug]); the FAQ is on the home page.
const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'Organization', '@id': `${SITE.url}/#org`, name: 'ADRENL', url: SITE.url, logo: `${SITE.url}/logo.svg`, description: 'Indian clothing brand making graphic tees for people who take the long way.', areaServed: 'IN',
      legalName: BUSINESS.legalName, telephone: BUSINESS.tel,
      ...(!localEdition ? { address: { '@type': 'PostalAddress', streetAddress: BUSINESS.street, addressLocality: BUSINESS.city, addressRegion: BUSINESS.state, postalCode: BUSINESS.pin, addressCountry: 'IN' } } : {}),
      contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', telephone: BUSINESS.tel, areaServed: 'IN', availableLanguage: ['en', 'hi'] } },
    { '@type': 'WebSite', '@id': `${SITE.url}/#site`, url: SITE.url, name: 'ADRENL', publisher: { '@id': `${SITE.url}/#org` }, inLanguage: 'en-IN' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <head>
        {/* Google tag (gtag.js) */}
        {!localEdition && <script async src="https://www.googletagmanager.com/gtag/js?id=G-0TNBGC4C8P" />}
        {!localEdition && <script dangerouslySetInnerHTML={{ __html: "window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-0TNBGC4C8P');" }} />}
        <script dangerouslySetInnerHTML={{ __html: "if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('intro');" + `(function(n,k,d){if(!n)return;var i;try{var l=localStorage.getItem(k);i=l===null||isNaN(+l)?Math.floor(Math.random()*n):(+l+1)%n;localStorage.setItem(k,i)}catch(e){i=0}d.dataset.film=i})(${HERO_FILMS.length},'adrenl-film',document.documentElement)` }} />
        {/* The hero still for this screen size, fetched first; then the film itself is warmed into the cache (not on data-saver or 2G). */}
        <link rel="preload" href={HERO_FILMS[0].land.still} as="image" media="(min-width: 761px)" />
        <link rel="preload" href={HERO_FILMS[0].port.still} as="image" media="(max-width: 760px)" />
        <script dangerouslySetInnerHTML={{ __html: `(function(l,p){try{var c=navigator.connection||{};if(c.saveData||/(^|-)2g$/.test(c.effectiveType||'')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;fetch(matchMedia('(max-width: 760px)').matches?p:l)}catch(e){}})(${JSON.stringify(HERO_FILMS[0].land.video)},${JSON.stringify(HERO_FILMS[0].port.video)})` }} />
        <link rel="preload" href="/fonts/fraunces.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/schibsted.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        {children}
        {!localEdition && process.env.NODE_ENV !== "production" && <WhatsAppButton />}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
