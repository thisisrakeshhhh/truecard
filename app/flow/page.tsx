import type { Metadata } from 'next';
import { Suspense } from 'react';
import { MoneyFlowClient } from '@/components/flow/MoneyFlowClient';
import { PageReviewFooter } from '@/components/layout/PageReviewFooter';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { Accordion } from '@/components/ui/Accordion';
import { AdSlot } from '@/components/ui/AdSlot';
import { RelatedLearnLinks } from '@/components/learn/RelatedLearnLinks';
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
  title: 'Credit Card Money Flow Map (Sankey) — Spend vs. Fees & Rewards',
  description:
    'Visualize where every dollar of your annual credit card spend flows: merchants, revolving interest, annual & late fees, forex markup, taxes, and rewards.',
  alternates: {
    canonical: `${SITE_URL}/flow`,
  },
  openGraph: {
    url: `${SITE_URL}/flow`,
  },
};

const flowFaqs = [
  {
    question: 'What does Leak % mean on the Money Flow Map?',
    answer:
      'Leak % divides your gross annual card charges (interest + all fees + tax) by your annual card spend. A 0% leak means you pay zero interest and zero fees; a 5% leak means 5 cents of every dollar spent goes to bank charges.',
  },
  {
    question: 'Why are Rewards shown as a separate stream?',
    answer:
      'Merchants and bank charges represent money leaving your wallet, while rewards are value returned by the card issuer. Keeping rewards as a separate stream shows both your gross leak and your net cost after rewards.',
  },
  {
    question: 'Does changing the ISO currency convert exchange rates?',
    answer:
      'No. The ISO currency selector updates the displayed currency symbol and formatting only without applying exchange-rate conversion, so you can enter your own local numbers directly.',
  },
];

export default function MoneyFlowPage() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-8 sm:py-10">
      <JsonLd
        data={[
          buildWebApplicationJsonLd({
            name: `${SITE_NAME} Credit Card Money Flow Map`,
            description: metadata.description ?? '',
            url: `${SITE_URL}/flow`,
          }),
          buildFaqJsonLd(flowFaqs),
        ]}
      />

      <Breadcrumbs items={[{ label: 'Money Flow Map' }]} />

      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] sm:text-4xl dark:text-white">
          Credit Card Money Flow Map
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#524B43] sm:text-base dark:text-white/75">
          Trace your annual card spend from merchants to interest, fees, and
          taxes—and see how much actually comes back in rewards. Last updated{' '}
          {LAST_UPDATED}.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="h-[460px] rounded-3xl border border-[#E3DACF] bg-white p-8 text-sm text-[#5C544B] dark:border-white/12 dark:bg-[#1E1A15]">
            Loading money flow map…
          </div>
        }
      >
        <MoneyFlowClient />
      </Suspense>

      <div className="my-10">
        <AdSlot variant="leaderboard" />
      </div>

      <section className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#16130F] dark:text-white">
            Flow Map FAQs
          </h2>
          <p className="mt-2 text-sm text-[#524B43] dark:text-white/70">
            How the Sankey streams and leak percentage are computed from the{' '}
            {SITE_NAME} engine.
          </p>
        </div>
        <div className="lg:col-span-8">
          <Accordion items={flowFaqs} />
        </div>
      </section>

      <RelatedLearnLinks
        articles={getPublishedArticles().filter(
          (a) => a.frontmatter.calculator === 'flow',
        )}
      />

      <PageReviewFooter
        lastUpdated={PAGE_REVIEW_DATES['/flow'].lastUpdated}
        lastReviewed={PAGE_REVIEW_DATES['/flow'].lastReviewed}
      />
    </div>
  );
}
