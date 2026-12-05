'use client';
import { useState } from 'react';
import { COPY, QUOTES, SITE } from '@/lib/data';
import { CARE_COPY, DROP, DROP_LABEL, TEE_FACTS } from '@/lib/designs';
import { fromPrice } from '@/lib/catalog';
import type { Faq as FaqT } from '@/lib/faq';
import { useStore } from './Store';
import { track } from '@/lib/track';
import { Contours, RoutePath, TeeDrawing } from './Engrave';
import { SizeSheet } from './Tees';
import { pad, rupee, useCountdown } from './hooks';

/** One fabric and fit block for every tee in the drop; the details per tee live on each tee's page. */
export function Build() {
  const [guide, setGuide] = useState(false);
  return (
    <section className="build" id="build" aria-labelledby="build-t">
      <div className="wrap build-grid">
        <div className="build-copy">
          <header className="sh">
            <p className="eyebrow">{COPY.build.eyebrow}</p>
            <h2 id="build-t">{COPY.build.title}</h2>
            <p className="sub">{COPY.build.sub}</p>
          </header>
          <ul className="facts">
            {COPY.build.facts.map((x, i) => (
              <li key={x.h} data-reveal><span className="fact-n">{pad(i + 1)}</span><b>{x.h}</b><p>{x.p}</p></li>
            ))}
          </ul>
          <dl className="tp-facts build-facts">
            <div><dt>Fabric</dt><dd>{TEE_FACTS.fabric}</dd></div>
            <div><dt>Fit</dt><dd>{TEE_FACTS.fit} <button type="button" className="tlink" onClick={() => { setGuide(true); track('fit_guide', { from: 'home' }); }}>Size guide</button></dd></div>
            <div><dt>Front</dt><dd>{TEE_FACTS.front}</dd></div>
            <div><dt>Care</dt><dd>{CARE_COPY}</dd></div>
          </dl>
          <p className="build-links">{DROP.map((t) => <a key={t.slug} className="tlink" href={`/tees/${t.slug}`}>{t.name}</a>)}</p>
        </div>
        <div className="build-draw" data-draw><TeeDrawing /></div>
      </div>
      <SizeSheet open={guide} onClose={() => setGuide(false)} />
    </section>
  );
}

/** An .ics file for the drop date, made in the browser. */
function icsHref() {
  const now = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const day = SITE.dropISO.slice(0, 10).replace(/-/g, '');
  const next = new Date(new Date(SITE.dropISO).getTime() + 864e5).toISOString().slice(0, 10).replace(/-/g, '');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ADRENL//Drop//EN', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    'UID:drop@adrenl.com', `DTSTAMP:${now}`, `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${next}`,
    `SUMMARY:ADRENL ${DROP_LABEL} opens`, `DESCRIPTION:Preorder opens at ${SITE.url}.`, `URL:${SITE.url}`,
    'BEGIN:VALARM', 'TRIGGER:-PT12H', 'ACTION:DISPLAY', `DESCRIPTION:ADRENL ${DROP_LABEL} opens tomorrow`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  return URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
}

/** Where the drop stands. One source: the shop backend's open switch, so the hero pill and this section always agree. */
export function Drop() {
  const { cat } = useStore();
  const t = useCountdown(SITE.dropISO);
  const open = cat.open || Boolean(t?.done);
  const cells: [number | null, string][] = [[t?.d ?? null, 'Days'], [t?.h ?? null, 'Hours'], [t?.m ?? null, 'Minutes'], [t?.s ?? null, 'Seconds']];
  const steps = open
    ? [
      { t: 'Now', h: 'Preorder open', p: `From ${rupee(fromPrice(cat))} a tee. Made after you order.` },
      { t: 'Before you pay', h: 'Dispatch date', p: 'The expected dispatch date is shown at checkout.' },
      { t: 'After dispatch', h: 'Delivery', p: '3 to 7 working days, with tracking.' },
    ]
    : [
      { t: 'Now', h: 'Design preview', p: 'Three tees drawn. Samples next.' },
      { t: SITE.dropLabel, h: `${DROP_LABEL} opens`, p: `From ${rupee(fromPrice(cat))} a tee.` },
      { t: 'After you order', h: 'Made for you', p: 'The expected dispatch date is shown before you pay.' },
    ];
  const addToCalendar = () => {
    const a = document.createElement('a');
    a.href = icsHref(); a.download = 'adrenl-drop.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  return (
    <section className="drop" id="drop" aria-labelledby="drop-t">
      <Contours className="drop-topo" seed={11} rings={12} />
      <div className="wrap">
        <header className="sh">
          <p className="eyebrow">{COPY.drop.eyebrow}</p>
          <h2 id="drop-t">{open ? <>{DROP_LABEL} <em>preorder is open.</em></> : <>{DROP_LABEL} opens <em>{SITE.dropLabel.replace(/ \d{4}$/, '')}.</em></>}</h2>
        </header>
        {!open && (
          <div className="count" role="timer" aria-label={`Time until ${SITE.dropLabel}`}>
            {cells.map(([v, l]) => <div key={l}><b>{v === null ? '--' : pad(v)}</b><span>{l}</span></div>)}
          </div>
        )}
        <div className="drop-route" data-route>
          <RoutePath />
          <ol>
            {steps.map((s, i) => <li key={s.h} className={i === (open ? 0 : 1) ? 'is-hot' : ''}><i /><span>{s.t}</span><b>{s.h}</b><p>{s.p}</p></li>)}
          </ol>
        </div>
        <div className="drop-foot">
          {!open && <p>{COPY.drop.note}</p>}
          <div className="drop-actions">
            {!open && <button className="btn btn-paper" onClick={addToCalendar} data-track="calendar_add">Add to calendar</button>}
            <a className="tlink" href="#lineup">See the tees</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Voices() {
  if (QUOTES.length === 0) return null;
  return (
    <section className="voices" id="voices" aria-labelledby="voices-t">
      <div className="wrap">
        <header className="sh"><p className="eyebrow">From the first people to see them</p><h2 id="voices-t">In their words.</h2></header>
        <div className="quotes">
          {QUOTES.map((q, i) => (
            <figure key={i} className="quote" data-reveal><blockquote>{q.text}</blockquote><figcaption>{q.name}{q.context ? ` · ${q.context}` : ''}</figcaption></figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq({ faq }: { faq: FaqT[] }) {
  const { cat } = useStore();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="faq" id="faq" aria-labelledby="faq-t">
      <div className="wrap faq-grid">
        <header className="sh">
          <p className="eyebrow">Good to know</p>
          <h2 id="faq-t">Straight answers.</h2>
          <p className="sub">What we know for sure about {DROP_LABEL}, and what we are still confirming.</p>
        </header>
        <div className="faq-list">
          {faq.map((x, i) => (
            <div key={x.q} className={`faq-item ${open === i ? 'open' : ''}`}>
              <h3><button aria-expanded={open === i} aria-controls={`faq-${i}`} id={`faq-b-${i}`} onClick={() => { setOpen(open === i ? null : i); if (open !== i) track('faq_open', { q: i }); }}><span>{x.q}</span><i aria-hidden="true" /></button></h3>
              <div className="faq-a" id={`faq-${i}`} role="region" aria-labelledby={`faq-b-${i}`}><div><p>{(cat.open && x.aOpen) || x.a}</p></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
