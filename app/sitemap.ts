import type { MetadataRoute } from 'next';
import { COUNTRY_LIST } from '@/data/countries';
import { PAGE_REVIEW_DATES, type ReviewedRoute } from '@/data/reviewDates';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: ReviewedRoute[] = [
    '/',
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
    url: `${SITE_URL}${route === '/' ? '' : route}`,
    lastModified: PAGE_REVIEW_DATES[route],
    changeFrequency:
      route === '/' || route === '/calculator' ? 'weekly' : 'monthly',
    priority:
      route === '/'
        ? 1.0
        : route === '/calculator' || route === '/payoff'
          ? 0.9
          : 0.8,
  }));

  const countryEntries: MetadataRoute.Sitemap = COUNTRY_LIST.map((c) => {
    const route = `/${c.slug}` as ReviewedRoute;
    return {
      url: `${SITE_URL}${route}`,
      lastModified: PAGE_REVIEW_DATES[route],
      changeFrequency: 'monthly',
      priority: 0.8,
    };
  });

  return [...staticEntries, ...countryEntries];
}
