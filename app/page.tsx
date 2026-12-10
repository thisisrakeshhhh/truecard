import {
  ArrowRight,
  Calculator,
  Globe2,
  Lock,
  Percent,
  ShieldCheck,
  TrendingDown,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { HeroPreview } from '@/components/home/HeroPreview';
import { JsonLd } from '@/components/seo/JsonLd';
import { AdSlot } from '@/components/ui/AdSlot';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { COUNTRY_LIST } from '@/data/countries';
import {
  buildFaqJsonLd,
  buildWebApplicationJsonLd,
  LAST_UPDATED,
  SITE_URL,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: 'TrueCard — What Your Credit Card Really Costs After All Fees',
  description:
    'Free credit card true cost & payoff calculator. Expose hidden interest, late fees, foreign exchange markups, and taxes across US, UK, Canada, Australia, India, and UAE.',
  alternates: {
    canonical: '/',
  },
};

const homeFaqs = [
  {
    question: 'How is TrueCard different from a basic credit card interest calculator?',
    answer:
      'Most calculators only model APR interest. TrueCard combines revolving interest, annual and joining fees, late payment penalties, foreign transaction markups, cash advance fees, local banking taxes (like 18% GST or 5% VAT), and your real-world reward redemption value.',
  },
  {
    question: 'Does TrueCard store my financial numbers or require an account?',
    answer:
      'No. All calculations run 100% locally in your browser with zero sign-up, zero database storage, and zero tracking of your personal balances.',
  },
  {
    question: 'Why does my country edition matter?',
    answer:
      'Credit card rules vary sharply by country—such as India’s 18% GST on every fee, the UAE’s AED 230 late fee cap plus 5% VAT, the UK’s £12 default fee benchmark, and Canada’s 2.5% foreign currency conversion fee.',
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <JsonLd
        data={[
          buildWebApplicationJsonLd({
            name: 'TrueCard Credit Card True Cost Calculator',
            description:
              'Calculate the true annual cost of any credit card after interest, hidden fees, taxes, and rewards.',
            url: SITE_URL,
          }),
          buildFaqJsonLd(homeFaqs),
        ]}
      />

      {/* Hero */}
      <section className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-3.5 py-1 text-xs font-semibold text-teal-600 dark:text-teal-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Zero sign-up • 100% Browser Math • Last updated {LAST_UPDATED}</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl dark:text-white leading-[1.12]">
            See what your credit card{' '}
            <span className="bg-gradient-to-r from-teal-400 to-violet-500 bg-clip-text text-transparent">
              really costs
            </span>{' '}
            every year.
          </h1>

          <p className="max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Rewards headlines hide the real bill. TrueCard calculates your net
            annual cost after revolving APR, late fees, foreign exchange
            markups, cash advance charges, and local taxes—then compares it
            against what your points are actually worth.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link href="/calculator">
              <Button size="lg">
                <Calculator className="h-4 w-4" />
                Calculate True Cost
              </Button>
            </Link>
            <Link href="/payoff">
              <Button variant="secondary" size="lg">
                <TrendingDown className="h-4 w-4" />
                Debt Payoff Planner
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-2 sm:max-w-lg">
            <div>
              <p className="text-xl font-bold text-slate-900 dark:text-white">
                6
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Country Editions
              </p>
            </div>
            <div>
              <p className="text-xl font-bold text-teal-500">100%</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Client-Side Privacy
              </p>
            </div>
            <div>
              <p className="text-xl font-bold text-violet-500">0</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Bank Affiliate Bias
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <HeroPreview />
        </div>
      </section>

      {/* Ad Slot */}
      <div className="my-12">
        <AdSlot variant="leaderboard" />
      </div>

      {/* Trust & Value Blocks */}
      <section className="grid gap-6 md:grid-cols-3">
        <Card>
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/10 text-teal-500">
            <Percent className="h-5 w-5" />
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Every Hidden Fee Included
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Factor in annual fees, joining fees, late penalties, 2.5%–3.5% forex
            markups, cash advance charges, and regional fee taxes like GST or
            VAT.
          </p>
        </Card>

        <Card>
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500">
            <Globe2 className="h-5 w-5" />
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Regulator-Verified Defaults
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Each country edition cites official benchmarks from the CFPB, FCA,
            Bank of England, FCAC, ASIC MoneySmart, RBI, and CBUAE.
          </p>
        </Card>

        <Card>
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-500">
            <Lock className="h-5 w-5" />
          </div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Private by Architecture
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            No accounts, no cookies storing your debt, and no server calls.
            Share scenarios safely via URL parameters or export a local CSV.
          </p>
        </Card>
      </section>

      {/* Country Editions Grid */}
      <section className="mt-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Choose Your Country Edition
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Pre-configured with local currency, tax rules, and verified market
              fee defaults.
            </p>
          </div>
          <Link
            href="/payoff"
            className="inline-flex items-center gap-1 text-sm font-semibold text-teal-600 hover:underline dark:text-teal-400"
          >
            Or open the Payoff Calculator
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COUNTRY_LIST.map((c) => (
            <Link key={c.code} href={`/${c.slug}`} className="group block">
              <Card className="h-full transition-all duration-150 group-hover:-translate-y-0.5 group-hover:border-teal-500/50">
                <div className="flex items-center justify-between">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    {c.badge} • {c.currency.code}
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-teal-400" />
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {c.name} Credit Card Calculator
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  Default APR {c.defaults.apr}% • Late fee{' '}
                  {c.currency.symbol}
                  {c.defaults.lateFeeAmount} • Forex {c.defaults.forexMarkupPct}
                  %{c.defaults.taxPct > 0 ? ` • ${c.defaults.taxPct}% Tax` : ''}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
