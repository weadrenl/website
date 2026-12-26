// Run: npm test   (node --test lib/offers.test.ts; Node 23.6+ strips the types itself)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { priceBag, ANY_TWO, ANY_THREE, OFFER_TEES, type PriceLine } from './offers.ts';

// The approved Batch 01 prices (2026-12-26), written out here on purpose: a wrong number in the data must fail a test.
const PRICE: Record<string, number> = {
  ridge: 849, 'before-city-wakes': 849, summit: 899, risk: 899, air: 899, 'long-way-club': 899, explore: 999,
  molten: 1049, 'still-moving': 1049, 'win-in-silence': 1099, gravity: 1349, 'villain-arc': 1399,
};
const IDS = Object.keys(PRICE);
const line = (id: string, qty = 1, size = 'M'): PriceLine => ({ id, price: PRICE[id], size, qty });
const total = (...ids: string[]) => priceBag(ids.map((id) => line(id))).total;

/** The lowest total by trying every way to split the tees into singles, pairs and trios. Slow and obvious, to check the fast one. */
function brute(prices: number[]): number {
  if (!prices.length) return 0;
  const [a, ...r] = prices;
  let best = a + brute(r);
  for (let i = 0; i < r.length; i++) {
    const r1 = r.filter((_, k) => k !== i);
    best = Math.min(best, ANY_TWO.price + brute(r1));
    for (let j = i; j < r1.length; j++) best = Math.min(best, ANY_THREE.price + brute(r1.filter((_, k) => k !== j)));
  }
  return best;
}
/** Every multiset of n designs, repeats included. */
function* combos(n: number, from = 0): Generator<string[]> {
  if (!n) { yield []; return; }
  for (let i = from; i < IDS.length; i++) for (const rest of combos(n - 1, i)) yield [IDS[i], ...rest];
}

test('the offer list is the twelve Batch 01 designs', () => {
  assert.deepEqual([...OFFER_TEES].sort(), [...IDS].sort());
  assert.deepEqual([ANY_TWO.price, ANY_THREE.price], [1899, 2499]);
});

test('every single, pair, trio and four, repeats included, is the lowest valid total', () => {
  const seen: number[] = [];
  for (const n of [1, 2, 3, 4]) {
    let count = 0;
    for (const ids of combos(n)) {
      const t = priceBag(ids.map((id) => line(id)));
      assert.equal(t.total, brute(ids.map((id) => PRICE[id])), ids.join(' + '));
      assert.ok(t.total <= t.subtotal);
      count++;
    }
    seen.push(count);
  }
  assert.deepEqual(seen, [12, 78, 364, 1365]);
});

test('five to eight tees: a spread of bags against the slow way', () => {
  let seed = 7;
  const rnd = (n: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  for (const [n, times] of [[5, 300], [6, 150], [7, 40], [8, 8]]) for (let k = 0; k < times; k++) {
    const ids = Array.from({ length: n }, () => IDS[rnd(IDS.length)]);
    assert.equal(total(...ids), brute(ids.map((id) => PRICE[id])), ids.join(' + '));
  }
});

test('worked examples', () => {
  assert.equal(total('villain-arc', 'gravity'), 1899);
  assert.equal(total('villain-arc', 'gravity', 'ridge'), 2499); // 3,597 apart
  assert.equal(total('ridge', 'ridge'), 1698); // a pair would cost more, so two singles
  assert.equal(total('ridge', 'ridge', 'ridge'), 2499); // 2,547 apart
  assert.equal(total('ridge', 'ridge', 'villain-arc', 'gravity'), 2499 + 849); // a trio and the cheapest one
  assert.equal(total('villain-arc', 'villain-arc', 'gravity', 'gravity'), 1899 * 2); // two pairs beat a trio and a single
});

test('a quantity is the same as that many lines, and order and size never matter', () => {
  assert.equal(priceBag([line('molten', 3)]).total, total('molten', 'molten', 'molten'));
  assert.equal(priceBag([line('molten', 1, 'S'), line('molten', 2, 'XXL')]).total, 2499);
  const a = [line('air', 2), line('gravity'), line('ridge', 1, 'S')];
  assert.equal(priceBag(a).total, priceBag([...a].reverse()).total);
});

test('the lines shown add up to the total, and each saving is its own line', () => {
  for (const n of [2, 3, 4]) for (const ids of combos(n)) {
    const t = priceBag(ids.map((id) => line(id)), 60);
    assert.equal(t.discount, t.savings.reduce((s, x) => s + x.amount, 0));
    assert.ok(t.savings.every((x) => x.amount > 0));
    assert.equal(t.subtotal - t.discount + 60, t.total);
  }
  const five = priceBag(['villain-arc', 'villain-arc', 'gravity', 'gravity', 'gravity'].map((id) => line(id)));
  assert.deepEqual([five.trios, five.pairs, five.label], [1, 1, 'Any 3 + Any 2']);
});

test('tees outside the batch are never discounted; quantity 0 or junk counts as nothing', () => {
  const icefall = { id: 'icefall', price: 899, size: 'M', qty: 2 };
  assert.equal(priceBag([icefall, line('villain-arc')]).discount, 0);
  assert.deepEqual([priceBag([line('ridge', 0)], 40).subtotal, priceBag([line('ridge', 0)], 40).total], [0, 40]);
});

test('the backend charges with this function and no other', () => {
  const server = readFileSync(new URL('../../pay/src/server.mjs', import.meta.url), 'utf8');
  assert.match(server, /import \{[^}]*\bpriceBag\b[^}]*\} from '\.\.\/\.\.\/adrenl-website\/lib\/offers\.ts'/);
  assert.doesNotMatch(server, /1899|2499/);
});
