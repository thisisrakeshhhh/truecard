import { ArrowRight, Calculator, TrendingDown } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { HeroPreview } from '@/components/home/HeroPreview';
import { JsonLd } from '@/components/seo/JsonLd';
import { AdSlot } from '@/components/ui/AdSlot';
import { Button } from '@/components/ui/Button';
import { COUNTRY_LIST } from '@/data/countries';
import { SITE_NAME } from '@/lib/brand';
import { formatCountryCurrencyLabel } from '@/lib/format';
import {
  buildFaqJsonLd,
  buildWebApplicationJsonLd,
  LAST_UPDATED,
  SITE_URL,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: `${SITE_NAME} — What Your Credit Card Really Costs After All Fees`,
  description:
    'Free credit card true cost & payoff calculator. Expose hidden interest, late fees, foreign exchange markups, and taxes across US, UK, Canada, Australia, India, and UAE.',
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  openGraph: {
    url: `${SITE_URL}/`,
  },
};

const homeFaqs = [
  {
    question:
      `How is ${SITE_NAME} different from a basic credit card interest calculator?`,
    answer:
      `Most calculators only model APR interest. ${SITE_NAME} combines revolving interest, annual and joining fees, late payment penalties, foreign transaction markups, cash advance fees, local banking taxes (like 18% GST or 5% VAT), and your real-world reward redemption value.`,
  },
  {
    question: `Does ${SITE_NAME} store my financial numbers or require an account?`,
    answer:
      'No. All calculations run 100% locally in your browser with zero sign-up, zero database storage, and zero tracking of your personal balances.',
  },
  {
    question: 'Why does my country edition matter?',
    answer:
      'Credit card fee structures, taxes, and disclosure rules vary by country—including regional banking taxes (such as GST or VAT) and different issuer late-fee and foreign-markup norms. Each country edition pre-loads local currency and editable example defaults.',
  },
];

const costMoments = [
  {
    tag: 'Interest',
    title: 'Revolving APR & Lost Grace Periods',
    body: 'Carrying even a modest balance at 20%–42% APR silently erases months of cashback and often voids your interest-free window on new purchases.',
  },
  {
    tag: 'Penalties',
    title: 'Late Fees & Penalty Rate Spikes',
    body: 'A single missed due date can trigger issuer-set late fees (shown as editable example defaults on each country page) and may push your account onto a higher penalty rate.',
  },
  {
    tag: 'Travel & FX',
    title: 'Foreign Currency Markup Traps',
    body: 'Using a standard card abroad or on international websites often adds conversion markups—even when checkout displays your home currency.',
  },
  {
    tag: 'Regional Taxes',
    title: 'GST & VAT Multipliers on Fees',
    body: 'In jurisdictions with banking service taxes (such as GST in India or VAT in the UAE), taxes apply on top of headline card fees and charges.',
  },
];

const howSteps = [
  {
    step: '01',
    title: 'Pick your country',
    body: 'Start with typical market ranges for US, UK, Canada, Australia, India, or UAE.',
  },
  {
    step: '02',
    title: 'Enter card & habits',
    body: 'Adjust annual fee, APR, monthly spend, carried balance, and foreign spend.',
  },
  {
    step: '03',
    title: 'Compare rewards vs. fees',
    body: 'Discount point value to reality and see whether your card nets a gain or a loss.',
  },
  {
    step: '04',
    title: 'Plan your payoff',
    body: 'Switch to the Payoff Simulator to see how an extra monthly payment cuts interest.',
  },
];

