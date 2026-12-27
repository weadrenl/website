import { getDesign } from '@/lib/batch01/api';
import { framesOf } from '@/lib/batch01/render';

// The pictures of one design, for stepping through its card on the home page. Asked for on the first tap, not with the page.
// The card sends the version of the gallery it was made from (`?v=`). The CDN keeps an answer for that version for a year, so a changed
// gallery is a new address and an old list is never put behind a new cover. Any other answer is not kept.
export const dynamic = 'force-dynamic';
type Ctx = { params: Promise<{ slug: string }> };
export async function GET(req: Request, { params }: Ctx) {
  const slug = (await params).slug, v = new URL(req.url).searchParams.get('v');
  const d = /^[a-z0-9-]{1,60}$/.test(slug) ? await getDesign(slug, true) : null;
  if (!d) return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
  return Response.json(framesOf(d), { headers: { 'Cache-Control': v && v === d.media ? 'public, max-age=31536000, immutable' : 'no-store' } });
}
