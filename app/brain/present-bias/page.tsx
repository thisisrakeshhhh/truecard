import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PresentBiasClient } from '@/components/brain/PresentBiasClient';
import { PageReviewFooter } from '@/components/layout/PageReviewFooter';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { AdSlot } from '@/components/ui/AdSlot';
import { PAGE_REVIEW_DATES } from '@/data/reviewDates';
import { SITE_NAME } from '@/lib/brand';
import {
  buildFaqJsonLd,
  buildWebApplicationJsonLd,
  LAST_UPDATED,
  SITE_URL,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Present Bias Demo — Implied Annual Rate vs. Credit Card APR',
  description:
    'Interactive timing-choice demo comparing the implied annual rate of waiting for money against your credit card APR and a typical savings rate.',
  robots: {
    index: false,
    follow: false,
  },
  alternates: {
    canonical: `${SITE_URL}/brain/present-bias`,
  },
  openGraph: {
    url: `${SITE_URL}/brain/present-bias`,
  },
};

const presentBiasFaqs = [
  {
    question: 'How is the implied annual rate calculated?',
    answer:
      'For each pair comparing an amount now against a larger amount after N months, the compound annualized rate is calculated as ((later / now)^(12 / months) - 1) × 100.',
  },
  {
    question: 'Does this demo store my answers or diagnose my habits?',
    answer:
      'No. All choices run locally in your browser with zero storage, and the results simply express the mathematical rate implied by the choices you selected.',
  },
];

export default function PresentBiasPage() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-8 sm:py-10">
      <JsonLd
        data={[
          buildWebApplicationJsonLd({
            name: `${SITE_NAME} Present Bias Interactive Demo`,
            description: metadata.description ?? '',
            url: `${SITE_URL}/brain/present-bias`,
          }),
          buildFaqJsonLd(presentBiasFaqs),
        ]}
      />

      <Breadcrumbs
        items={[
          { label: 'Interactive Demos' },
          { label: 'Present Bias Demo' },
        ]}
      />

      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] sm:text-4xl dark:text-white">
          Present Bias Timing Demo
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#524B43] sm:text-base dark:text-white/75">
          Five quick hypothetical choices between receiving money today or more
          later—converted to compound annualized rates and compared against your
          credit card APR. Last updated {LAST_UPDATED}.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-96 rounded-3xl border border-[#E3DACF] bg-white p-8 text-sm text-[#5C544B] dark:border-white/12 dark:bg-[#1E1A15]">
            Loading interactive demo…
          </div>
        }
      >
        <PresentBiasClient />
      </Suspense>

      <div className="mt-10">
        <AdSlot variant="leaderboard" />
      </div>

      <PageReviewFooter
        lastUpdated={PAGE_REVIEW_DATES['/brain/present-bias'].lastUpdated}
        lastReviewed={PAGE_REVIEW_DATES['/brain/present-bias'].lastReviewed}
      />
    </div>
  );
}
