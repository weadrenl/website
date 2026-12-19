import type { Metadata } from 'next';
import Site from '@/components/Site';
import { fromPrice, getCatalog, priceMap, shopProducts } from '@/lib/catalog';
import { SITE } from '@/lib/data';
import { CLOSED_BADGE } from '@/lib/store';
import { DROP_LABEL } from '@/lib/designs';
import { homeFaq } from '@/lib/faq';

// Rendered on the server from the shop database (re-checked every minute), so the HTML always carries the real
// products, prices and availability for search engines and AI crawlers.
export async function generateMetadata(): Promise<Metadata> {
  const c = await getCatalog();
  const p = fromPrice(c), names = shopProducts(c).map((x) => x.name);
  const title = `ADRENL | Graphic tees for the long way. ${DROP_LABEL} from Rs ${p}`;
  const description = `ADRENL ${DROP_LABEL}: ${names.slice(0, -1).join(', ')} and ${names.at(-1)}, black oversized tees in 240 GSM French terry with a big graphic on the back. From Rs ${p}, ${process.env.NEXT_PUBLIC_STORE_OPEN === 'true' ? (c.open ? 'preorder open now' : `opens ${SITE.dropLabel}`) : CLOSED_BADGE}.`;
  return {
    title, description,
    // Next replaces (does not merge) these objects, so they are complete here.
    openGraph: { type: 'website', url: SITE.url, siteName: 'ADRENL', title, description, locale: 'en_IN', images: [{ url: '/og.jpg', width: 1200, height: 630, alt: 'ADRENL, graphic tees for the long way' }] },
    twitter: { card: 'summary_large_image', title, description, images: ['/og.jpg'] },
  };
}

export default async function Page() {
  const c = await getCatalog();
  const faq = homeFaq(priceMap(c));
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      // Each tee's full Product data is on its own page; here, the list of them.
      { '@type': 'ItemList', name: `ADRENL ${DROP_LABEL}`, itemListElement: shopProducts(c).map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE.url}/tees/${p.id}`, name: `ADRENL ${p.name} tee` })) },
      { '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    ],
  };
  return (
    <>
      <Site catalog={c} faq={faq} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
