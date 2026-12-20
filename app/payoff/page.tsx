import type { Metadata } from 'next';
import Link from 'next/link';
import { PayoffCalculator } from '@/components/calculator/PayoffCalculator';
import { PageReviewFooter } from '@/components/layout/PageReviewFooter';
import { ToolGuideSection } from '@/components/content/ToolGuideSection';
import { RelatedLearnLinks } from '@/components/learn/RelatedLearnLinks';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { US_CONFIG } from '@/data/countries';
import { PAGE_REVIEW_DATES } from '@/data/reviewDates';
import { getPublishedArticles } from '@/lib/learn/content';
import { SITE_NAME } from '@/lib/brand';
import {
  buildFaqJsonLd,
  buildWebApplicationJsonLd,
  LAST_UPDATED,
  SITE_URL,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Credit Card Payoff Calculator (2026) — Months, Interest & Extra Payment',
  description:
    'Simulate month-by-month credit card payoff, view your balance-over-time curve, and see exactly how much interest an extra monthly payment saves you.',
  alternates: {
    canonical: `${SITE_URL}/payoff`,
  },
  openGraph: {
    url: `${SITE_URL}/payoff`,
  },
};

const payoffFaqs = [
  {
    question: 'How does the credit card payoff simulation work?',
    answer:
      'Each month, the simulator multiplies your remaining balance by APR ÷ 12 to compute interest, subtracts that from your monthly payment to find principal paid, and repeats until your balance reaches zero.',
  },
  {
    question: 'Why do I get a warning when my payment is too low?',
    answer:
      'If your monthly payment is less than or equal to the first month’s interest charge, your balance never shrinks (or grows each month). Increasing your payment above monthly interest is required to pay off the debt.',
  },
  {
    question: 'How much difference does an extra $50 or $100 per month make?',
    answer:
      'Because 100% of an extra monthly payment goes directly toward principal, it reduces next month’s interest charge and compounds your progress—often cutting payoff time by years.',
  },
  {
    question: 'Should I use the Avalanche or Snowball method for multiple cards?',
    answer:
      'Mathematically, paying minimums on all cards and putting extra money toward the highest-APR card (Debt Avalanche) saves the most interest. Paying the smallest balance first (Debt Snowball) can build momentum.',
  },
  {
    question: 'Does a 0% balance transfer card help pay off debt faster?',
    answer:
      'Yes, provided the balance transfer fee (typically 3%–5%) is smaller than the interest you would otherwise pay, and you clear the balance before the promotional period ends.',
  },
  {
    question: 'Can I continue using the card while paying it down?',
    answer:
      'Adding new purchases increases your balance and typically accrues immediate interest when you are carrying a balance. Pause new spending on the card until it is paid in full.',
  },
];

export default function PayoffPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd
        data={[
          buildWebApplicationJsonLd({
            name: `${SITE_NAME} Credit Card Payoff Calculator`,
            description: metadata.description ?? '',
            url: `${SITE_URL}/payoff`,
          }),
          buildFaqJsonLd(payoffFaqs),
        ]}
      />

      <Breadcrumbs items={[{ label: 'Payoff Calculator' }]} />

      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] sm:text-4xl dark:text-white">
            Credit Card Payoff Calculator
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#6B635A] sm:text-base dark:text-white/70">
            See your exact debt-free timeline, total interest cost, and how
            much faster you finish by adding a small extra payment each month.
          </p>
        </div>
        <Link
          href="/calculator"
          className="text-sm font-semibold text-[#B03A20] hover:underline dark:text-[#E9876C]"
        >
          Check your card’s True Cost →
        </Link>
      </div>

      <PayoffCalculator country={US_CONFIG} />

      <ToolGuideSection
        howItWorks={[
          'Credit card interest compounds against you when you pay slowly. Every month, your issuer charges roughly (APR ÷ 12) on your remaining balance before any of your payment reduces the principal.',
          'Our payoff engine simulates every month individually up to 50 years, showing your exact payoff month, cumulative interest paid, and a side-by-side comparison curve when you add an extra monthly amount.',
        ]}
        workedExample={{
          title: '$6,500 Balance at 22.8% APR',
          scenario:
            'Paying $220/month vs. adding $75/month extra ($295/month total) on a $6,500 balance at 22.8% APR.',
          lines: [
            { label: 'First Month Interest ($6,500 × 1.9%)', value: '$123.50' },
            { label: 'Payoff Time at $220/mo', value: '44 months' },
            { label: 'Total Interest at $220/mo', value: '$3,167' },
            { label: 'Payoff Time at $295/mo (+$75)', value: '29 months' },
            { label: 'Total Interest at $295/mo', value: '$1,981' },
            { label: 'Interest Saved with +$75/mo', value: '$1,186 saved' },
          ],
          takeaway:
            'Adding just $75/month cuts 15 months off the repayment timeline and saves $1,186 in interest.',
        }}
        tips={[
          'Always pay more than the first month’s interest—minimum payments often barely touch principal.',
          'Put windfalls (tax refunds, bonuses) directly toward your highest-APR balance.',
          'Call your issuer to ask for a lower APR or consider a 0% balance transfer if you have strong credit.',
          'Switch recurring subscriptions to a debit card while paying down revolving debt so new charges do not accrue immediate interest.',
        ]}
        faqs={payoffFaqs}
        lastUpdated={PAGE_REVIEW_DATES['/payoff'].lastUpdated}
      />

      <RelatedLearnLinks
        articles={getPublishedArticles().filter(
          (a) => a.frontmatter.calculator === 'payoff',
        )}
      />

      <PageReviewFooter
        lastUpdated={PAGE_REVIEW_DATES['/payoff'].lastUpdated}
        lastReviewed={PAGE_REVIEW_DATES['/payoff'].lastReviewed}
      />
    </div>
  );
}
