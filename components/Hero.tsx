'use client';
import { useEffect, useRef, useState } from 'react';
import { COPY, HERO_FILMS, SITE, type Film as FilmT } from '@/lib/data';
import { DROP_LABEL } from '@/lib/designs';
import { CLOSED_BADGE, STORE_OPEN } from '@/lib/store';
import { useStore } from './Store';
import { Dawn } from './Dawn';
import { RidgeEdge } from './Engrave';
import { Chars } from './Split';

/**
 * The visit's film is chosen by a tiny script in <head> (see app/layout.tsx) before the first paint and written to
 * <html data-film>. CSS then shows that film's still straight away, so the hero is never black. The film itself
 * fades in on top only once it is actually playing; if a phone blocks autoplay, the still simply stays.
 */
function filmIndex(): number {
  const v = Number(document.documentElement.dataset.film);
  return Number.isInteger(v) && v >= 0 && v < HERO_FILMS.length ? v : 0;
}

function Film({ f }: { f: FilmT }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [phone, setPhone] = useState<boolean | null>(null);
  const [lite, setLite] = useState(true);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const m = window.matchMedia('(max-width: 760px)');
    const pick = () => { setPhone(m.matches); setPlaying(false); };
    pick(); m.addEventListener('change', pick);
    // Data-saver, very slow connections and reduced motion keep the still and never download the film.
    const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setLite(Boolean(reduced || c?.saveData || (c?.effectiveType && /(^|-)2g$/.test(c.effectiveType))));
    return () => m.removeEventListener('change', pick);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.play().catch(() => { /* autoplay blocked: the still stays, no play button is ever shown */ });
  }, [phone, lite]);

  if (phone === null || lite) return null;
  const c = phone ? f.port : f.land;
  return (
    <video ref={ref} key={phone ? 'p' : 'l'} className={`film ${playing ? 'on' : ''}`} muted loop playsInline autoPlay preload="auto"
      disablePictureInPicture disableRemotePlayback aria-hidden="true" tabIndex={-1} onPlaying={() => setPlaying(true)} src={c.video} />
  );
}

export function Hero() {
  const { cat } = useStore();
  const hasFilms = HERO_FILMS.length > 0;
  const [film, setFilm] = useState<number | null>(null);
  useEffect(() => { if (hasFilms) setFilm(filmIndex()); }, [hasFilms]);
  const f = film === null ? null : HERO_FILMS[film];

  return (
    <>
    <section className="hero" id="top" aria-labelledby="hero-t">
      <div className="hero-media"><div className="hero-zoom">
        {hasFilms
          ? HERO_FILMS.map((x, i) => (
            <i key={i} className={`still still-${i}`} aria-hidden="true"
              style={{ ['--still-l' as string]: `url(${x.land.still})`, ['--still-p' as string]: `url(${x.port.still})` }} />
          ))
          : <Dawn />}
        {f && <Film f={f} />}
        </div>
        <i className="hero-shade" aria-hidden="true" />
      </div>
      <div className="wrap hero-inner">
        <p className="eyebrow hero-eyebrow" data-hero>{STORE_OPEN ? `${DROP_LABEL} · ${cat.open ? COPY.live.badge : `Opens ${SITE.dropLabel.replace(/ \d{4}$/, '')}`}` : CLOSED_BADGE}</p>
        <h1 id="hero-t" className="hero-title">
          <span className="line"><Chars text="Take the" /></span>
          <span className="line"><em><Chars text="long" /></em> <Chars text="way." /></span>
        </h1>
        <div className="hero-row" data-rise>
          <a className="btn btn-paper" href="#lineup" data-track="cta_click" data-track-props='{"cta":"hero_tees"}'>See the tees</a>
        </div>
      </div>
      <p className="hero-cap hero-cap-l" aria-hidden="true">{DROP_LABEL}</p>
      <p className="hero-cap hero-cap-r" aria-hidden="true">Above the tree line</p>
      <a className="hero-scroll" href="#lineup" aria-label="Scroll to the tees"><span>Scroll</span><i aria-hidden="true" /></a>
      <RidgeEdge className="hero-edge" />
    </section>
    <div className="hero-spec" aria-label="The tee">
      {[0, 1].map((k) => (
        <ul key={k} className="hs-track" aria-hidden={k === 1 ? true : undefined}>
          {[DROP_LABEL, ...COPY.spec, DROP_LABEL, ...COPY.spec].map((x, i) => <li key={i}>{x}</li>)}
        </ul>
      ))}
    </div>
    </>
  );
}
