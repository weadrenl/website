'use client';
import { useEffect, useRef, useState } from 'react';
import { img } from '@/lib/assets';
import { DROP, SIZE_CHART, cm, sizeLabel, teeFront, teeThumb, type Tee } from '@/lib/designs';
import { ANY_THREE, ANY_TWO } from '@/lib/offers';
import { track } from '@/lib/track';
import { useStore } from './Store';
import { useChrome } from './Chrome';
import { Modal } from './Modal';
import { rupee } from './hooks';
import { STORE_OPEN } from '@/lib/store';

/**
 * One tee as a card: the back on a 4:5 tile, the front on hover (desktop). Element, name, price. The whole card is the link.
 * `small` is the "More from Batch 01" size.
 */
/** A number that counts up from 0 the first time it scrolls into view (straight to the value with reduced motion). */
function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    setN(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(), dur = 1300;
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / dur);
        setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{rupee(n)}</span>;
}

/** The selling price, with the crossed-out MRP and the percentage off when the tee has one. */
export function Price({ p }: { p: { price: number; mrp?: number } }) {
  if (!p.mrp || p.mrp <= p.price) return <>{rupee(p.price)}</>;
  const off = Math.round((1 - p.price / p.mrp) * 100);
  return (
    <>
      <s className="mrp"><span className="sr-only">MRP </span>{rupee(p.mrp)}</s> <span className="sp">{rupee(p.price)}</span> <em className="off">{off}% off</em>
    </>
  );
}

export function TeeCard({ t, from, eager = false, small = false }: { t: Tee; from: string; eager?: boolean; small?: boolean }) {
  const { product } = useStore();
  const p = product(t.slug);
  const front = teeFront(t);
  return (
    <a className={`tc ${small ? 'is-small' : ''}`} href={`/tees/${t.slug}`} data-track="tee_open" data-track-props={JSON.stringify({ id: t.slug, from })}>
      <figure className="frame">
        <img className="cut" src={img(teeThumb(t))} width={512} height={1024} alt={`${t.name} tee, back`} loading={eager ? 'eager' : 'lazy'} decoding="async" />
        {front && <img className="cut tc-front" src={img(front)} width={512} height={1024} alt="" loading="lazy" decoding="async" aria-hidden="true" />}
      </figure>
      <span className="tc-text">
        {!small && t.element && <span className="tc-el">{t.element}</span>}
        <b className="tc-name">{t.name}</b>
        {p && <span className="tc-price"><Price p={p} /></span>}
      </span>
    </a>
  );
}

/** The size chart: measured on the tee, first column fixed, scrolls sideways inside its own box on a phone. */
export function SizeTable({ size }: { size?: string | null }) {
  return (
    <div className="st">
      <div className="st-scroll" tabIndex={0} role="region" aria-label="Size chart, scrolls sideways">
        <table>
          <caption className="sr-only">Garment measurements for each size, in inches and centimetres</caption>
          <thead><tr><th scope="col">Size</th><th scope="col">Chest around</th><th scope="col">Chest flat</th><th scope="col">Length</th><th scope="col">Shoulder</th></tr></thead>
          <tbody>
            {SIZE_CHART.map((r) => (
              <tr key={r.size} className={size === r.size ? 'on' : ''}>
                <th scope="row">{sizeLabel(r.size)}</th>
                {[r.chest, r.half, r.length, r.shoulder].map((v, i) => <td key={i}>{v} in<small>{cm(v)} cm</small></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="st-note">Measured on the tee, not on you.</p>
    </div>
  );
}

export function SizeSheet({ open, onClose, size }: { open: boolean; onClose: () => void; size?: string | null }) {
  return (
    <Modal open={open} onClose={onClose} label="Size guide" sheet>
      <div className="guide">
        <div className="modal-top"><span className="eyebrow">Size guide</span><button className="x" onClick={onClose}>Close</button></div>
        <SizeTable size={size} />
      </div>
    </Modal>
  );
}

/** Size chips: S to 2XL, big tap targets, one choice. */
export function SizeChips({ sizes, value, onPick, label, alert = false }: { sizes: string[]; value: string | null; onPick: (s: string) => void; label: string; alert?: boolean }) {
  return (
    <div className={`chips ${alert ? 'is-alert' : ''}`} role="radiogroup" aria-label={label}>
      {sizes.map((s) => (
        <button key={s} type="button" role="radio" aria-checked={value === s} className={value === s ? 'on' : ''} onClick={() => onPick(s)}>{sizeLabel(s)}</button>
      ))}
    </div>
  );
}

/** "Any 2 for ₹1,899  ·  Any 3 for ₹2,499". '' while the store is closed. */
export function offerLine() {
  return STORE_OPEN ? [ANY_TWO, ANY_THREE].map((o) => `${o.name} for ${rupee(o.price)}`).join('  ·  ') : '';
}

/** The two offers side by side (stacked on a phone). `pick` is where "Pick" goes: the lineup on the home page. */
export function Offers({ pick }: { size?: string | null; pick: string }) {
  const { items } = useStore();
  if (!STORE_OPEN) return null;
  return (
    <section className="offers" id="offers" aria-label="Offers">
      {([[ANY_TWO, 2], [ANY_THREE, 3]] as const).map(([o, n]) => (
        <div key={o.name} className="ot" data-reveal>
          <div className="ot-pics ot-fan" aria-hidden="true">
            {items.slice(0, n).map((p) => <figure key={p.id} className="frame"><img className="cut" src={img(p.thumb)} width={512} height={1024} alt="" loading="lazy" decoding="async" /></figure>)}
          </div>
          <h2 className="ot-big">{o.name}</h2>
          <p className="ot-price"><span className="sp">{rupee(o.price)}</span></p>
          <a className="btn btn-line btn-shine" href={pick} data-track="offer_click" data-track-props={JSON.stringify({ offer: o.name })}>Pick {n}</a>
        </div>
      ))}
    </section>
  );
}
