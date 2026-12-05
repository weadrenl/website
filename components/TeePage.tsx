'use client';
import { useEffect, useRef, useState } from 'react';
import { img } from '@/lib/assets';
import {
  CARE_COPY, DELIVERY_LINES, DESIGN_PREVIEW, DROP, DROP_LABEL, PREVIEW_NOTE, TEE_FACTS, sizeLabel, sizeLine, teeBySlug, type Tee,
} from '@/lib/designs';
import { track } from '@/lib/track';
import { labTrack } from '@/lib/labtrack';
import type { Catalog } from '@/lib/catalog';
import { StoreProvider, useStore, MAX_UNITS } from './Store';
import { ChromeProvider, Footer, NavBar, useChrome } from './Chrome';
import { OfferBlock, SizeChips, SizeSheet, SizeTable, TeeCard, useOfferLine } from './Tees';
import { CheckIcon } from './Engrave';
import { rupee } from './hooks';

export function TeePage({ slug, catalog }: { slug: string; catalog: Catalog }) {
  return (
    <StoreProvider initial={catalog}>
      <ChromeProvider>
        <NavBar />
        <TeeView t={teeBySlug(slug)!} />
        <Footer />
      </ChromeProvider>
    </StoreProvider>
  );
}

/** Swipe on a phone (dots, no arrows), all frames 4:5. The first loads at once, the rest when near. */
function Gallery({ t }: { t: Tee }) {
  const strip = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const go = (i: number) => {
    const el = strip.current?.children[i] as HTMLElement | undefined;
    if (el && strip.current) strip.current.scrollTo({ left: el.offsetLeft - strip.current.offsetLeft, behavior: 'smooth' });
  };
  return (
    <div className="tg">
      <div className="tg-strip" ref={strip} aria-label={`${t.name} pictures`} tabIndex={0}
        onScroll={(e) => { const el = e.currentTarget; setAt(Math.round(el.scrollLeft / Math.max(1, (el.firstElementChild as HTMLElement)?.offsetWidth || el.clientWidth))); }}>
        {t.images.map((p, i) => (
          <figure key={p.src} className={`frame tg-f ${p.kind === 'detail' ? 'is-detail' : ''}`} style={p.bg ? { background: p.bg } : undefined}>
            <img className={p.kind === 'model' ? 'cut' : undefined} src={img(p.src)} width={p.w} height={p.h} alt={p.alt} loading={i === 0 ? 'eager' : 'lazy'}
              {...(i === 0 ? { fetchPriority: 'high' as const } : {})} decoding="async" />
          </figure>
        ))}
      </div>
      {t.images.length > 1 && (
        <div className="tg-dots" role="group" aria-label="Choose a picture">
          {t.images.map((p, i) => (
            <button key={p.src} type="button" className={at === i ? 'on' : ''} aria-label={`Picture ${i + 1} of ${t.images.length}`} aria-current={at === i ? 'true' : undefined} onClick={() => go(i)}><i /></button>
          ))}
        </div>
      )}
      {DESIGN_PREVIEW && <p className="fine tg-note">{PREVIEW_NOTE}</p>}
    </div>
  );
}

/** The lab's heart: same picks in this browser, same anonymous event, so the count on /insights stays one count. */
function Heart({ t }: { t: Tee }) {
  const [on, setOn] = useState(false);
  useEffect(() => { try { setOn((JSON.parse(localStorage.getItem('adrenl-lab-picks') || '[]') as string[]).includes(t.slug)); } catch { /* no storage */ } }, [t.slug]);
  const tap = () => {
    const next = !on;
    setOn(next);
    try {
      const all = (JSON.parse(localStorage.getItem('adrenl-lab-picks') || '[]') as string[]).filter((x) => x !== t.slug);
      localStorage.setItem('adrenl-lab-picks', JSON.stringify(next ? [...all, t.slug] : all));
    } catch { /* this visit only */ }
    labTrack('lab_pick', { id: t.slug, on: next, where: 'tee' });
  };
  return (
    <button type="button" className={`tp-heart ${on ? 'on' : ''}`} aria-pressed={on} onClick={tap}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
      <span>{on ? 'Your pick' : 'I’d wear this'}</span>
    </button>
  );
}

