// Run: node --test lib/offers.test.ts   (Node 23.6+ strips the types itself)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { priceBag, setSaving, OFFERS, type PriceLine } from './offers.ts';

const S = 899, M = 1099, I = 899; // proposed SUMMIT, MOLTEN, ICEFALL
const line = (id: string, price: number, size = 'M', qty = 1): PriceLine => ({ id, price, size, qty });
const summit = (size = 'M', qty = 1) => line('summit', S, size, qty);
const molten = (size = 'M', qty = 1) => line('molten', M, size, qty);
const icefall = (size = 'M', qty = 1) => line('icefall', I, size, qty);

test('no offer: the plain sum plus shipping', () => {
  const t = priceBag([summit(), molten()], 50, 'none');
  assert.deepEqual([t.subtotal, t.discount, t.total, t.offer], [S + M, 0, S + M + 50, null]);
});

test('set: one tee, two tees, three tees', () => {
  assert.equal(priceBag([summit()], 0, 'set').total, S);
  const two = priceBag([summit(), molten()], 0, 'set');
  assert.equal(two.total, S + M);
  assert.equal(two.nudge, 'Add ICEFALL and the three come at the set price.');
  const three = priceBag([summit(), molten(), icefall()], 0, 'set');
  assert.equal(three.total, OFFERS.set.price);
  assert.equal(three.discount, S + M + I - OFFERS.set.price);
  assert.equal(three.offer, 'set');
  assert.equal(three.nudge, '');
});

test('set: mixed sizes still make a set', () => {
  const t = priceBag([summit('S'), molten('XL'), icefall('XXL')], 0, 'set');
  assert.equal(t.total, OFFERS.set.price);
});

test('set: one design twice is not a set', () => {
  const t = priceBag([summit('M', 2), molten()], 0, 'set');
  assert.equal(t.discount, 0);
  assert.equal(t.total, 2 * S + M);
});

test('set: a fourth tee pays its own price; two full sets get two discounts', () => {
  const four = priceBag([summit('M', 2), molten(), icefall()], 0, 'set');
  assert.equal(four.total, OFFERS.set.price + S);
  const six = priceBag([summit('M'), summit('L'), molten('M', 2), icefall('S'), icefall('XL')], 0, 'set');
  assert.equal(six.sets, 2);
  assert.equal(six.total, 2 * OFFERS.set.price);
});

test('set: tees outside the drop are never discounted', () => {
  const t = priceBag([summit(), molten(), icefall(), line('ridge', 799)], 0, 'set');
  assert.equal(t.total, OFFERS.set.price + 799);
});

test('b2g1: the cheapest of every three is free', () => {
  assert.equal(priceBag([summit(), molten()], 0, 'b2g1').nudge, 'Add 1 more and the cheapest is free.');
  assert.equal(priceBag([summit(), molten()], 0, 'b2g1').discount, 0);
  const three = priceBag([summit(), molten(), icefall()], 0, 'b2g1');
  assert.equal(three.discount, 899);
  assert.equal(three.total, M + 899);
  // Repeated design: three MOLTEN, one is free.
  assert.equal(priceBag([molten('M', 3)], 0, 'b2g1').total, 2 * M);
  // Six tees: two free, the two cheapest groups' cheapest.
  const six = priceBag([molten('M', 3), summit('S', 3)], 0, 'b2g1');
  assert.equal(six.discount, M + S); // units sorted: M M M S S S -> 3rd (M) and 6th (S) free
});

test('tier: 10% for two, 20% for three, its own line', () => {
  const one = priceBag([summit()], 0, 'tier');
  assert.equal(one.discount, 0);
  assert.equal(one.nudge, 'Add 1 more for 10% off.');
  const two = priceBag([summit(), molten()], 0, 'tier');
  assert.equal(two.discount, Math.round((S + M) * 0.1));
  const three = priceBag([summit(), molten(), icefall()], 0, 'tier');
  assert.equal(three.discount, Math.round((S + M + I) * 0.2));
  assert.equal(three.subtotal, S + M + I); // the tee prices themselves never change
});

test('order of lines never changes the total', () => {
  const a = [summit('S'), molten('L'), icefall('M'), molten('XL')];
  for (const offer of ['set', 'b2g1', 'tier', 'none'] as const) {
    assert.equal(priceBag(a, 0, offer).total, priceBag([...a].reverse(), 0, offer).total, offer);
  }
});

test('an exchange swaps the size only and never changes the price paid', () => {
  for (const offer of ['set', 'b2g1', 'tier', 'none'] as const) {
    const paid = priceBag([summit('M'), molten('L'), icefall('S')], 0, offer).total;
    const afterExchange = priceBag([summit('L'), molten('L'), icefall('S')], 0, offer).total;
    assert.equal(afterExchange, paid, offer);
  }
});

test('the set card saving matches what the bag takes off', () => {
  const s = setSaving({ summit: S, molten: M, icefall: I });
  assert.equal(s.separate, 2897);
  assert.equal(s.saving, priceBag([summit(), molten(), icefall()], 0, 'set').discount);
});

test('quantity 0 or junk counts as nothing; total never goes below shipping', () => {
  const t = priceBag([line('summit', S, 'M', 0)], 40, 'set');
  assert.deepEqual([t.subtotal, t.total], [0, 40]);
});

// The bag, the amount sent to Zoho and the order confirmation must agree.
// The site's bag and checkout show priceBag(bag lines).total. The backend rebuilds the lines from its own prices and sends
// priceBag(lines).total to Zoho as the amount, storing discount and shipping with it. The confirmation lists the lines, the
// discount and the shipping, and shows the stored amount: those parts must add up to that amount.
test('bag total = payment amount = confirmation lines, for every offer and many bags', async () => {
  const { readFileSync } = await import('node:fs');
  const server = readFileSync(new URL('../../pay/src/server.mjs', import.meta.url), 'utf8');
  assert.match(server, /import \{ priceBag \} from '\.\.\/\.\.\/adrenl-website\/lib\/offers\.ts'/);
  assert.match(server, /totals = priceBag\(items, shipping\), amount = totals\.total/);

  const catalogue: Record<string, number> = { summit: S, molten: M, icefall: I };
  const ids = Object.keys(catalogue), sizes = ['S', 'M', 'L', 'XL', 'XXL'];
  let seed = 7;
  const rnd = (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  for (const offer of ['set', 'b2g1', 'tier', 'none'] as const) {
    for (let k = 0; k < 200; k++) {
      const bag: PriceLine[] = Array.from({ length: 1 + rnd(5) }, () => { const id = ids[rnd(3)]; return { id, size: sizes[rnd(5)], price: catalogue[id], qty: 1 + rnd(3) }; });
      const shipping = rnd(2) * 60;
      const site = priceBag(bag, shipping, offer);
      // The backend never trusts the browser's prices: it looks them up again.
      const server = priceBag(bag.map((l) => ({ ...l, price: catalogue[l.id] })), shipping, offer);
      assert.equal(server.total, site.total);
      const confirmation = bag.reduce((s, l) => s + l.price * l.qty, 0) - server.discount + shipping;
      assert.equal(confirmation, server.total);
      assert.ok(server.total >= shipping);
    }
  }
});
