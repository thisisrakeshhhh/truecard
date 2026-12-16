'use client';

import { memo, type RefObject } from 'react';
import dynamic from 'next/dynamic';
import {
  Check,
  Download,
  FileText,
  Share2,
  Sparkles,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import type { BreakdownSlice } from './CostBreakdownChart';
import type { TrueCostResult } from '@/lib/calc/trueCost';
import type { AprScenarioResult } from '@/lib/rates/rateContext';
import type { CountryConfig } from '@/data/countries';

const CostBreakdownChart = dynamic(() => import('./CostBreakdownChart'), {
  ssr: false,
  loading: () => (
    <div className="flex h-56 items-center justify-center rounded-2xl bg-[#FBF9F6] text-xs text-[#5C544B] dark:bg-white/[0.04] dark:text-white/75">
      Loading chart…
    </div>
  ),
});

const APR_DELTAS = [0, 0.25, 0.5, 1, 2];

interface TrueCostResultsPanelProps {
  country: CountryConfig;
  result: TrueCostResult;
  debouncedResult: TrueCostResult;
  slices: BreakdownSlice[];
  debouncedSlices: BreakdownSlice[];
  verdictHeadline: string;
  isNetGain: boolean;
  taxPct: number;
  taxAppliesToInterest: boolean;
  taxLabel: string;
  aprScenarioDelta: number;
  aprScenario: AprScenarioResult | null;
  onAprScenarioChange: (delta: number) => void;
  costBarPct: number;
  rewardBarPct: number;
  fmt: (val: number) => string;
  chartVisible: boolean;
  chartHostRef: RefObject<HTMLDivElement | null>;
  copied: boolean;
  summaryCopied: boolean;
  toastMessage: string | null;
  onCopyLink: () => void;
  onCopySummary: () => void;
  onDownloadCsv: () => void;
}

export const TrueCostResultsPanel = memo(function TrueCostResultsPanel({
  country,
  result,
  debouncedResult,
  slices,
  debouncedSlices,
  verdictHeadline,
  isNetGain,
  taxPct,
  taxAppliesToInterest,
  taxLabel,
  aprScenarioDelta,
  aprScenario,
  onAprScenarioChange,
  costBarPct,
  rewardBarPct,
  fmt,
  chartVisible,
  chartHostRef,
  copied,
  summaryCopied,
  toastMessage,
  onCopyLink,
  onCopySummary,
  onDownloadCsv,
}: TrueCostResultsPanelProps) {
  return (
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

          {/* Primary KPI Grid (animated values update after ~150ms idle / on blur) */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#ECE5DC] bg-white p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-xs text-[#6B635A] dark:text-white/60">
                Gross Cost (Interest + Fees)
              </p>
              <p className="mt-1 font-display text-xl font-semibold text-[#16130F] dark:text-white">
                <AnimatedNumber
                  value={debouncedResult.totalYearlyCost}
                  formatter={fmt}
                />
              </p>
            </div>
            <div className="rounded-2xl border border-[#ECE5DC] bg-white p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-xs text-[#6B635A] dark:text-white/60">
                Rewards Value
              </p>
              <p className="mt-1 font-display text-xl font-semibold text-[#7A4F0E] dark:text-[#F3E2BF]">
                <AnimatedNumber
                  value={debouncedResult.rewardsValue}
                  formatter={fmt}
                />
              </p>
            </div>
          </div>

          {/* Explicit Tax / GST Line */}
          {(taxPct > 0 || result.tax > 0) && (
            <div className="flex items-center justify-between rounded-2xl border border-[#ECE5DC] bg-white px-4 py-2.5 text-xs dark:border-white/10 dark:bg-white/[0.04]">
              <span className="font-medium text-[#6B635A] dark:text-white/70">
                {taxLabel}{' '}
                {taxAppliesToInterest ? 'on fees & interest' : 'on fees'}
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
              {APR_DELTAS.map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => onAprScenarioChange(delta)}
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

          {/* Cost Breakdown Donut Chart (updates after ~150ms idle / on blur) */}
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
                  slices={debouncedSlices}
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
              onClick={onCopyLink}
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
              onClick={onCopySummary}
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
              onClick={onDownloadCsv}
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
  );
});

interface TrueCostMobileBarProps {
  verdictLabel: string;
  verdictHeadline: string;
  onOpenSheet: () => void;
}

export const TrueCostMobileBar = memo(function TrueCostMobileBar({
  verdictLabel,
  verdictHeadline,
  onOpenSheet,
}: TrueCostMobileBarProps) {
  return (
    <div
      data-testid="mobile-results-bar"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E3DACF] bg-[#FBF9F6] px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(22,19,15,0.08)] sm:hidden dark:border-white/15 dark:bg-[#16130F]"
    >
      <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C544B] dark:text-white/65">
            {verdictLabel}
          </p>
          <p className="truncate font-display text-base font-semibold text-[#16130F] dark:text-white">
            {verdictHeadline}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenSheet}
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full bg-[#B03A20] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#96301A] cursor-pointer"
        >
          Details
        </button>
      </div>
    </div>
  );
});

interface TrueCostMobileSheetProps {
  result: TrueCostResult;
  slices: BreakdownSlice[];
  verdictHeadline: string;
  fmt: (val: number) => string;
  copied: boolean;
  summaryCopied: boolean;
  onClose: () => void;
  onCopyLink: () => void;
  onCopySummary: () => void;
  onDownloadCsv: () => void;
}

export const TrueCostMobileSheet = memo(function TrueCostMobileSheet({
  result,
  slices,
  verdictHeadline,
  fmt,
  copied,
  summaryCopied,
  onClose,
  onCopyLink,
  onCopySummary,
  onDownloadCsv,
}: TrueCostMobileSheetProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Full cost breakdown"
      className="fixed inset-0 z-50 flex items-end bg-black/50 sm:hidden"
      onClick={onClose}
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
            onClick={onClose}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#E3DACF] bg-white text-[#16130F] dark:border-white/15 dark:bg-white/10 dark:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <dl className="divide-y divide-[#ECE5DC] text-sm dark:divide-white/10">
          <div className="flex justify-between py-2.5">
            <dt className="text-[#5C544B] dark:text-white/70">
              Gross Yearly Cost
            </dt>
            <dd className="font-semibold tabular-nums">
              {fmt(result.totalYearlyCost)}
            </dd>
          </div>
          <div className="flex justify-between py-2.5">
            <dt className="text-[#5C544B] dark:text-white/70">
              Estimated Rewards
            </dt>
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
            onClick={onCopyLink}
          >
            <Share2 className="h-4 w-4" />
            {copied ? 'Link Copied' : 'Copy Share Link'}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="min-h-[44px] w-full"
            onClick={onCopySummary}
          >
            <FileText className="h-4 w-4" />
            {summaryCopied ? 'Summary Copied' : 'Copy Summary'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            className="min-h-[44px] w-full"
            onClick={onDownloadCsv}
          >
            <Download className="h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </div>
    </div>
  );
});
