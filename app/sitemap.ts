import type { MetadataRoute } from 'next';
import { POLICIES, SITE } from '@/lib/data';
import { TEES } from '@/lib/designs';
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE.url}/`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    ...TEES.map((t) => ({ url: `${SITE.url}/tees/${t.slug}`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: t.status === 'drop' ? 0.9 : 0.4 })),
    { url: `${SITE.url}/try`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.6 },
    ...POLICIES.map(([h]) => ({ url: `${SITE.url}${h}`, lastModified: new Date(), changeFrequency: 'yearly' as const, priority: 0.3 })),
  ];
}
