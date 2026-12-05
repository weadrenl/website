'use client';
import { DROP, LINEUP } from '@/lib/designs';
import { Offers, TeeCard } from './Tees';

/** Air. Fire. Ice. Three cards (a swipe row with the next card peeking on a phone), the two offers under them. */
export function Lineup() {
  return (
    <section className="lineup" id="lineup" aria-labelledby="lineup-t">
      <div className="wrap">
        <h2 id="lineup-t" className="lineup-t">{LINEUP.title}</h2>
        <div className="tc-row tc-three">
          {DROP.map((t, i) => <TeeCard key={t.slug} t={t} from="lineup" eager={i === 0} />)}
        </div>
        <Offers pick="#lineup" />
      </div>
    </section>
  );
}
