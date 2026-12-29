import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site';
import { listAllSlugs } from '@/lib/docs-content';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await listAllSlugs();
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${SITE_URL}/docs`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    ...slugs.map((slug) => ({
      url: `${SITE_URL}/docs/${slug}`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];
}
