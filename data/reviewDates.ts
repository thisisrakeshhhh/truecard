/**
 * Per-page last reviewed ISO dates (YYYY-MM-DD).
 * Used for both visible "Last reviewed: <date>" footers and sitemap.xml lastmod.
 */
export const PAGE_REVIEW_DATES = {
  '/': '2026-12-12',
  '/calculator': '2026-12-12',
  '/payoff': '2026-12-10',
  '/flow': '2026-12-11',
  '/brain/present-bias': '2026-12-12',
  '/us': '2026-12-12',
  '/uk': '2026-12-12',
  '/ca': '2026-12-12',
  '/au': '2026-12-12',
  '/in': '2026-12-12',
  '/ae': '2026-12-12',
  '/about': '2026-12-12',
  '/editorial-policy': '2026-12-12',
  '/corrections': '2026-12-12',
  '/contact': '2026-12-10',
  '/privacy-policy': '2026-12-12',
  '/terms': '2026-12-12',
  '/disclaimer': '2026-12-12',
} as const;

export type ReviewedRoute = keyof typeof PAGE_REVIEW_DATES;
