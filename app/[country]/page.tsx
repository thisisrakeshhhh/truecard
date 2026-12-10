import { ExternalLink, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CountryEditionClient } from '@/components/country/CountryEditionClient';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { Accordion } from '@/components/ui/Accordion';
import { AdSlot } from '@/components/ui/AdSlot';
import { Card } from '@/components/ui/Card';
import { COUNTRY_LIST, getCountryConfig } from '@/data/countries';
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
    keywords: country.seo.keywords,
    alternates: {
      canonical: `/${country.slug}`,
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
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-600 dark:text-violet-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>
              {country.name} Edition • {country.currency.code} • Last updated{' '}
              {country.lastUpdated}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {country.name} Credit Card True Cost Calculator
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-300">
            Pre-loaded with {country.shortName} currency ({country.currency.symbol}
            ), verified market fee defaults, and local tax &amp; banking rules.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {COUNTRY_LIST.map((c) => (
            <Link
              key={c.code}
              href={`/${c.slug}`}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                c.code === country.code
                  ? 'bg-teal-500 text-white'
                  : 'border border-slate-200/80 bg-white/70 text-slate-700 hover:border-teal-400 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200'
              }`}
            >
              {c.badge}
            </Link>
          ))}
        </div>
      </div>

      <CountryEditionClient country={country} />

      <div className="my-12">
        <AdSlot variant="leaderboard" />
      </div>

      {/* Verified Official Benchmarks */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Verified {country.name} Fee &amp; APR Benchmarks
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Every default figure is anchored to official regulator and central
            bank publications.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {country.verifiedBenchmarks.map((b) => (
            <Card key={b.label} className="flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {b.label}
                </p>
                <p className="mt-2 text-2xl font-extrabold text-teal-600 dark:text-teal-400">
                  {b.value}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {b.note}
                </p>
              </div>
              <div className="mt-4 border-t border-slate-200/70 pt-3 text-[11px] text-slate-500 dark:border-slate-800/70 dark:text-slate-400">
                <a
                  href={b.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-violet-600 hover:underline dark:text-violet-400"
                >
                  {b.sourceName}
                  <ExternalLink className="h-3 w-3" />
                </a>
                <p className="mt-1">Last updated: {b.lastUpdated}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Local Rules Explained */}
      <section className="mt-12 space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          Key {country.shortName} Credit Card Rules to Watch
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {country.localRules.map((rule) => (
            <Card key={rule.title}>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {rule.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {rule.summary}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* Country FAQs */}
      <section className="mt-12 space-y-4">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">
          {country.shortName} Credit Card FAQs
        </h2>
        <Accordion items={country.faqs} />
      </section>

      <div className="mt-10 rounded-2xl border border-slate-200/70 bg-slate-100/60 p-4 text-xs leading-relaxed text-slate-500 dark:border-slate-800/70 dark:bg-slate-900/40 dark:text-slate-400">
        <strong className="font-semibold text-slate-700 dark:text-slate-300">
          Disclaimer:
        </strong>{' '}
        Figures shown for {country.name} reflect typical market ranges and
        regulator benchmarks as of {country.lastUpdated}. Always check your
        issuer’s Key Facts Statement or Schumer Box for exact terms.
      </div>
    </div>
  );
}
