/**
 * Offers: one switch, one pure pricing function.
 *
 * The site (bag, checkout summary) and the shop backend (pay/src/server.mjs, the amount sent to Zoho Payments) both import
 * this file, so the total a customer sees is the total they pay. After changing anything here, deploy both: the site (git push)
 * and the backend (npm run build in pay/, then copy dist/server.mjs, see pay/README.md).
 *
 * No imports, no browser or Node APIs: it must run in Next, in Node's test runner and in the backend bundle as it is.
 * Tests: `node --test lib/offers.test.ts` (Node 23.6 or later).
 */

export type OfferId = 'set' | 'b2g1' | 'tier' | 'none';

/** TODO(owner): which offer runs. "set" is the recommended default. */
export const ACTIVE_OFFER: OfferId = 'set';

/** TODO(owner): whether the set comes with a numbered label. Never promised on the site while false. */
export const SET_NUMBERED = false;

export const OFFERS = {
  /** Option A: all three drop tees in one order for one price. TODO(owner): the set price. */
  set: { name: 'The Batch 01 Set', designs: ['summit', 'molten', 'icefall'], price: 2199 },
  /** Option B: in every three eligible tees, the cheapest is free. */
  b2g1: { name: 'Buy 2, get 1 free' },
  /** Option C: a percentage off the whole bag of eligible tees. EXAMPLE numbers, TODO(owner). */
  tier: { name: 'Any two or any three', tiers: [{ min: 3, pct: 20 }, { min: 2, pct: 10 }] },
} as const;

/** Tees an offer can apply to: the three in the drop. */
export const OFFER_TEES: readonly string[] = OFFERS.set.designs;

export type PriceLine = { id: string; name?: string; size: string; price: number; qty: number };
export type Totals = {
  subtotal: number;
  /** Rupees off, 0 or more. Shown as its own line, never folded into a tee's price. */
  discount: number;
  shipping: number;
  total: number;
  /** The offer that applied, or null. */
  offer: OfferId | null;
  /** The discount line's label, e.g. "The Batch 01 Set". */
  label: string;
  /** How many full sets are in the bag (set offer only). */
  sets: number;
  /** A plain hint for the bag, e.g. "Add 1 more and the cheapest is free." Empty when there is nothing to add. */
  nudge: string;
};

const rupees = (n: number) => Math.max(0, Math.round(n));

/** Each tee unit as its own price, highest first (ties broken by id so the result never depends on bag order). */
function units(lines: PriceLine[]) {
  const out: { id: string; price: number }[] = [];
  for (const l of lines) for (let i = 0; i < Math.max(0, Math.floor(l.qty)); i++) out.push({ id: l.id, price: l.price });
  return out.sort((a, b) => b.price - a.price || a.id.localeCompare(b.id));
}

/**
 * The bag's totals under an offer. Pure: the same lines always give the same result, whatever their order or sizes.
 * Sizes never change a price, so an exchange (same tee, another size) never changes what was paid.
 */
export function priceBag(lines: PriceLine[], shipping = 0, offer: OfferId = ACTIVE_OFFER): Totals {
  const subtotal = lines.reduce((s, l) => s + l.price * Math.max(0, Math.floor(l.qty)), 0);
  const eligible = lines.filter((l) => OFFER_TEES.includes(l.id));
  const base: Totals = { subtotal, discount: 0, shipping, total: subtotal + shipping, offer: null, label: '', sets: 0, nudge: '' };
  if (offer === 'none' || !eligible.length) return base;
  let discount = 0, label: string = OFFERS[offer].name, sets = 0, nudge = '';

  if (offer === 'set') {
    const want = OFFERS.set.designs;
    const qty = (id: string) => eligible.filter((l) => l.id === id).reduce((n, l) => n + Math.max(0, Math.floor(l.qty)), 0);
    // A design's price in this bag: its lowest line price (all lines of one design share a price in practice).
    const price = (id: string) => Math.min(...eligible.filter((l) => l.id === id).map((l) => l.price));
    sets = Math.min(...want.map(qty));
    if (sets > 0) {
      const separate = want.reduce((s, id) => s + price(id), 0);
      discount = sets * Math.max(0, separate - OFFERS.set.price);
    }
    const missing = want.filter((id) => qty(id) === 0);
    if (sets === 0 && missing.length === 1) {
      const name = missing[0].toUpperCase();
      nudge = `Add ${name} and the three come at the set price.`;
    }
  } else if (offer === 'b2g1') {
    const u = units(eligible);
    // Every third tee, counted from the dearest, is free: in each group of three the cheapest costs nothing.
    for (let i = 2; i < u.length; i += 3) discount += u[i].price;
    if (u.length % 3 === 2) nudge = 'Add 1 more and the cheapest is free.';
  } else if (offer === 'tier') {
    const n = units(eligible).length;
    const eligibleTotal = eligible.reduce((s, l) => s + l.price * Math.max(0, Math.floor(l.qty)), 0);
    const tier = OFFERS.tier.tiers.find((t) => n >= t.min);
    if (tier) discount = (eligibleTotal * tier.pct) / 100;
    const next = [...OFFERS.tier.tiers].reverse().find((t) => t.min > n);
    if (next) nudge = `Add ${next.min - n} more for ${next.pct}% off.`;
  }

  discount = Math.min(rupees(discount), subtotal);
  return { ...base, discount, total: subtotal - discount + shipping, offer: discount > 0 ? offer : null, label: discount > 0 ? label : '', sets, nudge };
}

/** What the set saves at these prices (for the "Get the set" card). */
export function setSaving(prices: Record<string, number>) {
  const separate = OFFERS.set.designs.reduce((s, id) => s + (prices[id] ?? 0), 0);
  return { separate, price: OFFERS.set.price, saving: Math.max(0, separate - OFFERS.set.price) };
}
