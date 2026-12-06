// Run: npm test   (node --test lib/offers.test.ts; Node 23.6+ strips the types itself)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { priceBag, setSaving, SET, ANY_TWO_PRICE, type PriceLine } from './offers.ts';

const S = 899, M = 1099, I = 899; // SUMMIT, MOLTEN, ICEFALL
const line = (id: string, price: number, size = 'M', qty = 1): PriceLine => ({ id, price, size, qty });
const summit = (size = 'M', qty = 1) => line('summit', S, size, qty);
const molten = (size = 'M', qty = 1) => line('molten', M, size, qty);
const icefall = (size = 'M', qty = 1) => line('icefall', I, size, qty);
/** What a pair of tees at these two prices saves: the pair pays ANY_TWO_PRICE. */
const pct = (n: number) => n - ANY_TWO_PRICE;
const off = (lines: PriceLine[]) => Object.fromEntries(priceBag(lines).savings.map((s) => [s.label, s.amount]));

test('the brief’s examples', () => {
  assert.equal(ANY_TWO_PRICE, 1649);
  const si = priceBag([summit(), icefall()]);
  assert.deepEqual([si.subtotal, si.discount, si.total], [1798, 149, 1649]);
  const sm = priceBag([summit(), molten()]);
  assert.deepEqual([sm.subtotal, sm.discount, sm.total], [1998, 349, 1649]);
  assert.deepEqual(off([summit(), icefall()]), { 'Buy any 2': 149 });
});

test('one tee pays full price and is nudged', () => {
  const t = priceBag([molten()]);
  assert.deepEqual([t.discount, t.total, t.nudge], [0, M, 'Add 1 more: any 2 for Rs 1,649']);
});

test('two tees: the same design twice, mixed sizes, two designs', () => {
  assert.equal(priceBag([summit('M', 2)]).total, ANY_TWO_PRICE);
  assert.equal(priceBag([summit('S'), summit('XXL')]).total, ANY_TWO_PRICE);
  assert.equal(priceBag([summit('S'), summit('XXL')]).nudge, '');
  const two = priceBag([summit('S'), molten('L')]);
  assert.equal(two.total, ANY_TWO_PRICE);
  assert.equal(two.nudge, 'Add 1 more design for the Set price');
});

test('three tees: all different is a set; two alike plus one is a pair plus one', () => {
  const set = priceBag([summit('S'), molten('XL'), icefall('XXL')]);
  assert.deepEqual([set.total, set.sets, set.pairs, set.discount], [SET.price, 1, 0, S + M + I - SET.price]);
  assert.deepEqual(off([summit(), molten(), icefall()]), { Set: 698 });
  // MOLTEN, MOLTEN, SUMMIT: the two MOLTEN are the pair, SUMMIT (the cheapest) pays full price.
  const t = priceBag([molten('M', 2), summit()]);
  assert.equal(t.discount, pct(2 * M));
  assert.equal(t.total, ANY_TWO_PRICE + S);
});

test('four tees: a set plus one at full price, or two pairs', () => {
  const a = priceBag([summit(), molten(), icefall(), molten('L')]);
  assert.deepEqual([a.sets, a.pairs, a.total], [1, 0, SET.price + M]);
  const b = priceBag([summit('M', 2), icefall('M', 2)]);
  assert.deepEqual([b.sets, b.pairs, b.total], [0, 2, 2 * ANY_TWO_PRICE]);
});

test('five tees: a set plus a pair, each its own line', () => {
  const t = priceBag([summit('M', 2), molten('M', 2), icefall()]);
  assert.deepEqual([t.sets, t.pairs], [1, 1]);
  assert.equal(t.total, SET.price + ANY_TWO_PRICE);
  assert.deepEqual(off([summit('M', 2), molten('M', 2), icefall()]), { Set: 698, 'Buy any 2': pct(S + M) });
  assert.equal(t.label, 'Set + Buy any 2');
});

