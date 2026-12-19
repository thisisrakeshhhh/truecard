import type { MetadataRoute } from 'next';
import { COUNTRY_LIST } from '@/data/countries';
import { PAGE_REVIEW_DATES, type ReviewedRoute } from '@/data/reviewDates';
import {
  CATEGORY_SLUGS,
  getPublishedArticles,
  LEARN_CATEGORIES,
} from '@/lib/learn/content';
import { getPublishedWorldCountries } from '@/lib/world/regulators';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: ReviewedRoute[] = [
    '/',
    '/calculator',
    '/payoff',
    '/flow',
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
    lastModified: PAGE_REVIEW_DATES[route].lastUpdated,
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
      lastModified: PAGE_REVIEW_DATES[route].lastUpdated,
      changeFrequency: 'monthly',
      priority: 0.8,
    };
  });

  const publishedArticles = getPublishedArticles();
  const learnEntries: MetadataRoute.Sitemap =
    publishedArticles.length > 0
      ? [
          {
            url: `${SITE_URL}/learn`,
            lastModified: PAGE_REVIEW_DATES['/'].lastUpdated,
            changeFrequency: 'weekly',
            priority: 0.85,
          },
          ...LEARN_CATEGORIES.map((cat) => ({
            url: `${SITE_URL}/learn/category/${CATEGORY_SLUGS[cat]}`,
            lastModified: PAGE_REVIEW_DATES['/'].lastUpdated,
            changeFrequency: 'weekly' as const,
            priority: 0.75,
          })),
          ...publishedArticles.map((a) => ({
            url: `${SITE_URL}/learn/${a.frontmatter.slug}`,
            lastModified: a.frontmatter.updated,
            changeFrequency: 'monthly' as const,
            priority: 0.8,
          })),
        ]
      : [];

  const publishedWorld = getPublishedWorldCountries();
  const worldEntries: MetadataRoute.Sitemap =
    publishedWorld.length > 0
      ? [
          {
            url: `${SITE_URL}/regulators`,
            lastModified: PAGE_REVIEW_DATES['/'].lastUpdated,
            changeFrequency: 'monthly',
            priority: 0.85,
          },
          {
            url: `${SITE_URL}/regulators/glossary`,
            lastModified: PAGE_REVIEW_DATES['/'].lastUpdated,
            changeFrequency: 'monthly',
            priority: 0.75,
          },
          ...publishedWorld.map((entry) => ({
            url: `${SITE_URL}/regulators/${entry.data.code.toLowerCase()}`,
            lastModified: entry.data.updated,
            changeFrequency: 'monthly' as const,
            priority: 0.8,
          })),
        ]
      : [];

  return [...staticEntries, ...countryEntries, ...learnEntries, ...worldEntries];
}
