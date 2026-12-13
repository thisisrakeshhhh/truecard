import type { CountryCode } from '@/data/countries';

export const LEARN_CATEGORIES = [
  'Credit Card Traps',
  'Fees and Taxes',
  'Interest and Rates',
  'Paying Off Debt',
  'Country Guides',
] as const;

export type LearnCategory = (typeof LEARN_CATEGORIES)[number];

export const CATEGORY_SLUGS: Record<LearnCategory, string> = {
  'Credit Card Traps': 'credit-card-traps',
  'Fees and Taxes': 'fees-and-taxes',
  'Interest and Rates': 'interest-and-rates',
  'Paying Off Debt': 'paying-off-debt',
  'Country Guides': 'country-guides',
};

export function slugToCategory(slug: string): LearnCategory | undefined {
  return (Object.keys(CATEGORY_SLUGS) as LearnCategory[]).find(
    (cat) => CATEGORY_SLUGS[cat] === slug,
  );
}

export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface ArticleFrontmatter {
  title: string;
  description: string;
  slug: string;
  category: LearnCategory;
  country: 'global' | CountryCode;
  status: 'draft' | 'published';
  updated: string;
  relatedSlugs: string[];
  calculator: 'calculator' | 'payoff' | 'flow' | 'none';
  readingMinutes: number;
  faqs: ArticleFaq[];
}

export interface ArticleClaim {
  claim: string;
  sourceUrl: string;
  sourceSection: string;
  verified: boolean;
  checkedOn: string | null;
}

export interface TocHeading {
  id: string;
  text: string;
}

export interface LearnArticle {
  frontmatter: ArticleFrontmatter;
  content: string;
  claims: ArticleClaim[];
  headings: TocHeading[];
  wordCount: number;
}
