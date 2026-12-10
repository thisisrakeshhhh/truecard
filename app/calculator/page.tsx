import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { TrueCostCalculator } from '@/components/calculator/TrueCostCalculator';
import { ToolGuideSection } from '@/components/content/ToolGuideSection';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import { COUNTRY_LIST, US_CONFIG } from '@/data/countries';
import {
  buildFaqJsonLd,
  buildWebApplicationJsonLd,
  LAST_UPDATED,
  SITE_URL,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Credit Card True Cost Calculator (2026) — Fees, APR & Rewards',
  description:
    'Calculate what your credit card actually costs per year after revolving APR interest, annual fees, late fees, foreign exchange markup, and rewards.',
  alternates: {
    canonical: '/calculator',
  },
};

export default function CalculatorPage() {
  const country = US_CONFIG;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd
        data={[
          buildWebApplicationJsonLd({
            name: 'TrueCard Credit Card True Cost Calculator',
            description: metadata.description ?? '',
            url: `${SITE_URL}/calculator`,
          }),
          buildFaqJsonLd(country.faqs),
        ]}
      />

      <Breadcrumbs items={[{ label: 'True Cost Calculator' }]} />

      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            Credit Card True Cost Calculator
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 sm:text-base dark:text-slate-300">
            Enter your card’s fees, APR, and your real monthly habits to see
            whether your card actually earns you money—or quietly drains it.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            Country preset:
          </span>
          {COUNTRY_LIST.map((c) => (
            <Link
              key={c.code}
              href={`/${c.slug}`}
              className="rounded-lg border border-slate-200/80 bg-white/70 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-teal-400 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-200"
            >
              {c.badge}
            </Link>
          ))}
        </div>
      </div>

      <Suspense
        fallback={
          <div className="h-96 rounded-2xl border border-slate-200/70 bg-white/50 p-8 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900/50">
            Loading calculator…
          </div>
        }
      >
        <TrueCostCalculator country={country} />
      </Suspense>

      <ToolGuideSection
        howItWorks={[
          'TrueCard totals every annual outflow on your card: revolving interest (carried balance × APR), annual and joining fees, late payment penalties, foreign transaction markups, cash advance fees, and any applicable tax on fees (such as 18% GST in India or 5% VAT in the UAE).',
          'Next, it estimates your annual rewards value by multiplying your yearly spend by your earn rate and your Real-World Reward Value Factor—because a point redeemed for 0.5¢ gift cards is worth half as much as 1.0¢ cash back.',
          'Subtracting your rewards value from your gross yearly cost reveals your Net Yearly Cost (or Net Reward Gain) and expresses it as a percentage of your annual spend.',
        ]}
        workedExample={{
          title: 'The $95 Rewards Card With One Late Payment',
          scenario:
            'Suppose you spend $2,000/month ($24,000/year) on a 1.5% cash-back card with a $95 annual fee, 24% APR, an average $1,500 carried balance, one $30 late fee, and $1,000 in foreign spend at a 3% markup.',
          lines: [
            { label: 'Yearly Interest ($1,500 × 24%)', value: '$360' },
            { label: 'Annual Fee', value: '$95' },
            { label: 'Late Fee (1 × $30)', value: '$30' },
            { label: 'Forex Markup ($1,000 × 3%)', value: '$30' },
            { label: 'Gross Yearly Cost', value: '$515' },
            { label: 'Cash-Back Rewards ($24,000 × 1.5%)', value: '-$360' },
            { label: 'Net Yearly Cost', value: '$155/year' },
          ],
          takeaway:
            'Even though this card earned $360 in cash back, interest and fees wiped out every dollar of rewards and left a $155 net loss.',
        }}
        tips={[
          'Set autopay for at least the Minimum Amount Due to eliminate late fees, and aim for the full statement balance to keep your interest-free grace period.',
          'If you travel or shop on international sites, switching to a 0% forex markup card saves 2.5%–3.5% immediately.',
          'Never use a credit card at an ATM—cash advances charge an upfront 2.5%–5% fee plus immediate daily interest.',
          'Re-evaluate annual fee cards once a year: if net rewards minus the fee are lower than a 1.5%–2% no-fee card, downgrade instead of canceling.',
        ]}
        faqs={country.faqs}
        lastUpdated={LAST_UPDATED}
      />
    </div>
  );
}
