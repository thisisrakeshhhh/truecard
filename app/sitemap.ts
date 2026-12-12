import type { MetadataRoute } from 'next';
import { COUNTRY_LIST } from '@/data/countries';
import { RATES } from '@/data/rates';
import { isValidIsoDate } from '@/lib/rates/rateContext';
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
    '/editorial-policy',
    '/corrections',
    '/contact',
    '/privacy-policy',
    '/terms',
    '/disclaimer',
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: LAST_UPDATED_ISO,
    changeFrequency:
      route === '' || route === '/calculator' ? 'weekly' : 'monthly',
    priority:
      route === ''
        ? 1.0
        : route === '/calculator' || route === '/payoff'
          ? 0.9
          : 0.8,
  }));

  const countryEntries: MetadataRoute.Sitemap = COUNTRY_LIST.map((c) => {
    const checkedOn = RATES[c.code].checkedOn;
    return {
      url: `${SITE_URL}/${c.slug}`,
      lastModified: isValidIsoDate(checkedOn) ? checkedOn : LAST_UPDATED_ISO,
      changeFrequency: 'monthly',
      priority: 0.8,
    };
  });

  return [...staticEntries, ...countryEntries];
}
