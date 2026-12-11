'use client';
import { usePathname } from 'next/navigation';
import { BUSINESS, waLink } from '@/lib/data';
import { teeBySlug } from '@/lib/designs';
import { track } from '@/lib/track';

/** The WhatsApp logo, one path, current colour. */
export function WaIcon({ size = 26 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="M16.04 3C8.86 3 3.04 8.8 3.04 15.96c0 2.3.6 4.53 1.75 6.5L3 29l6.72-1.76a13 13 0 0 0 6.32 1.6h.01C23.2 28.84 29 23.04 29 15.88 29 8.8 23.2 3 16.04 3zm0 23.66h-.01a10.8 10.8 0 0 1-5.5-1.5l-.4-.24-3.99 1.04 1.07-3.88-.26-.4a10.7 10.7 0 0 1-1.65-5.72c0-5.94 4.85-10.78 10.8-10.78 5.93 0 10.75 4.84 10.75 10.7 0 5.95-4.84 10.78-10.81 10.78zm5.92-8.07c-.32-.16-1.92-.95-2.22-1.06-.3-.11-.51-.16-.73.16-.21.32-.84 1.06-1.03 1.28-.19.21-.38.24-.7.08-.33-.16-1.38-.51-2.62-1.62-.97-.87-1.62-1.93-1.81-2.26-.19-.32-.02-.5.14-.66.15-.14.33-.38.49-.57.16-.19.21-.32.32-.54.11-.21.05-.4-.03-.56-.08-.16-.73-1.76-1-2.4-.26-.63-.53-.55-.73-.56h-.62c-.21 0-.56.08-.86.4-.3.32-1.13 1.1-1.13 2.7 0 1.58 1.16 3.12 1.32 3.34.16.21 2.28 3.48 5.52 4.88.77.33 1.37.53 1.84.68.77.25 1.48.21 2.03.13.62-.09 1.92-.78 2.19-1.54.27-.76.27-1.41.19-1.54-.08-.14-.3-.22-.62-.38z" />
    </svg>
  );
}

/** What the chat starts with: the tee on a tee page, a general hello elsewhere. */
function message(path: string): string {
  const m = path.match(/^\/tees\/([^/]+)/);
  const t = m ? teeBySlug(m[1]) : undefined;
  if (t) return `Hi ADRENL, I have a question about ${t.name}. (adrenl.com/tees/${t.slug})`;
  if (path.startsWith('/order') || path.startsWith('/checkout')) return 'Hi ADRENL, I need help with my order.';
  return 'Hi ADRENL, I have a question about your tees.';
}

/**
 * A round WhatsApp button at the bottom right of every shop page. It opens WhatsApp (the app on a phone, WhatsApp Web on a
 * laptop) with a message already typed. Hidden while a sheet or the bag is open, lifted above the phone "Add to bag" bar.
 */
export function WhatsAppButton() {
  const path = usePathname() || '/';
  if (!BUSINESS.whatsapp || path.startsWith('/lab') || path.startsWith('/insights')) return null;
  return (
    <a className="wa" href={waLink(message(path))} target="_blank" rel="noopener noreferrer" aria-label="Chat with ADRENL on WhatsApp"
      onClick={() => track('whatsapp_click', { page: path })}>
      <WaIcon />
      <span className="wa-l">Chat with us</span>
    </a>
  );
}
