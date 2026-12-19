import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { STORE_OPEN } from '@/lib/store';
import { getCatalog } from '@/lib/catalog';
import { StoreProvider } from '@/components/Store';
import { CheckoutPage } from '@/components/CheckoutPage';

// Per-customer and transactional: never indexed.
export const metadata: Metadata = { title: 'Checkout | ADRENL', robots: { index: false, follow: false } };

export default async function Page() {
  // Server side: while the store is closed there is no checkout to render, only a 404.
  if (!STORE_OPEN) notFound();
  return (
    <StoreProvider initial={await getCatalog()}>
      <CheckoutPage />
    </StoreProvider>
  );
}
