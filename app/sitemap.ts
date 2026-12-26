import type { MetadataRoute } from 'next';
import { POLICIES, SITE } from '@/lib/data';
import COLLECTION from '@/lib/batch01/collection.json';
const BATCH_SLUGS = COLLECTION.items.map((p) => p.id).sort();
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE.url}/`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    ...BATCH_SLUGS.map(slug => ({ url: `${SITE.url}/tees/${slug}`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.9 })),
    ...POLICIES.map(([h]) => ({ url: `${SITE.url}${h}`, lastModified: new Date(), changeFrequency: 'yearly' as const, priority: 0.3 })),
  ];
}
