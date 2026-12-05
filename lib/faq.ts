import { SITE } from './data';
import { DROP, DROP_LABEL } from './designs';
import { ACTIVE_OFFER, OFFERS } from './offers';

export type Faq = { q: string; a: string; aOpen?: string };
const rs = (n: number) => `Rs ${n.toLocaleString('en-IN')}`;

/** What the offer does, in one plain sentence, or '' when none runs. */
export function offerSentence(prices: Record<string, number>): string {
  if (ACTIVE_OFFER === 'set') return `All three together come as ${OFFERS.set.name} for ${rs(OFFERS.set.price)}, against ${rs(DROP.reduce((s, t) => s + (prices[t.slug] ?? t.price), 0))} bought one by one.`;
  if (ACTIVE_OFFER === 'b2g1') return 'Buy any three tees from the drop and the cheapest of them is free.';
  if (ACTIVE_OFFER === 'tier') return `Any ${OFFERS.tier.tiers.map((t) => `${t.min} tees: ${t.pct}% off`).reverse().join('. Any ')}. The discount shows as its own line at checkout.`;
  return '';
}

/**
 * The home page FAQ. Prices come from the live catalogue, so the answer never disagrees with the shop.
 * TODO(owner): confirm the cancellation answer (the same line is on /refunds).
 */
export function homeFaq(prices: Record<string, number>): Faq[] {
  const list = DROP.map((t) => `${t.name} is ${rs(prices[t.slug] ?? t.price)}`);
  const offer = offerSentence(prices);
  return [
    { q: 'What does preorder mean here?', a: `Each ${DROP_LABEL} tee is made after it is ordered, not pulled from a warehouse. The expected dispatch date is shown before you pay.` },
    { q: 'What do the tees cost?', a: `${list.slice(0, -1).join(', ')} and ${list.at(-1)}. Prices include taxes. ${offer ? `${offer} ` : ''}Nothing is crossed out and no fake discount is shown.` },
    { q: 'What if the size is wrong?', a: 'One free size exchange within 7 days of delivery. The tee must be unworn and unwashed, with its tags on. The size guide on each tee’s page is measured on the tee, not on you.' },
    { q: 'Are those the real tees?', a: 'Not yet. The pictures are design previews that show the intended fit, colours and graphics. Photos of the finished tees replace them once the sample is made.' },
    { q: 'How thick is the fabric?', a: '240 GSM French terry, 100% cotton. That is heavy for a tee, with a soft looped inside.' },
    ...(ACTIVE_OFFER !== 'none' ? [{ q: 'What if I cancel one tee from an offer?', a: 'You can cancel before dispatch. The offer is worked out again on the tees you keep, and we tell you the new total before the refund.' }] : []),
    { q: 'How do I pay?', a: `Checkout opens with the drop on ${SITE.dropLabel}. Until then nothing is charged and no order is placed.`,
      aOpen: 'Add your tees to the bag, sign in with your mobile number and add a delivery address. You then pay on Zoho Payments’ secure page with UPI, a card or another listed option. Your order shows up under Your orders the moment the payment is confirmed.' },
  ];
}
