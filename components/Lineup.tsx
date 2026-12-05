'use client';
import { DROP, DROP_LABEL, LINEUP } from '@/lib/designs';
import { OfferBlock, TeeCard } from './Tees';

/** The drop on the home page: Air. Fire. Ice. Three cards, each opens its tee's page; the offer under them. */
export function Lineup() {
  return (
    <section className="lineup" id="lineup" aria-labelledby="lineup-t">
      <div className="wrap">
        <header className="sh">
          <p className="eyebrow">{DROP_LABEL}</p>
          <h2 id="lineup-t">{LINEUP.title}</h2>
          <p className="sub">{LINEUP.body}</p>
        </header>
        <div className="tc-row tc-three">
          {DROP.map((t, i) => <TeeCard key={t.slug} t={t} from="lineup" eager={i === 0} />)}
        </div>
        <OfferBlock />
      </div>
    </section>
  );
}
