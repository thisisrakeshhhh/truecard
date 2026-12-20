import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { WORLD_GLOSSARY_TERMS } from '@/data/worldGlossary';
import {
  getAllWorldCountries,
  getPublishedWorldCountries,
} from '@/lib/world/regulators';
import { SITE_NAME } from '@/lib/brand';
import { SITE_URL } from '@/lib/seo';

export function generateMetadata(): Metadata {
  const hasPublished = getPublishedWorldCountries().length > 0;
  return {
    title: `Credit Card Regulatory Glossary (25 Terms) — ${SITE_NAME}`,
    description:
      'Plain-language definitions of 25 common credit card, interest rate, disclosure, and consumer-protection terms used across banking regulators.',
    alternates: { canonical: `${SITE_URL}/regulators/glossary` },
    openGraph: { url: `${SITE_URL}/regulators/glossary` },
    ...(hasPublished ? {} : { robots: { index: false, follow: false } }),
  };
}

export default function RegulatorsGlossaryPage() {
  if (getAllWorldCountries().length === 0) {
    notFound();
  }
  return (
    <div className="mx-auto max-w-4xl px-6 py-8 sm:py-12">
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'Credit Card Regulatory Glossary',
            description:
              'Plain-language definitions of 25 terms used by central banks and consumer-credit regulators.',
            url: `${SITE_URL}/regulators/glossary`,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'World Regulators Hub',
                item: `${SITE_URL}/regulators`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: 'Glossary',
                item: `${SITE_URL}/regulators/glossary`,
              },
            ],
          },
        ]}
      />

      <Breadcrumbs
        items={[
          { label: 'World Regulators Hub', href: '/regulators' },
          { label: 'Glossary' },
        ]}
      />

      <header className="mb-8 space-y-3">
        <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] sm:text-4xl dark:text-white">
          Credit Card &amp; Regulatory Glossary
        </h1>
        <p className="text-sm leading-relaxed text-[#524B43] sm:text-base dark:text-white/75">
          Twenty-five plain-language definitions for common interest, fee,
          disclosure, and dispute-resolution terms. Exact legal definitions vary
          by jurisdiction—check your card agreement and local regulator.
        </p>
      </header>

      <dl className="grid gap-4 sm:grid-cols-2">
        {WORLD_GLOSSARY_TERMS.map((item) => (
          <div
            key={item.term}
            className="rounded-2xl border border-[#E3DACF] bg-white/85 p-5 backdrop-blur-sm dark:border-white/12 dark:bg-white/[0.04]"
          >
            <dt className="font-display text-base font-semibold text-[#16130F] dark:text-white">
              {item.term}
            </dt>
            <dd className="mt-2 text-sm leading-relaxed text-[#524B43] dark:text-white/75">
              {item.definition}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/regulators"
          className="inline-flex min-h-[44px] items-center rounded-full border border-[#E3DACF] bg-white px-5 py-2.5 text-sm font-semibold text-[#16130F] hover:border-[#0D9488] dark:border-white/15 dark:bg-white/5 dark:text-white"
        >
          ← Back to World Regulators Hub
        </Link>
        <Link
          href="/calculator"
          className="inline-flex min-h-[44px] items-center rounded-full bg-[#B03A20] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#96301A]"
        >
          Open True Cost Calculator →
        </Link>
      </div>
    </div>
  );
}
