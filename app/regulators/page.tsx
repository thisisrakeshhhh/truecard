import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { RegulatorsHubClient } from '@/components/world/RegulatorsHubClient';
import {
  getAllWorldCountries,
  getPublishedWorldCountries,
} from '@/lib/world/regulators';
import { SITE_NAME } from '@/lib/brand';
import { SITE_URL } from '@/lib/seo';

export function generateMetadata(): Metadata {
  const hasPublished = getPublishedWorldCountries().length > 0;
  return {
    title: `World Credit Card Regulators Hub — ${SITE_NAME}`,
    description:
      'Find central banks, consumer-credit regulators, disclosure laws, and official complaint routes for credit cards across major jurisdictions.',
    alternates: { canonical: `${SITE_URL}/regulators` },
    openGraph: { url: `${SITE_URL}/regulators` },
    ...(hasPublished ? {} : { robots: { index: false, follow: false } }),
  };
}

export default function RegulatorsHubPage() {
  const entries = getAllWorldCountries();
  if (entries.length === 0) {
    notFound();
  }
  const countries = entries.map((e) => e.data);

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 sm:py-12">
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'World Credit Card Regulators Hub',
            description:
              'Educational directory of central banks, consumer-credit regulators, key disclosure laws, and official complaint bodies.',
            url: `${SITE_URL}/regulators`,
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
            ],
          },
        ]}
      />

      <Breadcrumbs items={[{ label: 'World Regulators Hub' }]} />

      <div className="mb-8 grid items-center gap-6 rounded-3xl border border-[#E3DACF] bg-white/85 p-6 backdrop-blur-sm sm:p-8 lg:grid-cols-12 dark:border-white/12 dark:bg-white/[0.04]">
        <div className="space-y-3 lg:col-span-8">
          <span className="inline-flex items-center rounded-full border border-[#0D9488]/30 bg-[#0D9488]/10 px-3 py-1 text-xs font-semibold text-[#115E59] dark:border-[#2DD4BF]/30 dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]">
            Educational Institutional Directory
          </span>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] sm:text-4xl dark:text-white">
            World Credit Card Regulators Hub
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-[#524B43] sm:text-base dark:text-white/75">
            See which central bank sets the policy rate, which authority
            supervises credit cards and consumer loans, and where to file an
            official complaint in major jurisdictions.
          </p>
        </div>

        {/* Lightweight inline SVG region illustration (zero external images) */}
        <div className="hidden justify-end lg:col-span-4 lg:flex" aria-hidden="true">
          <svg
            viewBox="0 0 220 120"
            className="h-28 w-52 text-[#0D9488] dark:text-[#2DD4BF]"
            fill="none"
          >
            <rect
              x="8"
              y="8"
              width="204"
              height="104"
              rx="18"
              stroke="currentColor"
              strokeOpacity="0.25"
              strokeWidth="1.5"
            />
            <circle cx="52" cy="54" r="18" fill="currentColor" fillOpacity="0.14" />
            <circle cx="110" cy="46" r="22" fill="#7C3AED" fillOpacity="0.16" />
            <circle cx="166" cy="64" r="16" fill="#C2462A" fillOpacity="0.16" />
            <path
              d="M52 54 C76 34, 92 34, 110 46 C132 58, 146 66, 166 64"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <circle cx="52" cy="54" r="3.5" fill="currentColor" />
            <circle cx="110" cy="46" r="3.5" fill="#7C3AED" />
            <circle cx="166" cy="64" r="3.5" fill="#C2462A" />
          </svg>
        </div>
      </div>

      <RegulatorsHubClient countries={countries} />
    </div>
  );
}
