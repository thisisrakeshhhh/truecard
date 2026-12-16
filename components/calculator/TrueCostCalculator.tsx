'use client';

import {
  Check,
  Copy,
  Download,
  FileText,
  RotateCcw,
  Share2,
  Sparkles,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { NumberInput } from '@/components/ui/NumberInput';
import { Slider } from '@/components/ui/Slider';
import type { CountryConfig } from '@/data/countries';
import { calculateTrueCost, type TrueCostInput } from '@/lib/calc';
import { formatCurrency } from '@/lib/format';
import { calculateAprScenario } from '@/lib/rates/rateContext';
import type { BreakdownSlice } from './CostBreakdownChart';

const CostBreakdownChart = dynamic(() => import('./CostBreakdownChart'), {
  ssr: false,
  loading: () => (
    <div className="flex h-56 items-center justify-center rounded-2xl bg-[#FBF9F6] text-xs text-[#5C544B] dark:bg-white/[0.04] dark:text-white/75">
      Loading chart…
    </div>
  ),
});

interface TrueCostCalculatorProps {
  country: CountryConfig;
}

type NumericField = Exclude<
  keyof TrueCostInput,
  'taxAppliesToInterest' | 'payOnlyMinimum'
>;

const NUMERIC_PARAM_KEYS: Record<NumericField, string> = {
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
  const [inputs, setInputs] = useState<TrueCostInput>(country.defaults);
  const [aprScenarioDelta, setAprScenarioDelta] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const [summaryCopied, setSummaryCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [chartVisible, setChartVisible] = useState(false);
  const chartHostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const next = { ...country.defaults };
    let changed = false;
    (Object.keys(NUMERIC_PARAM_KEYS) as NumericField[]).forEach((field) => {
      const raw = params.get(NUMERIC_PARAM_KEYS[field]);
      if (raw !== null) {
        const parsed = parseFloat(raw);
        if (Number.isFinite(parsed) && parsed >= 0) {
          next[field] = parsed;
          changed = true;
        }
      }
    });
    const pm = params.get('pm');
    if (pm === '1' || pm === '0') {
      next.payOnlyMinimum = pm === '1';
      changed = true;
    }
    const ti = params.get('ti');
    if (ti === '1' || ti === '0') {
      next.taxAppliesToInterest = ti === '1';
      changed = true;
    }
    setInputs(changed ? next : country.defaults);
  }, [country]);

  useEffect(() => {
    const el = chartHostRef.current;
    if (!el || chartVisible) return;
    if (typeof IntersectionObserver === 'undefined') {
      setChartVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setChartVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '120px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [chartVisible]);

  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        setKeyboardOpen(true);
      }
    };
    const onFocusOut = () => {
      setTimeout(() => {
        const tag = document.activeElement?.tagName;
        const vv = window.visualViewport;
        const vvKeyboard = vv ? vv.height < window.innerHeight * 0.78 : false;
        setKeyboardOpen(
          vvKeyboard || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT',
        );
      }, 60);
    };
    const onViewportResize = () => {
      const vv = window.visualViewport;
      if (!vv) return;
      const tag = document.activeElement?.tagName;
      setKeyboardOpen(
        vv.height < window.innerHeight * 0.78 ||
          tag === 'INPUT' ||
          tag === 'TEXTAREA',
      );
    };
    document.addEventListener('focusin', onFocusIn);
    document.addEventListener('focusout', onFocusOut);
    window.visualViewport?.addEventListener('resize', onViewportResize);
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      document.removeEventListener('focusout', onFocusOut);
      window.visualViewport?.removeEventListener('resize', onViewportResize);
    };
  }, []);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSheetOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sheetOpen]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((cur) => (cur === msg ? null : cur)), 2400);
  };

  const result = useMemo(() => calculateTrueCost(inputs), [inputs]);
  const aprScenario = useMemo(
    () =>
      aprScenarioDelta > 0
        ? calculateAprScenario(inputs, aprScenarioDelta)
        : null,
    [inputs, aprScenarioDelta],
  );

  const fmt = (n: number, decimals = 0) =>
    formatCurrency(n, country.currency.locale, country.currency.code, decimals);

  const update = <K extends NumericField>(key: K, val: number) => {
    setInputs((prev) => ({ ...prev, [key]: val }));
  };

  const taxLabel =
    country.code === 'in'
      ? `GST (${inputs.taxPct}%)`
      : country.code === 'ae'
        ? `VAT (${inputs.taxPct}%)`
        : `Tax (${inputs.taxPct}%)`;

  const slices: BreakdownSlice[] = [
    { name: 'Interest', value: result.yearlyInterest, color: '#C2462A' },
    {
      name: 'Annual & Joining Fee',
      value: result.yearlyFees.annualFee + result.yearlyFees.joiningFee,
      color: '#16130F',
    },
    { name: 'Late Fees', value: result.yearlyFees.lateFees, color: '#D99A2B' },
    {
      name: 'Forex Markup',
      value: result.yearlyFees.forexMarkup,
      color: '#6B635A',
    },
    {
      name: 'Cash Advance',
      value: result.yearlyFees.cashAdvanceFees,
      color: '#E9876C',
    },
    { name: taxLabel, value: result.tax, color: '#A39689' },
  ];

  const handleCopyLink = async () => {
    const url = new URL(window.location.href);
    (Object.keys(NUMERIC_PARAM_KEYS) as NumericField[]).forEach((field) => {
      url.searchParams.set(NUMERIC_PARAM_KEYS[field], String(inputs[field]));
    });
    url.searchParams.set('pm', inputs.payOnlyMinimum ? '1' : '0');
    url.searchParams.set('ti', inputs.taxAppliesToInterest ? '1' : '0');
    window.history.replaceState({}, '', url.toString());

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `TrueCard (${country.name})`,
          text: verdictHeadline,
          url: url.toString(),
        });
        showToast('Share link sent');
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      showToast('Share link copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleCopySummary = async () => {
    const lines = [
      `TrueCard (${country.name} — ${country.currency.code})`,
      verdictHeadline,
      `Gross Cost (Interest + Fees): ${fmt(result.totalYearlyCost)}`,
      `Rewards Value: ${fmt(result.rewardsValue)}`,
      `Interest: ${fmt(result.yearlyInterest)}`,
      `Annual & Joining Fees: ${fmt(result.yearlyFees.annualFee + result.yearlyFees.joiningFee)}`,
      `Late Fees: ${fmt(result.yearlyFees.lateFees)}`,
      `Forex Markup: ${fmt(result.yearlyFees.forexMarkup)}`,
      `${taxLabel}: ${fmt(result.tax)}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setSummaryCopied(true);
      showToast('Summary copied to clipboard');
      setTimeout(() => setSummaryCopied(false), 2000);
    } catch {
      setSummaryCopied(false);
    }
  };

  const handleDownloadCsv = () => {
    const rows = [
      ['Category', `Amount (${country.currency.code})`],
      ['Annual Spend', result.yearlySpend],
      ['Revolving Interest', result.revolvingInterest],
      ['New Purchase Interest (Minimum Due)', result.newPurchaseInterest],
      ['Total Yearly Interest', result.yearlyInterest],
      ['Annual Fee', result.yearlyFees.annualFee],
      ['Joining Fee', result.yearlyFees.joiningFee],
      ['Late Fees', result.yearlyFees.lateFees],
      ['Forex Markup', result.yearlyFees.forexMarkup],
      ['Cash Advance Fees', result.yearlyFees.cashAdvanceFees],
      [taxLabel, result.tax],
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
    ? `You gain ${fmt(Math.abs(result.netCostAfterRewards))} a year`
    : result.netCostAfterRewards === 0
      ? `You break even (${fmt(0)} a year)`
      : `You lose ${fmt(result.netCostAfterRewards)} a year`;

  return (
    <div className="grid gap-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pb-0 lg:grid-cols-12 lg:items-start">
      {/* Left column: grouped cards */}
      <div className="space-y-6 lg:col-span-7">
        <Card>
          <div className="mb-5 flex items-center justify-between border-b border-[#ECE5DC] pb-4 dark:border-white/10">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
                1. Card Basics
              </h2>
              <p className="text-xs text-[#6B635A] dark:text-white/60">
                Membership fees, interest rate, and reward structure
              </p>
            </div>
            <button
              type="button"
              onClick={() => setInputs(country.defaults)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#E3DACF] bg-[#FBF9F6] px-3.5 py-2 text-xs font-semibold text-[#6B635A] hover:border-[#C2462A] hover:text-[#16130F] dark:border-white/15 dark:bg-white/5 dark:text-white/70 dark:hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset {country.shortName}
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

        <Card>
          <div className="mb-5 border-b border-[#ECE5DC] pb-4 dark:border-white/10">
            <h2 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
              2. Your Spending Habits
            </h2>
            <p className="text-xs text-[#6B635A] dark:text-white/60">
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

            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#E3DACF] bg-[#FBF9F6] p-3.5 transition-colors hover:border-[#C2462A] dark:border-white/12 dark:bg-white/[0.04]">
              <input
                type="checkbox"
                checked={Boolean(inputs.payOnlyMinimum)}
                onChange={(e) =>
                  setInputs((prev) => ({
                    ...prev,
                    payOnlyMinimum: e.target.checked,
                  }))
                }
                className="mt-0.5 h-4 w-4 accent-[#C2462A] cursor-pointer"
              />
              <div>
                <span className="block text-sm font-semibold text-[#16130F] dark:text-white">
                  I pay only the minimum (rough yearly estimate)
                </span>
                <span className="block text-xs text-[#6B635A] dark:text-white/60">
                  Paying only the minimum forfeits your interest-free grace
                  period and approximates extra interest on new purchases
                  (~half a month’s spend × APR).
                </span>
              </div>
            </label>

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

        <Card>
          <div className="mb-5 border-b border-[#ECE5DC] pb-4 dark:border-white/10">
            <h2 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
              3. Hidden Fees &amp; Taxes
            </h2>
            <p className="text-xs text-[#6B635A] dark:text-white/60">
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
              label={
                country.code === 'in'
                  ? 'GST Rate'
                  : country.code === 'ae'
                    ? 'VAT Rate'
                    : 'Tax on Fees'
              }
              suffix="%"
              step={0.5}
              max={30}
              value={inputs.taxPct}
              onChange={(v) => update('taxPct', v)}
            />
          </div>

          {inputs.taxPct > 0 && (
            <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-xs font-medium text-[#6B635A] dark:text-white/70">
              <input
                type="checkbox"
                checked={Boolean(inputs.taxAppliesToInterest)}
                onChange={(e) =>
                  setInputs((prev) => ({
                    ...prev,
                    taxAppliesToInterest: e.target.checked,
                  }))
                }
                className="h-4 w-4 accent-[#C2462A] cursor-pointer"
              />
              <span>
                Apply {inputs.taxPct}% tax to interest charges as well as fees
              </span>
            </label>
          )}
        </Card>
      </div>

      {/* Right column: Briku dark-framed sticky results panel */}
      <div className="lg:sticky lg:top-20 lg:col-span-5">
        <div className="rounded-[28px] bg-[#16130F] p-2 shadow-xl shadow-black/10">
          <div className="space-y-5 rounded-[22px] bg-[#FBF9F6] p-5 text-[#16130F] sm:p-6 dark:bg-[#1E1A15] dark:text-[#F4F1EC]">
            {/* Verdict Banner */}
            <div
              className={`rounded-2xl border px-4 py-3.5 ${
                isNetGain
                  ? 'border-[#D99A2B]/40 bg-[#F3E2BF]/60 text-[#7A4F0E] dark:bg-[#D99A2B]/15 dark:text-[#F3E2BF]'
                  : 'border-[#B03A20]/25 bg-[#B03A20]/10 text-[#B03A20] dark:text-[#E9876C]'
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
              <p className="mt-1 font-display text-xl font-semibold tracking-tight text-[#16130F] dark:text-white">
                {verdictHeadline}
              </p>
            </div>

            {/* Primary KPI Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#ECE5DC] bg-white p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
                <p className="text-xs text-[#6B635A] dark:text-white/60">
                  Gross Cost (Interest + Fees)
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-[#16130F] dark:text-white">
                  <AnimatedNumber
                    value={result.totalYearlyCost}
                    formatter={(n) => fmt(n)}
                  />
                </p>
              </div>
              <div className="rounded-2xl border border-[#ECE5DC] bg-white p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
                <p className="text-xs text-[#6B635A] dark:text-white/60">
                  Rewards Value
                </p>
                <p className="mt-1 font-display text-xl font-semibold text-[#7A4F0E] dark:text-[#F3E2BF]">
                  <AnimatedNumber
                    value={result.rewardsValue}
                    formatter={(n) => fmt(n)}
                  />
                </p>
              </div>
            </div>

            {/* Explicit Tax / GST Line */}
            {(inputs.taxPct > 0 || result.tax > 0) && (
              <div className="flex items-center justify-between rounded-2xl border border-[#ECE5DC] bg-white px-4 py-2.5 text-xs dark:border-white/10 dark:bg-white/[0.04]">
                <span className="font-medium text-[#6B635A] dark:text-white/70">
                  {taxLabel}{' '}
                  {inputs.taxAppliesToInterest
                    ? 'on fees & interest'
                    : 'on fees'}
                </span>
                <span className="font-semibold tabular-nums text-[#C2462A] dark:text-[#E9876C]">
                  {fmt(result.tax)}
                </span>
              </div>
            )}

            {/* What if my APR changes? (Scenario, not a forecast) */}
            <div className="space-y-2.5 rounded-2xl border border-[#ECE5DC] bg-white p-3.5 text-xs dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#16130F] dark:text-white">
                  What if my APR changes?
                </span>
                <span className="text-[11px] font-medium text-[#5C544B] dark:text-white/65">
                  scenario, not a forecast
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {[0, 0.25, 0.5, 1, 2].map((delta) => (
                  <button
                    key={delta}
                    type="button"
                    onClick={() => setAprScenarioDelta(delta)}
                    className={`min-h-[44px] min-w-[44px] rounded-full px-3.5 py-2 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                      aprScenarioDelta === delta
                        ? 'bg-[#16130F] text-white dark:bg-[#B03A20]'
                        : 'border border-[#E3DACF] bg-[#FBF9F6] text-[#16130F] hover:border-[#B03A20] dark:border-white/15 dark:bg-white/5 dark:text-white'
                    }`}
                  >
                    {delta === 0 ? 'Base' : `+${delta} pp`}
                  </button>
                ))}
              </div>
              {aprScenario && (
                <p className="text-[11px] leading-relaxed text-[#524B43] tabular-nums dark:text-white/75">
                  At <strong>{aprScenario.scenarioApr}% APR</strong> (+
                  {aprScenario.deltaPctPoints} pp), yearly interest changes by{' '}
                  <strong className="text-[#B03A20] dark:text-[#E9876C]">
                    +{fmt(aprScenario.yearlyInterestChange)}/yr
                  </strong>
                  {aprScenario.netCostChange !== aprScenario.yearlyInterestChange
                    ? ` (+${fmt(aprScenario.netCostChange)}/yr net including tax)`
                    : ''}
                  .
                </p>
              )}
            </div>

            {/* Rewards vs Fees Bar */}
            <div className="space-y-2.5 rounded-2xl border border-[#ECE5DC] bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="text-[#3E3730] dark:text-white/75">
                  Interest, Fees &amp; Tax
                </span>
                <span className="font-semibold tabular-nums text-[#C2462A] dark:text-[#E9876C]">
                  {fmt(result.totalYearlyCost)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#ECE5DC] dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-[#C2462A] transition-all duration-300"
                  style={{ width: `${costBarPct}%` }}
                />
              </div>

              <div className="flex items-center justify-between pt-1 text-xs font-medium">
                <span className="text-[#3E3730] dark:text-white/75">
                  Estimated Rewards
                </span>
                <span className="font-semibold tabular-nums text-[#7A4F0E] dark:text-[#F3E2BF]">
                  {fmt(result.rewardsValue)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#ECE5DC] dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-[#D99A2B] transition-all duration-300"
                  style={{ width: `${rewardBarPct}%` }}
                />
              </div>
            </div>

            {/* Cost Breakdown Donut Chart */}
            <div>
              <div className="mb-1 flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5C544B] dark:text-white/70">
                  Annual Cost Breakdown
                </h3>
                <span className="text-xs font-medium tabular-nums text-[#524B43] dark:text-white/70">
                  {result.costAsPctOfSpend}% of spend
                </span>
              </div>
              <div ref={chartHostRef} className="h-56">
                {chartVisible ? (
                  <CostBreakdownChart
                    slices={slices}
                    locale={country.currency.locale}
                    currencyCode={country.currency.code}
                  />
                ) : (
                  <div className="flex h-56 items-center justify-center rounded-2xl bg-[#FBF9F6] text-xs text-[#5C544B] dark:bg-white/[0.04] dark:text-white/75">
                    Loading chart…
                  </div>
                )}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                {slices
                  .filter((s) => s.value > 0)
                  .map((s) => (
                    <div
                      key={s.name}
                      className="flex items-center justify-between gap-2"
                    >
                      <span className="flex items-center gap-1.5 text-[#5E554C] dark:text-white/75">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: s.color }}
                        />
                        {s.name}
                      </span>
                      <span className="font-semibold tabular-nums text-[#16130F] dark:text-white">
                        {fmt(s.value)}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                className="min-h-[44px] flex-1"
                onClick={handleCopyLink}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-[#C2462A]" />
                    Link Copied
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4" />
                    Copy Share Link
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="min-h-[44px] flex-1"
                onClick={handleCopySummary}
              >
                {summaryCopied ? (
                  <>
                    <Check className="h-4 w-4 text-[#C2462A]" />
                    Summary Copied
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4" />
                    Copy Summary
                  </>
                )}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="min-h-[44px] w-full sm:w-auto sm:flex-1"
                onClick={handleDownloadCsv}
              >
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            </div>

            {toastMessage && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-xl border border-[#C2462A]/30 bg-[#C2462A]/10 px-3 py-2 text-xs font-semibold text-[#B03A20] dark:text-[#E9876C]"
              >
                {toastMessage}
              </div>
            )}

            <p className="flex items-center gap-1.5 text-[11px] text-[#5C544B] dark:text-white/70">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#B03A20]" />
              Calculated 100% in your browser. Nothing is uploaded.
            </p>
          </div>
        </div>
      </div>

      {/* Mobile Compact Sticky Bottom Bar (<640px, hidden while keyboard is open) */}
      {!keyboardOpen && (
        <div
          data-testid="mobile-results-bar"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E3DACF] bg-[#FBF9F6] px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(22,19,15,0.08)] sm:hidden dark:border-white/15 dark:bg-[#16130F]"
        >
          <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C544B] dark:text-white/65">
                {result.verdict.label}
              </p>
              <p className="truncate font-display text-base font-semibold text-[#16130F] dark:text-white">
                {verdictHeadline}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSheetOpen(true)}
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full bg-[#B03A20] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#96301A] cursor-pointer"
            >
              Details
            </button>
          </div>
        </div>
      )}

      {/* Mobile Bottom Sheet Breakdown (<640px) */}
      {sheetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Full cost breakdown"
          className="fixed inset-0 z-50 flex items-end bg-black/50 sm:hidden"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="max-h-[85vh] w-full overflow-y-auto rounded-t-3xl bg-[#FBF9F6] p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-[#16130F] dark:bg-[#1E1A15] dark:text-[#F4F1EC]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-[#ECE5DC] pb-3 dark:border-white/10">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#B03A20] dark:text-[#E9876C]">
                  {result.verdict.label}
                </p>
                <p className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
                  {verdictHeadline}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close breakdown"
                onClick={() => setSheetOpen(false)}
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E3DACF] bg-white text-[#16130F] dark:border-white/15 dark:bg-white/10 dark:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <dl className="divide-y divide-[#ECE5DC] text-sm dark:divide-white/10">
              <div className="flex justify-between py-2.5">
                <dt className="text-[#5C544B] dark:text-white/70">Gross Yearly Cost</dt>
                <dd className="font-semibold tabular-nums">{fmt(result.totalYearlyCost)}</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#5C544B] dark:text-white/70">Estimated Rewards</dt>
                <dd className="font-semibold tabular-nums text-[#7A4F0E] dark:text-[#F3E2BF]">
                  {fmt(result.rewardsValue)}
                </dd>
              </div>
              {slices
                .filter((s) => s.value > 0)
                .map((s) => (
                  <div key={s.name} className="flex justify-between py-2.5">
                    <dt className="text-[#5C544B] dark:text-white/70">{s.name}</dt>
                    <dd className="font-semibold tabular-nums">{fmt(s.value)}</dd>
                  </div>
                ))}
            </dl>

            <div className="mt-4 flex flex-col gap-2">
              <Button
                variant="outline"
                size="sm"
                className="min-h-[44px] w-full"
                onClick={handleCopyLink}
              >
                <Share2 className="h-4 w-4" />
                {copied ? 'Link Copied' : 'Copy Share Link'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="min-h-[44px] w-full"
                onClick={handleCopySummary}
              >
                <FileText className="h-4 w-4" />
                {summaryCopied ? 'Summary Copied' : 'Copy Summary'}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="min-h-[44px] w-full"
                onClick={handleDownloadCsv}
              >
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