test('six tees: two full sets', () => {
  const t = priceBag([summit('M'), summit('L'), molten('M', 2), icefall('S'), icefall('XL')]);
  assert.deepEqual([t.sets, t.pairs, t.total], [2, 0, 2 * SET.price]);
});

test('the best price, never stacked: the set beats pairs on three different tees', () => {
  const t = priceBag([summit(), molten(), icefall()]);
  const asPairs = S + M + I - pct(M + S);
  assert.ok(t.total < asPairs);
  assert.equal(t.discount, S + M + I - SET.price); // no pair discount on top of the set
});

test('tees outside the drop are never discounted or paired', () => {
  const t = priceBag([summit(), line('ridge', 799)]);
  assert.equal(t.total, S + 799);
  assert.equal(priceBag([summit(), molten(), icefall(), line('ridge', 799)]).total, SET.price + 799);
});

test('order of lines never changes the total', () => {
  const a = [summit('S'), molten('L'), icefall('M'), molten('XL'), summit('L', 2)];
  assert.equal(priceBag(a).total, priceBag([...a].reverse()).total);
});

test('an exchange swaps the size only and never changes the price paid', () => {
  assert.equal(priceBag([summit('L'), molten('L'), icefall('S')]).total, priceBag([summit('M'), molten('L'), icefall('S')]).total);
  assert.equal(priceBag([summit('L'), molten('S')]).total, priceBag([summit('M'), molten('S')]).total);
});

test('the set tile saving matches what the bag takes off', () => {
  const s = setSaving({ summit: S, molten: M, icefall: I });
  assert.deepEqual([s.separate, s.saving], [2897, 698]);
  assert.equal(s.saving, priceBag([summit(), molten(), icefall()]).discount);
});

test('quantity 0 or junk counts as nothing; total never goes below shipping', () => {
  const t = priceBag([line('summit', S, 'M', 0)], 40);
  assert.deepEqual([t.subtotal, t.total], [0, 40]);
});

// The bag, the amount sent to Zoho and the order confirmation must agree.
// The site's bag and checkout show priceBag(bag lines).total. The backend rebuilds the lines from its own prices and sends
// priceBag(lines).total to Zoho as the amount, storing discount and shipping with it. The confirmation lists the lines, the
// discount and the shipping, and shows the stored amount: those parts must add up to that amount.
test('bag total = payment amount = confirmation lines, for many bags', async () => {
  const { readFileSync } = await import('node:fs');
  const server = readFileSync(new URL('../../pay/src/server.mjs', import.meta.url), 'utf8');
  assert.match(server, /import \{ priceBag \} from '\.\.\/\.\.\/adrenl-website\/lib\/offers\.ts'/);
  assert.match(server, /totals = priceBag\(items, shipping\), amount = totals\.total/);

  const catalogue: Record<string, number> = { summit: S, molten: M, icefall: I, ridge: 799 };
  const ids = Object.keys(catalogue), sizes = ['S', 'M', 'L', 'XL', 'XXL'];
  let seed = 7;
  const rnd = (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  for (let k = 0; k < 800; k++) {
    const bag: PriceLine[] = Array.from({ length: 1 + rnd(5) }, () => { const id = ids[rnd(4)]; return { id, size: sizes[rnd(5)], price: catalogue[id], qty: 1 + rnd(3) }; });
    const shipping = rnd(2) * 60;
    const site = priceBag(bag, shipping);
    // The backend never trusts the browser's prices: it looks them up again.
    const server = priceBag(bag.map((l) => ({ ...l, price: catalogue[l.id] })), shipping);
    assert.equal(server.total, site.total);
    const confirmation = bag.reduce((s, l) => s + l.price * l.qty, 0) - server.savings.reduce((s, x) => s + x.amount, 0) + shipping;
    assert.equal(confirmation, server.total);
    assert.equal(server.discount, server.savings.reduce((s, x) => s + x.amount, 0));
    assert.ok(server.total >= shipping);
  }
});
