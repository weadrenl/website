import type { MetadataRoute } from 'next';
import { POLICIES, SITE } from '@/lib/data';
const BATCH_SLUGS = ['air', 'before-city-wakes', 'explore', 'gravity', 'long-way-club', 'molten', 'ridge', 'risk', 'still-moving', 'summit', 'villain-arc', 'win-in-silence'];
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE.url}/`, lastModified: new Date(), changeFrequency: 'weekly', priority: 1 },
    ...BATCH_SLUGS.map(slug => ({ url: `${SITE.url}/tees/${slug}`, lastModified: new Date(), changeFrequency: 'weekly' as const, priority: 0.9 })),
    ...POLICIES.map(([h]) => ({ url: `${SITE.url}${h}`, lastModified: new Date(), changeFrequency: 'yearly' as const, priority: 0.3 })),
  ];
}
