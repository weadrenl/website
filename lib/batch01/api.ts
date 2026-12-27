import COLLECTION from './collection.json';
import DESIGNS from './designs.json';

/** Batch 01 as the shop backend serves it (pay/README.md, "Batch 01 endpoints"). */
export type View = 'worn' | 'flat' | 'detail';
/** `variants`: the same picture at other widths. Missing on a row from before the pictures of 2026-12-27: then there is only `url`. */
export type Variant = { width: number; url: string; bytes?: number };
export type Picture = { url: string; alt: string; view: View; width?: number; height?: number; variants?: Variant[] };
export type Card = { id: string; name: string; tier: 'Core' | 'Signature' | 'Collectible'; price: number; mrp: number; cover: Picture; hover: (Picture & { sameImage: boolean }) | null; frames: number; coverFrame?: number; media?: string | null; availability: string };
/** `remaining` is null while nobody has confirmed the count: show it as unknown, never as a number. */
export type Stock = { scope: 'batch'; cap: number; remaining: number | null; status: 'unknown' | 'in_stock' | 'sold_out' };
export type Collection = { items: Card[]; nextCursor: string | null; total: number; availability: Record<string, Stock>; pricing: { currency: string; anyTwo: number; anyThree: number; rule: string } };
export type Design = {
  id: string; sku: string; name: string; tier: Card['tier']; batch: string; description: string; fabric: string; fit: string; colour: string; price: number; mrp: number; currency: string;
  sizes: { size: string; label: string; chest: number; half: number; length: number; shoulder: number }[]; sizeUnit: string;
  images: { id?: string; url: string; width?: number; height?: number; variants?: Variant[]; alt: string; kind: string; side: string | null; status?: string; role: string }[]; frames: { image: number; view: View; label: string }[]; media?: string | null;
  availability: Stock; related: Card[];
};

const API = process.env.NEXT_PUBLIC_API_URL || 'https://pay.adrenl.com';
/** The approved catalogue, copied from the backend by scripts/batch01-copy.mjs. Shown when the backend does not answer, with the stock unknown. */
const COPY = { collection: COLLECTION as unknown as Collection, designs: DESIGNS as unknown as Record<string, Design> };

/** The words under a design, for search data. The collection endpoint leaves them out to stay small. */
export const describe = (id: string): string | undefined => COPY.designs[id]?.description;

async function get<T>(path: string, fresh = false): Promise<T | 404 | null> {
  try {
    const r = await fetch(`${API}${path}`, { ...(fresh ? { cache: 'no-store' as const } : { next: { revalidate: 60 } }), signal: AbortSignal.timeout(4000) });
    return r.ok ? ((await r.json()) as T) : r.status === 404 ? 404 : null;
  } catch { return null; }
}

/** Every design, in shop order. One request while the batch fits in a page of 12. */
export async function getCollection(): Promise<Collection> {
  let first: Collection | null = null, cursor: string | null = null;
  const items: Card[] = [];
  for (let page = 0; page < 10; page++) {
    const r: Collection | 404 | null = await get<Collection>(`/batches/batch-01/products?limit=12${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`);
    if (r === null || r === 404 || !Array.isArray(r.items)) return COPY.collection; // all from one place: never half live, half copied
    first ??= r; items.push(...r.items); cursor = r.nextCursor;
    if (!cursor) break;
  }
  return first && items.length ? { ...first, items } : COPY.collection;
}

/**
 * One design, or null when the shop does not have it. An older backend answers 404 for every design, so a 404 only counts once
 * the collection itself is there. `fresh` asks the backend now instead of taking an answer up to a minute old.
 */
export async function getDesign(id: string, fresh = false): Promise<Design | null> {
  const r = await get<Design>(`/products/${encodeURIComponent(id)}`, fresh);
  if (r && r !== 404) return r;
  if (r === 404 && (await get<Collection>('/batches/batch-01/products?limit=12')) instanceof Object) return null;
  return COPY.designs[id] ?? null;
}
