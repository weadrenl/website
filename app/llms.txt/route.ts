import { describe, getCollection } from '@/lib/batch01/api';
import { STORE_OPEN } from '@/lib/store';

export const dynamic = 'force-static';
export const revalidate = 60;
export async function GET() {
  const { items } = await getCollection();
  const tees = items.map((p) => `- [${p.name}](https://adrenl.com/tees/${p.id}): ${p.tier}; ${describe(p.id) ?? ''} INR ${p.price}.`).join('\n');
  const body = `# ADRENL Batch 01

> Twelve oversized graphic tees in 240 GSM cotton French terry. One shared edition of 500 pieces, numbered after quality control.

## Collection
${tees}

## Pages
- [Collection](https://adrenl.com/)
- [Shipping](https://adrenl.com/shipping)
- [Exchanges](https://adrenl.com/refunds)
${STORE_OPEN ? '' : '\nOnline orders are not open yet.\n'}`;
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
