'use client';
import { useEffect, useRef, useState } from 'react';
import { setupGsap } from '@/lib/gsap';
import { teeBySlug } from '@/lib/designs';
import type { Catalog } from '@/lib/catalog';
import type { Faq as FaqT } from '@/lib/faq';
import { Hero } from './Hero';
import { Story } from './Story';
import { Lineup } from './Lineup';
import { StoreProvider } from './Store';
import { ChromeProvider, Footer, NavBar, useChrome } from './Chrome';
import { DropStrip, Faq } from './Sections';
import { track } from '@/lib/track';

export default function Site({ catalog, faq }: { catalog: Catalog; faq: FaqT[] }) {
  return <StoreProvider initial={catalog}><ChromeProvider><Page faq={faq} /></ChromeProvider></StoreProvider>;
}

function Page({ faq }: { faq: FaqT[] }) {
  const root = useRef<HTMLDivElement>(null);
  const { openBag } = useChrome();
  const [loaded, setLoaded] = useState(false);

  // How far down the page each visit gets (once per section).
  useEffect(() => {
    const seen = new Set<string>();
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      const id = (e.target as HTMLElement).id || 'footer';
      if (e.isIntersecting && !seen.has(id)) { seen.add(id); track('section_view', { section: id }); }
    }), { threshold: 0.35 });
    document.querySelectorAll('main section[id], footer.foot').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // "Try again" from the order page lands on /?bag=open: open the bag (still saved) and tidy the address bar.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get('bag') !== 'open') return;
    openBag();
    history.replaceState(null, '', window.location.pathname + window.location.hash);
  }, []);

  // Older links to one tee (/?tee=ridge#shop, from the trial room or Instagram): that tee's own page now, or the lineup.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('tee');
    if (!id) return;
    const u = new URL(window.location.href);
    u.searchParams.delete('tee');
    if (teeBySlug(id)) window.location.replace(`/tees/${id}${u.search}`);
    else document.getElementById('lineup')?.scrollIntoView();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The header is clear over the hero and fades to solid paper after 40 px of scroll.
  useEffect(() => {
    const nav = document.querySelector('.nav');
    const update = () => {
      const solid = window.scrollY > 40;
      nav?.classList.toggle('on-dark', !solid);
      nav?.classList.toggle('is-scrolled', solid);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    const { gsap, ScrollTrigger } = setupGsap();
    const html = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { html.dataset.motion = 'off'; html.classList.remove('intro'); setLoaded(true); return; }
    html.dataset.motion = 'on';

    // Re-measure scroll positions when the page height changes (late images, fonts).
    let lastH = 0, rt: ReturnType<typeof setTimeout> | undefined;
    const ro = new ResizeObserver(() => {
      const h = document.documentElement.scrollHeight;
      if (Math.abs(h - lastH) < 2) return;
      lastH = h; clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 180);
    });
    ro.observe(document.body);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    const ctx = gsap.context(() => {
      // The page arrives with the hero text held back by the `intro` class (set in <head> before first paint).
      // Take over that starting state, drop the class, then let the text rise in. No loading screen.
      gsap.set('.hero-title .ci', { y: 0, yPercent: 110 }); // y: 0 clears the px offset GSAP reads from the CSS hold
      gsap.set('[data-hero]', { y: 18, opacity: 0 });
      gsap.set('[data-rise]', { y: 18 }); // the lead is the page's main content: it paints at once and only slides
      html.classList.remove('intro');
      const intro = gsap.timeline({ onComplete: () => { setLoaded(true); ScrollTrigger.refresh(); } });
      intro
        .to('.hero-title .ci', { yPercent: 0, duration: 1, ease: 'expo.out', stagger: 0.022 }, 0.05)
        .to('[data-hero]', { y: 0, opacity: 1, duration: 0.8, stagger: 0.07, ease: 'power3.out' }, 0.35)
        .to('[data-rise]', { y: 0, duration: 0.9, ease: 'power3.out' }, 0.3);

      gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el, i) => {
        gsap.fromTo(el, { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out', delay: (i % 4) * 0.06, scrollTrigger: { trigger: el, start: 'top 96%', once: true } });
      });
      gsap.utils.toArray<HTMLElement>('.sh').forEach((el) => {
        gsap.from(el.children, { y: 22, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 94%', once: true } });
      });
    }, root);

    return () => {
      ctx.revert();
      ro.disconnect(); clearTimeout(rt);
    };
  }, []);

  return (
    <div ref={root} className={`site ${loaded ? 'is-loaded' : ''}`}>
      <NavBar home />
      <main id="main">
        <Hero />
        <Story />
        <Lineup />
        <DropStrip />
        <Faq faq={faq} />
      </main>
      <Footer />
    </div>
  );
}
