'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { img } from '@/lib/assets';
import { CARE_COPY, DELIVERY_LINES, DROP, DROP_LABEL, PREVIEW_IMAGES, PREVIEW_NOTE, sizeLabel, sizeLine, teeBySlug, type Tee } from '@/lib/designs';
import { track } from '@/lib/track';
import { labTrack } from '@/lib/labtrack';
import type { Catalog } from '@/lib/catalog';
import { StoreProvider, useStore, MAX_UNITS } from './Store';
import { ChromeProvider, Footer, NavBar, useChrome } from './Chrome';
import { Offers, Price, SizeChips, SizeTable, TeeCard, offerLine } from './Tees';
import { CheckIcon } from './Engrave';
import { rupee } from './hooks';
import { LAUNCH_LINE, STORE_OPEN } from '@/lib/store';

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
      {PREVIEW_IMAGES && <p className="tg-note">{PREVIEW_NOTE}</p>}
    </div>
  );
}

/** The heart: an icon only. Same picks in this browser and same anonymous event as before, so /insights keeps one count. */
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
    <button type="button" className={`tp-heart ${on ? 'on' : ''}`} aria-pressed={on} aria-label="I’d wear this" onClick={tap}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
    </button>
  );
}

/** One accordion row: a 56 px button with plus/minus, its panel below. Closed on load. */
function Acc({ id, title, open, onToggle, children }: { id: string; title: string; open: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <div className={`acc ${open ? 'open' : ''}`} id={`acc-${id}`}>
      <h2><button type="button" id={`acc-b-${id}`} aria-expanded={open} aria-controls={`acc-p-${id}`} onClick={onToggle}><span>{title}</span><i aria-hidden="true" /></button></h2>
      <div className="acc-p" id={`acc-p-${id}`} role="region" aria-labelledby={`acc-b-${id}`}><div><div className="acc-in">{children}</div></div></div>
    </div>
  );
}

