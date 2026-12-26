/**
 * Offers: one pure pricing function, shared by the site (bag, checkout) and the shop backend (pay/src/server.mjs: POST /quote and
 * the amount sent to Razorpay or Zoho Payments), so the total a customer sees is the total they pay. After changing anything here,
 * deploy both: the site (git push) and the backend (npm run build in pay/, then copy dist/server.mjs, see pay/README.md).
 *
 * No imports, no browser or Node APIs: it must run in Next, in Node's test runner and in the backend bundle as it is.
 * Tests: `npm test` (Node 23.6 or later).
 *
 * The rule (Batch 01, 2026-12-26): any 2 for Rs 1,899, any 3 for Rs 2,499, any designs and sizes, the same design twice included.
 * The customer always pays the lowest total that singles, pairs and trios can make, so a bundle never costs more than its tees.
 */

/** The designs offers apply to: Batch 01. pay/test checks this list against the database. */
export const OFFER_TEES: readonly string[] = [
  'villain-arc', 'molten', 'ridge', 'gravity', 'still-moving', 'explore', 'summit', 'risk', 'air', 'long-way-club', 'win-in-silence', 'before-city-wakes',
];
export const ANY_TWO = { name: 'Any 2', price: 1899 };
export const ANY_THREE = { name: 'Any 3', price: 2499 };

export type PriceLine = { id: string; name?: string; size: string; price: number; qty: number };
export type Saving = { label: string; amount: number };
export type Totals = {
  subtotal: number;
  /** Rupees off in all, 0 or more. Each offer also shows as its own line (`savings`). */
  discount: number;
  shipping: number;
  total: number;
  /** One line per offer that applied, e.g. [{ label: 'Any 3', amount: 1098 }]. */
  savings: Saving[];
  /** The offers that applied, joined, for the order record ("Any 3 + Any 2"). '' when none. */
  label: string;
  trios: number;
  pairs: number;
  /** One plain hint for the bag, or ''. */
  nudge: string;
};

const qtyOf = (l: PriceLine) => Math.max(0, Math.floor(Number(l.qty) || 0));
const rs = (n: number) => `Rs ${n.toLocaleString('en-IN')}`;

/** The bag's totals. Pure: the same lines always give the same result, whatever their order or sizes. */
export function priceBag(lines: PriceLine[], shipping = 0): Totals {
  const subtotal = lines.reduce((s, l) => s + l.price * qtyOf(l), 0);
  // Every eligible tee as its own unit, dearest first. A flat price saves most on the dearest tees, so for any number of trios and
  // pairs the best choice bundles the dearest ones and leaves the cheapest as singles: only the two counts need trying.
  const units = lines.flatMap((l) => (OFFER_TEES.includes(l.id) ? Array<number>(qtyOf(l)).fill(l.price) : [])).sort((a, b) => b - a);
  const upTo = [0];
  for (const p of units) upTo.push(upTo[upTo.length - 1] + p);

  let trios = 0, pairs = 0, off = 0;
  for (let t = 0; t * 3 <= units.length; t++) {
    for (let p = 0; t * 3 + p * 2 <= units.length; p++) {
      const save = upTo[t * 3 + p * 2] - t * ANY_THREE.price - p * ANY_TWO.price;
      if (save > off) { off = save; trios = t; pairs = p; }
    }
  }
  const trioOff = upTo[trios * 3] - trios * ANY_THREE.price;
  const savings = [{ label: ANY_THREE.name, amount: trioOff }, { label: ANY_TWO.name, amount: off - trioOff }].filter((s) => s.amount > 0);

  return {
    subtotal, discount: off, shipping, total: subtotal - off + shipping, savings, label: savings.map((s) => s.label).join(' + '), trios, pairs,
    nudge: units.length === 1 ? `Any 2 for ${rs(ANY_TWO.price)}, any 3 for ${rs(ANY_THREE.price)}` : units.length === 2 ? `Any 3 for ${rs(ANY_THREE.price)}` : '',
  };
}
