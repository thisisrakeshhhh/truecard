import { ExternalLink, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CountryEditionClient } from '@/components/country/CountryEditionClient';
import { PageReviewFooter } from '@/components/layout/PageReviewFooter';
import { RelatedLearnLinks } from '@/components/learn/RelatedLearnLinks';
import { RateContext } from '@/components/rates/RateContext';
import { getPublishedArticles } from '@/lib/learn/content';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { Accordion } from '@/components/ui/Accordion';
import { AdSlot } from '@/components/ui/AdSlot';
import { Card } from '@/components/ui/Card';
import { COUNTRY_LIST, getCountryConfig } from '@/data/countries';
import { RATES } from '@/data/rates';
import { PAGE_REVIEW_DATES, type ReviewedRoute } from '@/data/reviewDates';
import { isValidIsoDate } from '@/lib/rates/rateContext';
import {
  buildFaqJsonLd,
  buildWebApplicationJsonLd,
  SITE_URL,
} from '@/lib/seo';

export function generateStaticParams() {
  return COUNTRY_LIST.map((c) => ({ country: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ country: string }>;
}): Promise<Metadata> {
  const { country: slug } = await params;
  const country = getCountryConfig(slug);
  if (!country) {
    return {};
  }

  return {
    title: country.seo.title,
    description: country.seo.description,
    alternates: {
      canonical: `${SITE_URL}/${country.slug}`,
    },
    openGraph: {
      url: `${SITE_URL}/${country.slug}`,
    },
  };
}

export default async function CountryPage({
  params,
}: {
  params: Promise<{ country: string }>;
}) {
  const { country: slug } = await params;
  const country = getCountryConfig(slug);
  if (!country) {
    notFound();
  }

  const rateEntry = RATES[country.code];
  const lastUpdatedText = isValidIsoDate(rateEntry.checkedOn)
    ? `${country.lastUpdated} (rate checked ${rateEntry.checkedOn})`
    : country.lastUpdated;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd
        data={[
          buildWebApplicationJsonLd({
            name: `${country.name} Credit Card True Cost Calculator`,
            description: country.seo.description,
            url: `${SITE_URL}/${country.slug}`,
          }),
          buildFaqJsonLd(country.faqs),
        ]}
      />

      <Breadcrumbs
        items={[
          { label: 'Country Editions', href: '/' },
          { label: `${country.name} (${country.currency.code})` },
        ]}
      />

      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#E3DACF] bg-white px-3 py-1 text-xs font-semibold text-[#6B635A] dark:border-white/15 dark:bg-white/10 dark:text-white/80">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C2462A]" />
            <span>
              {country.name} Edition • {country.currency.code} • Last updated{' '}
              {lastUpdatedText}
            </span>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] sm:text-4xl dark:text-white">
            {country.name} Credit Card True Cost Calculator
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[#6B635A] sm:text-base dark:text-white/70">
            Pre-loaded with {country.shortName} currency ({country.currency.symbol}
            ), typical market ranges, and local tax &amp; banking rules.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {COUNTRY_LIST.map((c) => (
            <Link
              key={c.code}
              href={`/${c.slug}`}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                c.code === country.code
                  ? 'bg-[#C2462A] text-white'
                  : 'border border-[#E3DACF] bg-white text-[#16130F] hover:border-[#C2462A] dark:border-white/15 dark:bg-white/5 dark:text-white'
              }`}
            >
              {c.badge}
            </Link>
          ))}
        </div>
      </div>

      <CountryEditionClient country={country} />

      <div className="mt-10">
        <RateContext country={country.code} />
      </div>

      <div className="my-12">
        <AdSlot variant="leaderboard" />
      </div>

      {/* Typical Market Ranges */}
      <section className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#16130F] dark:text-white">
            Typical {country.name} Fee &amp; APR Ranges
          </h2>
          <p className="mt-1 text-sm text-[#6B635A] dark:text-white/65">
            Default inputs reflect typical market ranges for {country.name}{' '}
            cards.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {country.marketBenchmarks.map((b) => (
            <Card key={b.label} className="flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#5C544B] dark:text-white/70">
                  {b.label}
                </p>
                <p className="mt-2 font-display text-2xl font-semibold text-[#B03A20] dark:text-[#E9876C]">
                  {b.value}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#6B635A] dark:text-white/65">
                  {b.note}
                </p>
              </div>
              <div className="mt-4 border-t border-[#ECE5DC] pt-3 text-[11px] text-[#5C544B] dark:border-white/10 dark:text-white/70">
                {b.sourceUrl ? (
                  <a
                    href={b.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#16130F] hover:text-[#C2462A] hover:underline dark:text-white dark:hover:text-[#E9876C]"
                  >
                    {b.sourceName}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="font-semibold text-[#16130F] dark:text-white">
                    {b.sourceName}
                  </span>
                )}
                <p className="mt-1">Last updated: {b.lastUpdated}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Unique Worked Example */}
      <section className="mt-12">
        <Card variant="dark">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-white">
            Worked Example: {country.workedExample.title}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-white/75">
            {country.workedExample.scenario}
          </p>
          <dl className="mt-5 divide-y divide-white/10 text-sm">
            {country.workedExample.lines.map((line) => (
              <div
                key={line.label}
                className="flex items-center justify-between gap-4 py-2.5"
              >
                <dt className="text-white/75">{line.label}</dt>
                <dd className="font-semibold tabular-nums text-white">
                  {line.value}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 rounded-2xl bg-white/[0.06] px-4 py-3 text-xs leading-relaxed font-medium text-[#E9876C] ring-1 ring-white/10">
            {country.workedExample.takeaway}
          </p>
        </Card>
      </section>

      {/* Local Rules Explained */}
      <section className="mt-12 space-y-4">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#16130F] dark:text-white">
          Key {country.shortName} Credit Card Rules to Watch
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {country.localRules.map((rule) => (
            <Card key={rule.title}>
              <h3 className="font-display text-base font-semibold text-[#16130F] dark:text-white">
                {rule.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B635A] dark:text-white/65">
                {rule.summary}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Country FAQs */}
      <section className="mt-12 space-y-4">
        <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-[#16130F] dark:text-white">
          {country.shortName} Credit Card FAQs
        </h2>
        <Accordion items={country.faqs} />
      </section>

      <div className="mt-10 rounded-2xl border border-[#E3DACF] bg-[#FBF9F6] p-4 text-xs leading-relaxed text-[#6B635A] dark:border-white/12 dark:bg-white/[0.04] dark:text-white/60">
        <strong className="font-semibold text-[#16130F] dark:text-white">
          Disclaimer:
        </strong>{' '}
        Figures shown for {country.name} reflect typical market ranges as of{' '}
        {country.lastUpdated}. Always check your issuer’s{' '}
        {country.disclosureDocument} for exact terms.
      </div>

      <RelatedLearnLinks
        articles={getPublishedArticles().filter(
          (a) =>
            a.frontmatter.country === country.code ||
            a.frontmatter.country === 'global',
        )}
      />

      <PageReviewFooter
        lastUpdated={
          PAGE_REVIEW_DATES[`/${country.slug}` as ReviewedRoute].lastUpdated
        }
        lastReviewed={
          PAGE_REVIEW_DATES[`/${country.slug}` as ReviewedRoute].lastReviewed
        }
      />
    </div>
  );
}