function TeeView({ t }: { t: Tee }) {
  const { product, addItem, bag } = useStore();
  const { showAdded, openBag } = useChrome();
  const p = product(t.slug);
  const offerLine = useOfferLine();
  const [size, setSize] = useState<string | null>(null);
  const [warn, setWarn] = useState('');
  const [guide, setGuide] = useState(false);
  const [done, setDone] = useState(false);
  const [bar, setBar] = useState(false);
  const inline = useRef<HTMLDivElement>(null);
  const doneT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const inBag = bag.filter((x) => x.id === t.slug);
  const others = DROP.filter((x) => x.slug !== t.slug).slice(0, 2);

  useEffect(() => { track('view_item', { id: t.slug, price: p?.price ?? t.price }); }, [t.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  // The phone's sticky bar shows once the inline button has scrolled up out of view, and hides over the footer.
  useEffect(() => {
    const el = inline.current, foot = document.querySelector('footer.foot');
    if (!el) return;
    let above = false, footer = false;
    const set = () => setBar(above && !footer);
    const io = new IntersectionObserver(([e]) => { above = !e.isIntersecting && e.boundingClientRect.top < 0; set(); });
    const fo = new IntersectionObserver(([e]) => { footer = e.isIntersecting; set(); });
    io.observe(el); if (foot) fo.observe(foot);
    return () => { io.disconnect(); fo.disconnect(); };
  }, []);

  const add = () => {
    if (!p) return;
    if (!size) {
      setWarn('Pick a size first.'); track('size_warn', { id: t.slug });
      inline.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const n = addItem(p, size, 1);
    if (!n) { setWarn(`Your bag is full: one order holds up to ${MAX_UNITS} tees.`); track('bag_full', { id: t.slug }); return; }
    setWarn('');
    track('add_to_bag', { id: t.slug, size, qty: n, price: p.price });
    showAdded({ id: t.slug, size, at: Date.now() });
    setDone(true); clearTimeout(doneT.current);
    doneT.current = setTimeout(() => setDone(false), 1800);
  };
  const pickSize = (s: string) => { setSize(s); setWarn(''); track('select_size', { id: t.slug, size: s }); };
  const label = done ? 'Added to bag' : `Add to bag · ${p ? rupee(p.price) : ''}`;

  return (
    <main id="main" className="tp">
      <div className="wrap tp-grid">
        <Gallery t={t} />
        <div className="tp-buy">
          <p className="eyebrow">{t.element ? `${t.element} · ${DROP_LABEL}` : 'Earlier batch'}{p && <span className="tag">Preorder</span>}</p>
          <h1>{t.name}</h1>
          <p className="tp-hook">{t.hook}</p>
          {p ? (
            <>
              <p className="tp-price">{rupee(p.price)} <small>Prices include taxes.</small></p>
              {offerLine && <p className="tp-offer">{offerLine}</p>}
              <div className="tp-size-top"><span className="eyebrow">Size{size ? ` · ${sizeLabel(size)}` : ''}</span><button type="button" className="tlink" onClick={() => { setGuide(true); track('fit_guide', { id: t.slug }); }}>Size guide</button></div>
              <SizeChips sizes={p.sizes} value={size} onPick={pickSize} label="Size" />
              <p className="tp-size-line" aria-live="polite">{size ? sizeLine(size) : 'Measured on the tee. Pick a size to see it.'}</p>
              <p className={`warn ${warn ? 'show' : ''}`} role="alert">{warn}</p>
              <div ref={inline}>
                <button className={`btn btn-wide add-btn ${done ? 'is-done' : ''}`} onClick={add}>{done ? <><CheckIcon />Added to bag</> : label}</button>
              </div>
              {inBag.length > 0 && (
                <p className="in-bag"><span><CheckIcon />In your bag: {inBag.map((x) => `${sizeLabel(x.size)}${x.qty > 1 ? ` ×${x.qty}` : ''}`).join(', ')}</span><button className="tlink" onClick={openBag}>View bag</button></p>
              )}
              {!p.available && <p className="fine">Checkout for {t.name} opens with the drop. Your bag is saved on this device until then.</p>}
            </>
          ) : (
            <p className="tp-hold">{t.name} was the first ADRENL design. It is not part of this drop and is kept here for the record.</p>
          )}
          <Heart t={t} />
        </div>
      </div>

      <div className="wrap tp-body">
        <section className="tp-sec" aria-labelledby="story-t">
          <h2 id="story-t" className="tp-h">The story</h2>
          {t.story.map((x) => <p key={x} className="tp-story">{x}</p>)}
          <p className="tp-story">{t.frontLine}</p>
        </section>

        <section className="tp-sec" aria-labelledby="tee-t">
          <h2 id="tee-t" className="tp-h">The tee</h2>
          <dl className="tp-facts">
            <div><dt>Fabric</dt><dd>{TEE_FACTS.fabric}</dd></div>
            <div><dt>Fit</dt><dd>{TEE_FACTS.fit}</dd></div>
            <div><dt>Front</dt><dd>{TEE_FACTS.front}</dd></div>
            <div><dt>Back</dt><dd>{t.back}</dd></div>
            <div><dt>Colour</dt><dd>{TEE_FACTS.colour}</dd></div>
            <div><dt>Care</dt><dd>{CARE_COPY}</dd></div>
          </dl>
        </section>

        <section className="tp-sec" aria-labelledby="size-t" id="size-guide">
          <h2 id="size-t" className="tp-h">Size guide</h2>
          <SizeTable size={size} />
        </section>

        <section className="tp-sec" aria-labelledby="ship-t">
          <h2 id="ship-t" className="tp-h">Delivery and exchange</h2>
          <ul className="tp-ship">{DELIVERY_LINES.map((x) => <li key={x}><CheckIcon />{x}</li>)}</ul>
          <p className="tp-links"><a className="tlink" href="/shipping">Shipping and delivery</a><a className="tlink" href="/refunds">Refunds and cancellation</a></p>
        </section>

        {t.status === 'drop' && <OfferBlock size={size} />}

        {others.length > 0 && (
          <section className="tp-sec" aria-labelledby="more-t">
            <h2 id="more-t" className="tp-h">{t.status === 'drop' ? 'Other tees in the drop' : 'The tees in this drop'}</h2>
            <div className="tc-row">{(t.status === 'drop' ? others : DROP).map((x) => <TeeCard key={x.slug} t={x} from={`tee_${t.slug}`} />)}</div>
          </section>
        )}

        <section className="tp-sec" aria-labelledby="faq-t">
          <h2 id="faq-t" className="tp-h">Questions about {t.name}</h2>
          <dl className="tp-faq">{t.faq.map((f) => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}</dl>
        </section>
      </div>

      {p && (
        <div className={`tp-bar ${bar ? 'show' : ''}`} aria-hidden={!bar}>
          <p><b>{rupee(p.price)}</b><span>{t.name}{size ? ` · ${sizeLabel(size)}` : ' · pick a size'}</span></p>
          <button className="btn" tabIndex={bar ? 0 : -1} onClick={add}>{done ? 'Added' : 'Add to bag'}</button>
        </div>
      )}
      <SizeSheet open={guide} onClose={() => setGuide(false)} size={size} />
    </main>
  );
}
