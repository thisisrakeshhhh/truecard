import { describe, expect, it } from 'vitest';
import { COUNTRY_LIST } from '@/data/countries';
import { PAGE_REVIEW_DATES, type PageDateEntry } from '@/data/reviewDates';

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
  it('has valid non-future lastUpdated and optional non-future lastReviewed dates for every route', () => {
    const allRoutes = [
      ...EXPECTED_STATIC_ROUTES,
      ...COUNTRY_LIST.map((c) => `/${c.slug}`),
    ];
    const todayIso = new Date().toISOString().slice(0, 10);

    for (const route of allRoutes) {
      const entry: PageDateEntry =
        PAGE_REVIEW_DATES[route as keyof typeof PAGE_REVIEW_DATES];
      expect(entry, `Missing date entry for ${route}`).toBeTruthy();

      expect(
        /^\d{4}-\d{2}-\d{2}$/.test(entry.lastUpdated),
        `Invalid lastUpdated ISO date for ${route}: ${entry.lastUpdated}`,
      ).toBe(true);
      expect(
        entry.lastUpdated <= todayIso,
        `Future lastUpdated date for ${route}: ${entry.lastUpdated} > ${todayIso}`,
      ).toBe(true);

      if (entry.lastReviewed !== null) {
        expect(
          /^\d{4}-\d{2}-\d{2}$/.test(entry.lastReviewed),
          `Invalid lastReviewed ISO date for ${route}: ${entry.lastReviewed}`,
        ).toBe(true);
        expect(
          entry.lastReviewed <= todayIso,
          `Future lastReviewed date for ${route}: ${entry.lastReviewed} > ${todayIso}`,
        ).toBe(true);
      }
    }
  });
});