function TeeView({ t }: { t: Tee }) {
  const { product, addItem } = useStore();
  const { showAdded } = useChrome();
  const p = product(t.slug);
  const [size, setSize] = useState<string | null>(null);
  const [warn, setWarn] = useState('');
  const [done, setDone] = useState(false);
  const [bar, setBar] = useState(false);
  const [acc, setAcc] = useState<string | null>(null);
  const inline = useRef<HTMLDivElement>(null);
  const chips = useRef<HTMLDivElement>(null);
  const doneT = useRef<ReturnType<typeof setTimeout>>(undefined);
  const more = t.status === 'drop' ? DROP.filter((x) => x.slug !== t.slug) : DROP;

  useEffect(() => { track('view_item', { id: t.slug, price: p?.price ?? t.price }); }, [t.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  // The phone's sticky bar shows once the page's own button has scrolled up out of view, and hides over the footer.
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

  /** Opens one row (closing the others) and keeps it clear of the sticky bar once it has opened. */
  const toggle = (id: string, scroll = false) => {
    const next = acc === id && !scroll ? null : id;
    setAcc(next);
    if (next) {
      track('tee_detail', { id: t.slug, row: id });
      setTimeout(() => document.getElementById(`acc-${id}`)?.scrollIntoView({ behavior: 'smooth', block: scroll ? 'start' : 'nearest' }), 220);
    }
  };

  const add = () => {
    if (!p) return;
    if (!size) {
      setWarn('Pick a size'); track('size_warn', { id: t.slug });
      chips.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const n = addItem(p, size, 1);
    if (!n) { setWarn(`One order holds up to ${MAX_UNITS} tees`); track('bag_full', { id: t.slug }); return; }
    setWarn('');
    track('add_to_bag', { id: t.slug, size, qty: n, price: p.price });
    showAdded({ id: t.slug, size, at: Date.now() });
    setDone(true); clearTimeout(doneT.current);
    doneT.current = setTimeout(() => setDone(false), 1500);
  };
  const pickSize = (s: string) => { setSize(s); setWarn(''); track('select_size', { id: t.slug, size: s }); };
  const line = t.status === 'drop' ? offerLine() : '';

  return (
    <main id="main" className="tp">
      <div className="wrap tp-grid">
        <Gallery t={t} />
        <div className="tp-buy">
          <div className="tp-top">
            <p className="tp-label">{t.element ?? 'Earlier batch'}{process.env.NEXT_PUBLIC_STORE_OPEN === 'true' && p && <span className="tag">Preorder</span>}</p>
            <Heart t={t} />
          </div>
          <h1>{t.name}</h1>
          <p className="tp-hook">{t.hook}</p>
          {p ? (
            <>
              <p className="tp-price"><Price p={p} /> <small>incl. taxes</small></p>
              {line && <a className="tp-offer" href="#offers" onClick={(e) => { e.preventDefault(); document.getElementById('offers')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); track('offer_line', { id: t.slug }); }}>{line}</a>}
              {STORE_OPEN ? (
                <>
                  <div className="tp-size-top">
                    <span className="tp-label">Size</span>
                    <button type="button" className="tlink" onClick={() => { toggle('size', true); track('fit_guide', { id: t.slug }); }}>Size guide</button>
                  </div>
                  <div ref={chips}><SizeChips sizes={p.sizes} value={size} onPick={pickSize} label="Size" alert={Boolean(warn)} /></div>
                  <p className="tp-size-line" aria-live="polite">{warn ? <span className="tp-warn" role="alert">{warn}</span> : size ? sizeLine(size) : ''}</p>
                  <div ref={inline}>
                    <button className={`btn btn-wide add-btn ${done ? 'is-done' : ''}`} onClick={add}>{done ? <><CheckIcon />Added</> : <>Add to bag <i className="sep">·</i> {rupee(p.price)}</>}</button>
                  </div>
                </>
              ) : (
                <p className="tp-launch">{LAUNCH_LINE}</p>
              )}
            </>
          ) : null}
        </div>
      </div>

      <div className="wrap tp-body">
        <div className="accs">
          <Acc id="fabric" title="Fabric and fit" open={acc === 'fabric'} onToggle={() => toggle('fabric')}>
            <p>French terry, 240 GSM, 100% cotton. Oversized with a dropped shoulder.</p>
          </Acc>
          <Acc id="details" title="Details" open={acc === 'details'} onToggle={() => toggle('details')}>
            <dl className="kv">
              <div><dt>Front</dt><dd>ADRENL, blind embossed. No ink, 23 cm wide, centred.</dd></div>
              <div><dt>Back</dt><dd>{t.name[0] + t.name.slice(1).toLowerCase()}, full colour, DTF.</dd></div>
              <div><dt>Colour</dt><dd>Black.</dd></div>
              <div><dt>Care</dt><dd>{CARE_COPY}</dd></div>
            </dl>
          </Acc>
          <Acc id="size" title="Size guide" open={acc === 'size'} onToggle={() => toggle('size')}>
            <SizeTable size={size} />
          </Acc>
          <Acc id="ship" title="Delivery and exchange" open={acc === 'ship'} onToggle={() => toggle('ship')}>
            <ul className="tp-ship">{DELIVERY_LINES.map((x) => <li key={x}><CheckIcon />{x}</li>)}</ul>
            <p className="tp-links"><a className="tlink" href="/shipping">Shipping</a><a className="tlink" href="/refunds">Refunds</a></p>
          </Acc>
        </div>

        {t.status === 'drop' && <Offers size={size} pick="#more" />}

        <section className="more" id="more" aria-labelledby="more-t">
          <h2 id="more-t" className="more-t">More from {DROP_LABEL}</h2>
          <div className="tc-row tc-more">{more.map((x) => <TeeCard key={x.slug} t={x} from={`tee_${t.slug}`} small />)}</div>
        </section>
      </div>

      {p && STORE_OPEN && (
        <div className={`tp-bar ${bar ? 'show' : ''}`} aria-hidden={!bar}>
          <p><b>{rupee(p.price)}</b><span>{t.name}{size ? ` · ${sizeLabel(size)}` : ''}</span></p>
          <button className="btn" tabIndex={bar ? 0 : -1} onClick={add}>{done ? 'Added' : 'Add to bag'}</button>
        </div>
      )}
    </main>
  );
}
