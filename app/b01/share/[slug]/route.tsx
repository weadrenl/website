import { ImageResponse } from 'next/og';
import { getCollection, getDesign } from '@/lib/batch01/api';
import { shareCard } from '@/lib/batch01/render';
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const money = (n: number) => 'INR ' + n.toLocaleString('en-IN');

async function coverData(url: string) {
  // Only approved site asset paths; no arbitrary fetched URLs.
  if (!/^\/img\/[a-zA-Z0-9._/-]+$/.test(url) || url.includes('..')) throw new Error('Unknown image host');
  let bytes: Buffer;
  try { bytes = await readFile(path.join(process.cwd(), 'public', url)); }
  catch {
    const r = await fetch('https://adrenl.com' + url, {signal: AbortSignal.timeout(5000)});
    if (!r.ok) throw new Error('Cover unavailable');
    bytes = Buffer.from(await r.arrayBuffer());
  }
  return 'data:image/jpeg;base64,' + (await sharp(bytes).resize(640,630,{fit:'cover',position:'attention'}).jpeg({quality:84}).toBuffer()).toString('base64');
}

export async function GET(_: Request, {params}: {params: Promise<{slug:string}>}) {
  const {slug: pathSlug} = await params;
  const jpeg = pathSlug.endsWith('.jpg');
  const slug = jpeg ? pathSlug.slice(0, -4) : pathSlug;
  if (!/^[a-z0-9-]+$/.test(slug)) return new Response('Not found',{status:404});
  const [d, collection] = await Promise.all([getDesign(slug),getCollection()]);
  const card = collection.items.find(p=>p.id===slug);
  if (!d || !card) return new Response('Not found',{status:404});
  const s = shareCard(d,card);
  let image: string;
  try { image = await coverData(s.cover.url); }
  catch { return new Response('Image unavailable',{status:503,headers:{'Cache-Control':'no-store'}}); }
  const cardImage = new ImageResponse(
    <div style={{width:1200,height:630,display:'flex',background:'#efede4',color:'#1c231c'}}>
      <div style={{width:560,height:630,display:'flex',flexDirection:'column',justifyContent:'center',padding:'58px 46px'}}>
        <div style={{fontSize:29,letterSpacing:6,marginBottom:46}}>ADRENL</div>
        <div style={{display:'flex',fontSize:23,color:'#596352',marginBottom:14}}>Batch 01 · {d.tier}</div>
        <div style={{fontSize:s.name.length>20?50:63,lineHeight:1.05,fontWeight:700,marginBottom:22}}>{s.name}</div>
        <div style={{fontSize:25,color:'#596352',marginBottom:32}}>240 GSM • Oversized fit</div>
        <div style={{display:'flex',alignItems:'center',gap:22}}>
          <span style={{fontSize:41,fontWeight:700}}>{money(s.price)}</span>
          {s.mrp>s.price ? <div style={{display:'flex',flexDirection:'column',color:'#646b60',fontSize:17}}>MRP<span style={{fontSize:23,textDecoration:'line-through'}}>{money(s.mrp)}</span></div> : null}
        </div>
        <div style={{fontSize:21,marginTop:30,color:'#596352'}}>adrenl.com</div>
      </div>
      <img alt={s.cover.alt} src={image} width={640} height={630} style={{objectFit:'cover'}}/>
    </div>, {width:1200,height:630,headers:{'Cache-Control':'public, max-age=60, s-maxage=60, stale-while-revalidate=60'}}
  );
  // Keep the original PNG URL working for previously shared pages. New cards use a small, conventional JPEG URL.
  if (!jpeg) return cardImage;
  const bytes = await sharp(Buffer.from(await cardImage.arrayBuffer())).jpeg({quality:82, mozjpeg:true}).toBuffer();
  return new Response(new Uint8Array(bytes), { headers: {'Content-Type':'image/jpeg','Cache-Control':'public, max-age=60, s-maxage=60, stale-while-revalidate=60'} });
}
