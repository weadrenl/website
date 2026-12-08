/**
 * Offers: one pure pricing function, shared by the site (bag, checkout) and the shop backend (pay/src/server.mjs, the
 * amount sent to Razorpay or Zoho Payments), so the total a customer sees is the total they pay. After changing anything here, deploy
 * both: the site (git push) and the backend (npm run build in pay/, then copy dist/server.mjs, see pay/README.md).
 *
 * No imports, no browser or Node APIs: it must run in Next, in Node's test runner and in the backend bundle as it is.
 * Tests: `npm test` (Node 23.6 or later).
 *
 * The rule (owner's brief, 2026-12-05). Offers never stack on one tee, and the customer gets the best price:
 *   1. every complete set of the three drop designs pays SET.price;
 *   2. the tees left over go in pairs, each pair for ANY_TWO_PRICE (any designs, any sizes; 2026-12-06: flat Rs 1,649 for two);
 *   3. with an odd number left, the cheapest one pays full price (that leaves the customer the bigger saving).
 * Tees outside the drop (RIDGE) are never discounted.
 */

/** All three drop designs in one order for one price. 0 turns it off. */
export const SET = { name: 'The Batch 01 Set', short: 'Set', designs: ['summit', 'molten', 'icefall'] as readonly string[], price: 2199 };

/** "Buy any 2": any two drop tees for one flat price (owner's call, 2026-12-06). 0 turns it off. */
export const ANY_TWO_PRICE = 1649;
export const ANY_TWO = { name: 'Buy any 2', short: 'Buy any 2' };

/** Tees an offer can apply to: the three in the drop. */
export const OFFER_TEES: readonly string[] = SET.designs;

export type PriceLine = { id: string; name?: string; size: string; price: number; qty: number };
export type Saving = { label: string; amount: number };
export type Totals = {
  subtotal: number;
  /** Rupees off in all, 0 or more. Each offer also shows as its own line (`savings`). */
  discount: number;
  shipping: number;
  total: number;
  /** One line per offer that applied, e.g. [{ label: 'Set', amount: 698 }, { label: 'Buy any 2', amount: 180 }]. */
  savings: Saving[];
  /** The offers that applied, joined, for the order record ("Set + Buy any 2"). '' when none. */
  label: string;
  sets: number;
  pairs: number;
  /** One plain hint for the bag, or ''. */
  nudge: string;
};

const qtyOf = (l: PriceLine) => Math.max(0, Math.floor(Number(l.qty) || 0));

/** The bag's totals. Pure: the same lines always give the same result, whatever their order or sizes. */
export function priceBag(lines: PriceLine[], shipping = 0): Totals {
  const subtotal = lines.reduce((s, l) => s + l.price * qtyOf(l), 0);
  // Every eligible tee as its own unit.
  let units: { id: string; price: number }[] = [];
  for (const l of lines) if (OFFER_TEES.includes(l.id)) for (let i = 0; i < qtyOf(l); i++) units.push({ id: l.id, price: l.price });

  const savings: Saving[] = [];
  let sets = 0, pairs = 0;

  // 1. Sets: while all three designs are left, take the cheapest unit of each out as one set.
  if (SET.price > 0) {
    let setOff = 0;
    for (;;) {
      const pick = SET.designs.map((id) => units.filter((u) => u.id === id).sort((a, b) => a.price - b.price)[0]);
      if (pick.some((u) => !u)) break;
      const separate = pick.reduce((s, u) => s + u!.price, 0);
      if (separate <= SET.price) break;
      setOff += separate - SET.price;
      sets++;
      for (const u of pick) units.splice(units.indexOf(u!), 1);
    }
    if (setOff > 0) savings.push({ label: SET.short, amount: Math.round(setOff) });
  }

  // 2 and 3. Pairs from the dearest down; an odd one out is the cheapest.
  if (ANY_TWO_PRICE > 0) {
    units = [...units].sort((a, b) => b.price - a.price || a.id.localeCompare(b.id));
    let pairOff = 0;
    for (let i = 0; i + 1 < units.length; i += 2) {
      const off = units[i].price + units[i + 1].price - ANY_TWO_PRICE;
      if (off <= 0) continue; // a pair that already costs the flat price or less gets nothing
      pairOff += off;
      pairs++;
    }
    if (pairOff > 0) savings.push({ label: ANY_TWO.short, amount: pairOff });
  }

  const discount = Math.min(subtotal, savings.reduce((s, x) => s + x.amount, 0));
  const left = new Set(units.map((u) => u.id));
  let nudge = '';
  if (ANY_TWO_PRICE > 0 && units.length % 2 === 1 && units.length > 0) nudge = `Add 1 more: any 2 for Rs ${ANY_TWO_PRICE.toLocaleString('en-IN')}`;
  if (SET.price > 0 && left.size === SET.designs.length - 1) nudge = 'Add 1 more design for the Set price';
  return {
    subtotal, discount, shipping, total: subtotal - discount + shipping, savings,
    label: savings.map((s) => s.label).join(' + '), sets, pairs, nudge,
  };
}

/** What the set saves at these prices (the Set tile). */
export function setSaving(prices: Record<string, number>) {
  const separate = SET.designs.reduce((s, id) => s + (prices[id] ?? 0), 0);
  return { separate, price: SET.price, saving: Math.max(0, separate - SET.price) };
}
