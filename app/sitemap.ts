import type { MetadataRoute } from 'next';
import { COUNTRY_LIST } from '@/data/countries';
import { LAST_UPDATED_ISO, SITE_URL } from '@/lib/seo';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    '',
    '/calculator',
    '/payoff',
    '/flow',
    '/brain/present-bias',
    '/about',
    '/contact',
    '/privacy-policy',
    '/terms',
    '/disclaimer',
  ];

  const countryRoutes = COUNTRY_LIST.map((c) => `/${c.slug}`);

  return [...staticRoutes, ...countryRoutes].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: LAST_UPDATED_ISO,
    changeFrequency: route === '' || route === '/calculator' ? 'weekly' : 'monthly',
    priority: route === '' ? 1.0 : route === '/calculator' || route === '/payoff' ? 0.9 : 0.8,
  }));
}
