import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { SITE_NAME } from '@/lib/brand';
import { buildPageMetadata, LAST_UPDATED } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: `About ${SITE_NAME} & Calculation Methodology`,
  description: `Learn how ${SITE_NAME} calculates credit card true annual cost, revolving interest, fees, taxes, and payoff schedules using typical market ranges.`,
  path: '/about',
});

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ label: 'About & Methodology' }]} />

      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        About {SITE_NAME} &amp; Our Methodology
      </h1>
      <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
        Last updated: {LAST_UPDATED}
      </p>

      <div className="mt-8 space-y-6">
        <Card>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Why We Built {SITE_NAME}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Credit card marketing focuses on headline cash-back percentages and
            welcome bonuses, while burying annual fees, late penalties, foreign
            currency markups, cash advance fees, and regional taxes like India’s
            18% GST or the UAE’s 5% VAT. {SITE_NAME} exists to give cardholders an
            honest, transparent, and private way to calculate whether a card
            actually saves or costs them money.
          </p>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Core Formulas
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <li>
              <strong>Yearly Interest:</strong> Average Monthly Carried Balance
              × (APR ÷ 100). When “I pay only the minimum (estimate)” is
              enabled, we add an approximate new-purchase interest charge of
              (Monthly Spend × 0.5) × (APR ÷ 100) to model losing the
              interest-free grace period.
            </li>
            <li>
              <strong>Itemised Yearly Fees:</strong> Annual Fee + Joining Fee +
              (Late Fee × Late Count) + (Foreign Spend × Forex Markup %) + (Cash
              Advance × Cash Advance Fee %)
            </li>
            <li>
              <strong>Tax on Fees:</strong> Total Yearly Fees × (Tax Rate ÷ 100)
            </li>
            <li>
              <strong>Real-World Rewards Value:</strong> (Monthly Spend × 12) ×
              (Rewards % ÷ 100) × Value Factor
            </li>
            <li>
              <strong>Net Yearly Cost:</strong> (Yearly Interest + Yearly Fees +
              Tax) − Rewards Value
            </li>
          </ul>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Editorial Independence &amp; Sources
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {SITE_NAME} does not accept payment from banks to alter calculator
            results. Country defaults are sourced from official consumer
            protection agencies and central banks including the CFPB (US), FCA &amp;
            Bank of England (UK), FCAC (Canada), ASIC MoneySmart &amp; RBA
            (Australia), RBI (India), and CBUAE (UAE).
          </p>
          <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold text-teal-700 dark:text-teal-400">
            <Link href="/calculator" className="inline-flex min-h-[44px] items-center hover:underline">
              Open True Cost Calculator →
            </Link>
            <Link href="/payoff" className="inline-flex min-h-[44px] items-center hover:underline">
              Open Payoff Calculator →
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
