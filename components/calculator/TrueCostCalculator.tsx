'use client';

import {
  Check,
  Copy,
  Download,
  RotateCcw,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { NumberInput } from '@/components/ui/NumberInput';
import { Slider } from '@/components/ui/Slider';
import type { CountryConfig } from '@/data/countries';
import { calculateTrueCost, type TrueCostInput } from '@/lib/calc';
import { formatCurrency } from '@/lib/format';
import type { BreakdownSlice } from './CostBreakdownChart';

const CostBreakdownChart = dynamic(() => import('./CostBreakdownChart'), {
  ssr: false,
  loading: () => (
    <div className="flex h-56 items-center justify-center rounded-xl bg-slate-100/50 text-xs text-slate-400 dark:bg-slate-900/40">
      Loading chart…
    </div>
  ),
});

interface TrueCostCalculatorProps {
  country: CountryConfig;
}

const PARAM_KEYS: Record<keyof TrueCostInput, string> = {
  monthlySpend: 'ms',
  annualFee: 'af',
  joiningFee: 'jf',
  apr: 'apr',
  carriedBalance: 'cb',
  lateFeeAmount: 'lf',
  lateCountPerYear: 'lc',
  foreignSpendPerYear: 'fs',
  forexMarkupPct: 'fx',
  cashAdvanceAmount: 'ca',
  cashAdvanceFeePct: 'caf',
  taxPct: 'tx',
  rewardsPct: 'rw',
  rewardsValueFactor: 'rvf',
};

export function TrueCostCalculator({ country }: TrueCostCalculatorProps) {
  const searchParams = useSearchParams();
  const [inputs, setInputs] = useState<TrueCostInput>(country.defaults);
  const [copied, setCopied] = useState(false);

  // Hydrate from URL query params if present
  useEffect(() => {
    const next = { ...country.defaults };
    let changed = false;
    (Object.keys(PARAM_KEYS) as Array<keyof TrueCostInput>).forEach((field) => {
      const raw = searchParams.get(PARAM_KEYS[field]);
      if (raw !== null) {
        const parsed = parseFloat(raw);
        if (Number.isFinite(parsed) && parsed >= 0) {
          next[field] = parsed;
          changed = true;
        }
      }
    });
    if (changed) {
      setInputs(next);
    } else {
      setInputs(country.defaults);
    }
  }, [country, searchParams]);

  const result = useMemo(() => calculateTrueCost(inputs), [inputs]);

  const fmt = (n: number, decimals = 0) =>
    formatCurrency(n, country.currency.locale, country.currency.code, decimals);

  const update = <K extends keyof TrueCostInput>(key: K, val: number) => {
    setInputs((prev) => ({ ...prev, [key]: val }));
  };

  const slices: BreakdownSlice[] = [
    { name: 'Interest', value: result.yearlyInterest, color: '#f43f5e' },
    {
      name: 'Annual & Joining Fee',
      value: result.yearlyFees.annualFee + result.yearlyFees.joiningFee,
      color: '#8b5cf6',
    },
    { name: 'Late Fees', value: result.yearlyFees.lateFees, color: '#f59e0b' },
    {
      name: 'Forex Markup',
      value: result.yearlyFees.forexMarkup,
      color: '#2dd4bf',
    },
    {
      name: 'Cash Advance',
      value: result.yearlyFees.cashAdvanceFees,
      color: '#38bdf8',
    },
    { name: 'Tax on Fees', value: result.tax, color: '#a855f7' },
  ];

  const handleCopyLink = async () => {
    const url = new URL(window.location.href);
    (Object.keys(PARAM_KEYS) as Array<keyof TrueCostInput>).forEach((field) => {
      url.searchParams.set(PARAM_KEYS[field], String(inputs[field]));
    });
    window.history.replaceState({}, '', url.toString());
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Category', `Amount (${country.currency.code})`],
      ['Annual Spend', result.yearlySpend],
      ['Yearly Interest', result.yearlyInterest],
      ['Annual Fee', result.yearlyFees.annualFee],
      ['Joining Fee', result.yearlyFees.joiningFee],
      ['Late Fees', result.yearlyFees.lateFees],
      ['Forex Markup', result.yearlyFees.forexMarkup],
      ['Cash Advance Fees', result.yearlyFees.cashAdvanceFees],
      ['Tax on Fees', result.tax],
      ['Gross Yearly Cost', result.totalYearlyCost],
      ['Estimated Rewards Value', result.rewardsValue],
      ['Net Yearly Cost After Rewards', result.netCostAfterRewards],
      ['Cost as % of Spend', `${result.costAsPctOfSpend}%`],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `truecard-${country.slug}-cost-breakdown.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const maxBar = Math.max(result.totalYearlyCost, result.rewardsValue, 1);
  const costBarPct = Math.round((result.totalYearlyCost / maxBar) * 100);
  const rewardBarPct = Math.round((result.rewardsValue / maxBar) * 100);

  const isNetGain = result.netCostAfterRewards < 0;
  const verdictHeadline = isNetGain
    ? `This card nets you ${fmt(Math.abs(result.netCostAfterRewards))}/year`
    : `This card costs you ${fmt(result.netCostAfterRewards)}/year`;

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left column: grouped input cards */}
      <div className="space-y-6 lg:col-span-7">
        {/* Card Basics */}
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                1. Card Basics
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Membership fees, interest rate, and reward structure
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInputs(country.defaults)}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset {country.shortName} defaults
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <NumberInput
              label="Annual Fee"
              prefix={country.currency.symbol}
              value={inputs.annualFee}
              max={country.ranges.annualFeeMax * 5}
              onChange={(v) => update('annualFee', v)}
            />
            <NumberInput
              label="Joining Fee (Year 1)"
              prefix={country.currency.symbol}
              value={inputs.joiningFee}
              max={country.ranges.annualFeeMax * 5}
              onChange={(v) => update('joiningFee', v)}
            />
            <NumberInput
              label="Purchase APR"
              suffix="%"
              step={0.1}
              max={99}
              value={inputs.apr}
              onChange={(v) => update('apr', v)}
            />
            <NumberInput
              label="Rewards Rate"
              suffix="%"
              step={0.1}
              max={15}
              value={inputs.rewardsPct}
              onChange={(v) => update('rewardsPct', v)}
            />
          </div>

          <div className="mt-5">
            <Slider
              label="Real-World Reward Value Factor"
              value={inputs.rewardsValueFactor}
              min={0.25}
              max={1.5}
              step={0.05}
              displayValue={`${Math.round(inputs.rewardsValueFactor * 100)}% of face value`}
              hint="100% = cash back; 50% = low-value gift cards; 125% = high-value airline transfers"
              onChange={(v) => update('rewardsValueFactor', v)}
            />
          </div>
        </Card>

        {/* Your Habits */}
        <Card>
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              2. Your Spending Habits
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              How much you swipe, revolve, travel, and miss due dates
            </p>
          </div>

          <div className="space-y-5">
            <Slider
              label="Monthly Card Spend"
              value={inputs.monthlySpend}
              min={0}
              max={country.ranges.monthlySpendMax}
              step={country.ranges.monthlySpendMax / 100}
              displayValue={`${fmt(inputs.monthlySpend)}/mo`}
              onChange={(v) => update('monthlySpend', v)}
            />

            <Slider
              label="Average Carried Balance (Revolving)"
              value={inputs.carriedBalance}
              min={0}
              max={country.ranges.carriedBalanceMax}
              step={country.ranges.carriedBalanceMax / 100}
              displayValue={fmt(inputs.carriedBalance)}
              hint="Set to 0 if you pay your full statement balance every month"
              onChange={(v) => update('carriedBalance', v)}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <NumberInput
                label="Foreign Spend / Year"
                prefix={country.currency.symbol}
                value={inputs.foreignSpendPerYear}
                onChange={(v) => update('foreignSpendPerYear', v)}
              />
              <NumberInput
                label="Late Payments / Year"
                value={inputs.lateCountPerYear}
                max={12}
                onChange={(v) => update('lateCountPerYear', v)}
              />
            </div>

            <NumberInput
              label="Cash Advances / Year"
              prefix={country.currency.symbol}
              value={inputs.cashAdvanceAmount}
              onChange={(v) => update('cashAdvanceAmount', v)}
            />
          </div>
        </Card>

        {/* Fees & Tax */}
        <Card>
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              3. Hidden Fees &amp; Taxes
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Penalty fees, currency conversion markups, and local banking taxes
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <NumberInput
              label="Late Payment Fee"
              prefix={country.currency.symbol}
              value={inputs.lateFeeAmount}
              onChange={(v) => update('lateFeeAmount', v)}
            />
            <NumberInput
              label="Forex Markup"
              suffix="%"
              step={0.1}
              max={10}
              value={inputs.forexMarkupPct}
              onChange={(v) => update('forexMarkupPct', v)}
            />
            <NumberInput
              label="Cash Advance Fee"
              suffix="%"
              step={0.1}
              max={15}
              value={inputs.cashAdvanceFeePct}
              onChange={(v) => update('cashAdvanceFeePct', v)}
            />
            <NumberInput
              label="Tax on Fees (e.g. GST / VAT)"
              suffix="%"
              step={0.5}
              max={30}
              value={inputs.taxPct}
              onChange={(v) => update('taxPct', v)}
            />
          </div>
        </Card>
      </div>

      {/* Right column: sticky results panel */}
      <div className="lg:sticky lg:top-20 lg:col-span-5">
        <Card glow={isNetGain ? 'teal' : 'violet'} className="space-y-5">
          {/* Verdict Banner */}
          <div
            className={`rounded-xl border px-4 py-3 ${
              isNetGain
                ? 'border-teal-500/30 bg-teal-500/10 text-teal-700 dark:text-teal-300'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
              {isNetGain ? (
                <TrendingUp className="h-4 w-4" />
              ) : (
                <TrendingDown className="h-4 w-4" />
              )}
              <span>{result.verdict.label}</span>
            </div>
            <p className="mt-1 text-lg font-bold tracking-tight text-slate-900 dark:text-white">
              {verdictHeadline}
            </p>
          </div>

          {/* Primary KPI Grid */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Gross Cost (Interest + Fees)
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
                <AnimatedNumber
                  value={result.totalYearlyCost}
                  formatter={(n) => fmt(n)}
                />
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/50">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Rewards Value
              </p>
              <p className="mt-1 text-xl font-bold text-teal-600 dark:text-teal-400">
                <AnimatedNumber
                  value={result.rewardsValue}
                  formatter={(n) => fmt(n)}
                />
              </p>
            </div>
          </div>

          {/* Rewards vs Fees Bar */}
          <div className="space-y-2.5 rounded-xl border border-slate-200/70 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/40">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-600 dark:text-slate-300">
                Interest, Fees &amp; Tax
              </span>
              <span className="font-semibold tabular-nums text-rose-500">
                {fmt(result.totalYearlyCost)}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 to-violet-500 transition-all duration-300"
                style={{ width: `${costBarPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between pt-1 text-xs font-medium">
              <span className="text-slate-600 dark:text-slate-300">
                Estimated Rewards
              </span>
              <span className="font-semibold tabular-nums text-teal-500">
                {fmt(result.rewardsValue)}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-teal-400 to-emerald-500 transition-all duration-300"
                style={{ width: `${rewardBarPct}%` }}
              />
            </div>
          </div>

          {/* Cost Breakdown Donut Chart */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Annual Cost Breakdown
              </h3>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {result.costAsPctOfSpend}% of spend
              </span>
            </div>
            <CostBreakdownChart
              slices={slices}
              locale={country.currency.locale}
              currencyCode={country.currency.code}
            />
            <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
              {slices
                .filter((s) => s.value > 0)
                .map((s) => (
                  <div
                    key={s.name}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: s.color }}
                      />
                      {s.name}
                    </span>
                    <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                      {fmt(s.value)}
                    </span>
                  </div>
                ))}
            </div>
          </div>

          {/* Actions: Share URL & Download CSV */}
          <div className="flex flex-wrap gap-2 pt-2">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={handleCopyLink}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-teal-400" />
                  Link Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Share Link
                </>
              )}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              onClick={handleDownloadCsv}
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </Button>
          </div>

          <p className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-teal-400" />
            Calculated 100% in your browser. Nothing is uploaded.
          </p>
        </Card>
      </div>
    </div>
  );
}
