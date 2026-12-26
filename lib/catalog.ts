import { SIZES } from './designs';
import COLLECTION from './batch01/collection.json';

/** A product as the shop backend (pay.adrenl.com, Postgres) serves it. Only these fields are read. */
export type BackendProduct = { id: string; name: string; price: number; mrp?: number | null; sizes: string[]; colour?: string; batch?: string | null; shots?: { cut: string }[] };
/**
 * A tee as the shop sells it: the Batch 01 designs at the backend's price, or the copied catalogue when the backend does not have them.
 * `available` is false while the backend does not have the tee yet: it can go in the bag, but checkout waits.
 */
export type Product = { id: string; name: string; colour: string; price: number; /** Crossed-out list price, only when above `price`. */ mrp?: number; sizes: string[]; thumb: string; available: boolean };
export type Catalog = {
  /** Checkout switch: CHECKOUT_OPEN in the backend's .env. */
  open: boolean;
  /** Login accepts the fixed test code (OTP_BYPASS). */
  testMode: boolean;
  shipping: number;
  products: BackendProduct[];
};
export type Address = { name: string; line1: string; line2: string; city: string; state: string; pin: string };
export type SavedAddress = Address & { id: string };
export type User = { name: string; phone: string; email: string | null; addresses: SavedAddress[] };
export type OrderItem = { id: string; name: string; colour: string; size: string; price: number; qty: number };
export type Order = {
  id: string; status: 'pending' | 'paid' | 'failed' | 'expired' | 'amount_mismatch'; amount: number; shipping: number; items: OrderItem[];
  /** Rupees taken off by an offer, and its name (older orders: 0 and absent). */
  discount?: number; offer?: string | null;
  name: string; phone: string; email: string; address: Address; created: string; paid: string | null;
  /** Pending only: 'awaiting' = not paid yet and the payment link still works (payUrl, until expires); 'confirming' = with the bank. */
  stage?: 'awaiting' | 'confirming'; payUrl?: string; expires?: string;
};

export const API = process.env.NEXT_PUBLIC_API_URL || 'https://pay.adrenl.com';

/** What the site shows if the backend cannot be reached: the site's own prices, checkout closed. */
export const FALLBACK: Catalog = { open: false, testMode: false, shipping: 0, products: [] };

/** The tees the shop sells, in shop order. Only Batch 01: older designs may still be in the backend's list, and are not for sale. */
export function shopProducts(c: Catalog): Product[] {
  const live = c.products.filter((p) => p.batch === 'batch-01');
  if (live.length) return live.map((p) => ({ id: p.id, name: p.name, colour: p.colour || 'Black', thumb: p.shots?.[0]?.cut ?? '', price: Number(p.price), mrp: p.mrp && p.mrp > p.price ? Number(p.mrp) : undefined, sizes: p.sizes, available: true }));
  return COLLECTION.items.map((p) => ({ id: p.id, name: p.name, colour: 'Black', thumb: p.cover.url.replace(/^\/img\//, ''), price: p.price, mrp: p.mrp > p.price ? p.mrp : undefined, sizes: [...SIZES], available: false }));
}
/** Price per tee slug, as the shop charges it (for copy that quotes prices). */
export const priceMap = (c: Catalog) => Object.fromEntries(shopProducts(c).map((p) => [p.id, p.price]));

export function parseCatalog(j: unknown): Catalog | null {
  const c = j as Partial<Catalog> | null;
  if (!c || !Array.isArray(c.products) || c.products.length === 0) return null;
  return { open: c.open === true, testMode: c.testMode === true, shipping: Number(c.shipping) || 0, products: c.products };
}

/**
 * Server side (page render): the products go into the HTML, so search engines and AI crawlers read the real catalogue.
 * Re-checked at most once a minute; a slow or failed backend never breaks the page.
 */
export async function getCatalog(): Promise<Catalog> {
  try {
    const r = await fetch(`${API}/catalog`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(4000) });
    return (r.ok && parseCatalog(await r.json())) || FALLBACK;
  } catch {
    return FALLBACK;
  }
}

export const fromPrice = (c: Catalog) => Math.min(...shopProducts(c).map((p) => p.price));
