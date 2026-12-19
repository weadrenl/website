import { DROP } from './designs';

export type Faq = { q: string; a: string };
const rs = (n: number) => `Rs ${n.toLocaleString('en-IN')}`;
const title = (s: string) => s[0] + s.slice(1).toLowerCase();
const and = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);

/** "Summit and Icefall are Rs 899, Molten is Rs 1,099", from the live prices, so the answer never disagrees with the shop. */
export function priceSentence(prices: Record<string, number>) {
  const by = new Map<number, string[]>();
  for (const t of DROP) { const p = prices[t.slug] ?? t.price; by.set(p, [...(by.get(p) ?? []), title(t.name)]); }
  return [...by.entries()].sort((a, b) => a[0] - b[0]).map(([p, names]) => `${and(names)} ${names.length > 1 ? 'are' : 'is'} ${rs(p)}`).join(', ');
}

/** The home page questions: the owner's copy deck, one sentence each. */
export function homeFaq(prices: Record<string, number>): Faq[] {
  return [
    process.env.NEXT_PUBLIC_STORE_OPEN === 'true'
      ? { q: 'What does preorder mean?', a: 'Each tee is made after you order it, and the dispatch date shows before you pay.' }
      : { q: 'When can I buy?', a: 'Batch 01 launches 15 January, 1 PM.' },
    { q: 'What do they cost?', a: `${priceSentence(prices)}, taxes included.` },
    { q: 'What if the size is wrong?', a: 'One free size exchange within 7 days, unworn and unwashed with tags on.' },
    { q: 'Are these the real tees?', a: 'Not yet. These are design previews, and photos of the finished tees follow the sample.' },
    ...(process.env.NEXT_PUBLIC_STORE_OPEN === 'true' ? [{ q: 'How do I pay?', a: 'Sign in with your phone number, add an address and pay by UPI, card or netbanking.' }] : []),
  ];
}
