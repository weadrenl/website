import { getCollection, getDesign } from '@/lib/batch01/api';
import { designPage } from '@/lib/batch01/render';
import { MODE, html } from '@/lib/batch01/page';

// One page per design: next.config.mjs serves this at /tees/<slug>.
export const dynamic = 'force-static';
export const revalidate = 60;
type Ctx = { params: Promise<{ slug: string }> };
export async function generateStaticParams() { return (await getCollection()).items.map((p) => ({ slug: p.id })); }
export async function GET(_: Request, { params }: Ctx) {
  const d = await getDesign((await params).slug);
  return d ? html(designPage(d, MODE)) : new Response('Not found', { status: 404 });
}
