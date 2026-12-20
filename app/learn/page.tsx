import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { LearnIndexClient } from '@/components/learn/LearnIndexClient';
import { getAllArticles, getPublishedArticles } from '@/lib/learn/content';
import { EDITORIAL_AUTHOR, SITE_NAME } from '@/lib/brand';
import { SITE_URL } from '@/lib/seo';

export function generateMetadata(): Metadata {
  const hasPublished = getPublishedArticles().length > 0;
  return {
    title: `Learn Credit Card Math, Fees & Rules — ${SITE_NAME}`,
    description:
      'Plain-language educational guides on credit card interest, minimum payments, GST/VAT on fees, forex markups, and debt payoff math.',
    alternates: { canonical: `${SITE_URL}/learn` },
    openGraph: { url: `${SITE_URL}/learn` },
    ...(hasPublished ? {} : { robots: { index: false, follow: false } }),
  };
}

export default function LearnIndexPage() {
  const articles = getAllArticles();

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 sm:py-12">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Learn',
              item: `${SITE_URL}/learn`,
            },
          ],
        }}
      />

      <Breadcrumbs items={[{ label: 'Learn' }]} />

      <div className="mb-8 max-w-2xl">
        <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] sm:text-4xl dark:text-white">
          Credit Card Guides &amp; Fee Explainers
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#524B43] sm:text-base dark:text-white/75">
          Factual, math-backed explainers by {EDITORIAL_AUTHOR} on how card
          interest, minimum payments, foreign markups, and regional taxes work.
        </p>
      </div>

      <LearnIndexClient articles={articles} />
    </div>
  );
}