export default function HomePage() {
  return (
    <div>
      <JsonLd
        data={[
          buildWebApplicationJsonLd({
            name: `${SITE_NAME} Credit Card True Cost Calculator`,
            description:
              'Calculate the true annual cost of any credit card after interest, hidden fees, taxes, and rewards.',
            url: SITE_URL,
          }),
          buildFaqJsonLd(homeFaqs),
        ]}
      />

      {/* Full-bleed Espresso Hero (Briku style) */}
      <section className="relative -mt-20 overflow-hidden bg-[#16130F] pb-16 pt-32 text-white sm:pb-20 md:pb-28 md:pt-40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(194,70,42,0.28),transparent_65%)] sm:h-[560px] sm:w-[560px]"
        />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 sm:gap-12 sm:px-6 lg:grid-cols-12">
          <div className="space-y-5 sm:space-y-6 lg:col-span-7">
            <p className="text-xs font-medium text-white/80 sm:text-sm">
              100% browser math • Typical market ranges • Last updated {LAST_UPDATED}
            </p>

            <h1 className="font-display text-[2.1rem] font-semibold leading-[1.06] tracking-[-0.035em] text-white sm:text-5xl lg:text-[3.75rem]">
              See what your credit card{' '}
              <span className="text-[#E9876C]">really costs</span> every year.
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
              Rewards headlines hide the real bill. {SITE_NAME} calculates your net
              annual cost after revolving APR, late fees, foreign exchange
              markups, cash advances, and local taxes.
            </p>

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap">
              <Link href="/calculator" className="w-full sm:w-auto">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  <Calculator className="h-4 w-4" />
                  Calculate True Cost
                </Button>
              </Link>
              <Link href="/payoff" className="w-full sm:w-auto">
                <Button
                  variant="inverted"
                  size="lg"
                  className="w-full bg-white/10 text-white hover:bg-white/20 sm:w-auto"
                >
                  <TrendingDown className="h-4 w-4" />
                  Debt Payoff Planner
                </Button>
              </Link>
            </div>

            <div className="grid max-w-md grid-cols-3 gap-6 border-t border-white/10 pt-6">
              <div>
                <p className="font-display text-2xl font-semibold text-white">
                  6
                </p>
                <p className="text-xs text-white/75">Country Editions</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#E9876C]">
                  100%
                </p>
                <p className="text-xs text-white/75">Client-Side Math</p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-white">
                  No
                </p>
                <p className="text-xs text-white/75">affiliate links</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HeroPreview />
          </div>
        </div>
      </section>

      {/* Warm Cream Content Band: 2x2 Hairline Bento Grid */}
      <section className="mx-auto max-w-6xl px-6 py-20 md:py-24">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] sm:text-4xl dark:text-white">
            Four hidden leaks that turn a &ldquo;free&rdquo; card expensive.
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#6B635A] dark:text-white/65">
            Every fee below is modeled in {SITE_NAME} alongside your real reward
            redemption value.
          </p>
        </div>

        <div className="grid gap-px overflow-hidden rounded-3xl border border-[#ECE5DC] bg-[#ECE5DC] md:grid-cols-2 dark:border-white/12 dark:bg-white/12">
          {costMoments.map((item) => (
            <div
              key={item.title}
              className="bg-white p-8 dark:bg-[#1E1A15]"
            >
              <span className="inline-block rounded-md bg-[#F4F1EC] px-2.5 py-1 text-xs font-semibold text-[#6B635A] dark:bg-white/10 dark:text-white/70">
                {item.tag}
              </span>
              <h3 className="mt-4 font-display text-xl font-semibold tracking-[-0.02em] text-[#16130F] dark:text-white">
                {item.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#6B635A] dark:text-white/65">
                {item.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12">
          <AdSlot variant="leaderboard" />
        </div>
      </section>

      {/* Elevated White Band: How It Works 4-Col Hairline Grid */}
      <section className="border-y border-[#E3DACF] bg-white py-20 dark:border-white/10 dark:bg-[#1E1A15]">
        <div className="mx-auto max-w-6xl px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] sm:text-4xl dark:text-white">
                How {SITE_NAME} works
              </h2>
              <p className="mt-2 text-sm text-[#6B635A] dark:text-white/65">
                Four steps from statement confusion to an exact annual number.
              </p>
            </div>
            <Link
              href="/about"
              className="text-sm font-semibold text-[#B03A20] hover:underline dark:text-[#E9876C]"
            >
              Read full methodology →
            </Link>
          </div>

          <div className="grid gap-px overflow-hidden rounded-3xl border border-[#E3DACF] bg-[#E3DACF] sm:grid-cols-2 lg:grid-cols-4 dark:border-white/12 dark:bg-white/12">
            {howSteps.map((s) => (
              <div
                key={s.step}
                className="bg-[#F4F1EC] p-7 dark:bg-[#16130F]"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#16130F] font-display text-xs font-semibold text-white dark:bg-[#C2462A]">
                  {s.step}
                </span>
                <h3 className="mt-5 font-display text-lg font-semibold text-[#16130F] dark:text-white">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6B635A] dark:text-white/65">
                  {s.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Country Editions */}
      <section className="mx-auto max-w-6xl px-6 py-20 md:py-24">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] sm:text-4xl dark:text-white">
              Country Editions
            </h2>
            <p className="mt-2 text-sm text-[#6B635A] dark:text-white/65">
              Pre-configured with local currency, tax rules, and typical market
              ranges.
            </p>
          </div>
          <Link
            href="/payoff"
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#B03A20] hover:underline dark:text-[#E9876C]"
          >
            Or open the Payoff Calculator
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {COUNTRY_LIST.map((c) => (
            <Link key={c.code} href={`/${c.slug}`} className="group block">
              <div className="h-full rounded-3xl border border-[#E3DACF] bg-white p-7 transition-colors group-hover:border-[#C2462A] dark:border-white/12 dark:bg-[#1E1A15] dark:group-hover:border-[#E9876C]">
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-[#F4F1EC] px-2.5 py-1 text-xs font-semibold text-[#6B635A] dark:bg-white/10 dark:text-white/75">
                    {c.badge} • {c.currency.code}
                  </span>
                  <ArrowRight className="h-4 w-4 text-[#857B70] transition-transform group-hover:translate-x-1 group-hover:text-[#C2462A]" />
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-[#16130F] dark:text-white">
                  {c.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#6B635A] dark:text-white/60">
                  Pre-loaded with{' '}
                  {formatCountryCurrencyLabel(
                    c.currency.code,
                    c.currency.symbol,
                  )}{' '}
                  and editable example defaults for APR, late fees, and forex.
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
