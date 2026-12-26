import { getCollection, getDesign } from '@/lib/batch01/api';
import { framesOf } from '@/lib/batch01/render';

// The pictures of one design, for stepping through its card on the home page. Asked for on the first tap, not with the page.
export const dynamic = 'force-static';
export const revalidate = 60;
type Ctx = { params: Promise<{ slug: string }> };
export async function generateStaticParams() { return (await getCollection()).items.map((p) => ({ slug: p.id })); }
export async function GET(_: Request, { params }: Ctx) {
  const d = await getDesign((await params).slug);
  return d ? Response.json(framesOf(d)) : new Response('Not found', { status: 404 });
}
