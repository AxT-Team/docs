import type { MetadataRoute } from 'next';
import { abs, getDocs } from '@/lib/content.mjs';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: abs('/'), changeFrequency: 'weekly', priority: 1 },
    ...getDocs().map((d) => ({
      url: abs(`/${d.id}/`),
      lastModified: d.updated,
      changeFrequency: 'weekly' as const,
      priority: d.id.includes('/') ? 0.7 : 0.9,
    })),
  ];
}
