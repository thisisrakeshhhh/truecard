export interface PageDateEntry {
  /** Date the page content was last edited (YYYY-MM-DD). */
  lastUpdated: string;
  /** Optional date of manual factual/legal review (YYYY-MM-DD), or null if not yet reviewed. */
  lastReviewed: string | null;
}

export const PAGE_REVIEW_DATES = {
  '/': { lastUpdated: '2026-12-12', lastReviewed: null },
  '/calculator': { lastUpdated: '2026-12-12', lastReviewed: null },
  '/payoff': { lastUpdated: '2026-12-10', lastReviewed: null },
  '/flow': { lastUpdated: '2026-12-11', lastReviewed: null },
  '/brain/present-bias': { lastUpdated: '2026-12-12', lastReviewed: null },
  '/us': { lastUpdated: '2026-12-12', lastReviewed: null },
  '/uk': { lastUpdated: '2026-12-12', lastReviewed: null },
  '/ca': { lastUpdated: '2026-12-12', lastReviewed: null },
  '/au': { lastUpdated: '2026-12-12', lastReviewed: null },
  '/in': { lastUpdated: '2026-12-12', lastReviewed: null },
  '/ae': { lastUpdated: '2026-12-12', lastReviewed: null },
  '/about': { lastUpdated: '2026-12-12', lastReviewed: null },
  '/editorial-policy': { lastUpdated: '2026-12-12', lastReviewed: null },
  '/corrections': { lastUpdated: '2026-12-12', lastReviewed: null },
  '/contact': { lastUpdated: '2026-12-10', lastReviewed: null },
  '/privacy-policy': { lastUpdated: '2026-12-12', lastReviewed: null },
  '/terms': { lastUpdated: '2026-12-12', lastReviewed: null },
  '/disclaimer': { lastUpdated: '2026-12-12', lastReviewed: null },
} as const satisfies Record<string, PageDateEntry>;

export type ReviewedRoute = keyof typeof PAGE_REVIEW_DATES;
