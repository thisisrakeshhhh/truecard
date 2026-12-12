import { describe, expect, it } from 'vitest';
import { COUNTRY_LIST } from '@/data/countries';
import { PAGE_REVIEW_DATES } from '@/data/reviewDates';

const EXPECTED_STATIC_ROUTES = [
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
] as const;

describe('PAGE_REVIEW_DATES', () => {
  it('has a valid ISO lastReviewed date (YYYY-MM-DD) for every route and none in the future', () => {
    const allRoutes = [
      ...EXPECTED_STATIC_ROUTES,
      ...COUNTRY_LIST.map((c) => `/${c.slug}`),
    ];
    const todayIso = new Date().toISOString().slice(0, 10);

    for (const route of allRoutes) {
      const value = PAGE_REVIEW_DATES[route as keyof typeof PAGE_REVIEW_DATES];
      expect(value, `Missing lastReviewed for ${route}`).toBeTruthy();
      expect(
        /^\d{4}-\d{2}-\d{2}$/.test(value),
        `Invalid ISO date format for ${route}: ${value}`,
      ).toBe(true);
      expect(
        value <= todayIso,
        `Future lastReviewed date for ${route}: ${value} > ${todayIso}`,
      ).toBe(true);
    }
  });
});
