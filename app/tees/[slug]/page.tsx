import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TeePage } from '@/components/TeePage';
import { getCatalog, shopProducts } from '@/lib/catalog';
import { BUSINESS, SITE } from '@/lib/data';
import { TEES, teeBySlug } from '@/lib/designs';
import { STORE_OPEN } from '@/lib/store';

// One page per tee: /tees/summit, /tees/molten, /tees/icefall, /tees/ridge. Anything else is a 404.
export const dynamicParams = false;
export const revalidate = 60; // the price comes from the shop backend, re-checked at most once a minute
export function generateStaticParams() {
  return TEES.map((t) => ({ slug: t.slug }));
}

type Props = { params: Promise<{ slug: string }> };
const rs = (n: number) => `Rs ${n.toLocaleString('en-IN')}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const t = teeBySlug((await params).slug);
  if (!t) return {};
  const p = shopProducts(await getCatalog()).find((x) => x.id === t.slug);
  const title = `${t.name} | ADRENL`;
  // The hook, the fabric, the price: under 155 characters.
  const description = `${t.name}: ${t.hook} Black oversized tee in 240 GSM French terry, ${t.element ? `the ${t.element.toLowerCase()} of the set` : 'earlier batch'}${p ? `, ${rs(p.price)}` : ''}.`;
  const og = `/og/${t.slug}.jpg`;
  return {
    title, description,
    alternates: { canonical: `/tees/${t.slug}` },
    openGraph: { type: 'website', url: `${SITE.url}/tees/${t.slug}`, siteName: 'ADRENL', title, description, locale: 'en_IN', images: [{ url: og, width: 1200, height: 630, alt: `${t.name} tee, back, on a model` }] },
    twitter: { card: 'summary_large_image', title, description, images: [og] },
  };
}

export default async function Page({ params }: Props) {
  const t = teeBySlug((await params).slug);
  if (!t) notFound();
  const catalog = await getCatalog();
  const p = shopProducts(catalog).find((x) => x.id === t.slug);
  const url = `${SITE.url}/tees/${t.slug}`;
  // No ratings or reviews: none exist.
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: `ADRENL ${t.name} tee`,
    description: `${t.hook} ${t.print[0].toUpperCase() + t.print.slice(1)} on the back. Black oversized tee in 240 GSM French terry, 100% cotton, with a blind-embossed ADRENL on the front.`,
    image: t.images.map((i) => `${SITE.url}/img/${i.src}`),
    brand: { '@type': 'Brand', name: 'ADRENL' },
    color: 'Black',
    material: 'Cotton',
    category: 'T-shirts',
    sku: `ADRENL-${t.slug.toUpperCase()}`,
    url,
    ...(p ? {
      size: p.sizes.map((s) => (s === 'XXL' ? '2XL' : s)),
      offers: {
        '@type': 'Offer', price: String(p.price), priceCurrency: SITE.currency, url,
        // Closed: no availability claim, only the date it starts. Open: a preorder.
        ...(process.env.NEXT_PUBLIC_STORE_OPEN === 'true' ? { availability: 'https://schema.org/PreOrder' } : {}), ...(process.env.NEXT_PUBLIC_STORE_OPEN === 'true' && catalog.open ? {} : { availabilityStarts: SITE.dropISO }),
        itemCondition: 'https://schema.org/NewCondition',
        seller: { '@type': 'Organization', name: BUSINESS.legalName, '@id': `${SITE.url}/#org` },
      },
    } : {}),
  };
  return (
    <>
      <TeePage slug={t.slug} catalog={catalog} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
