'use client';

import { RotateCcw } from 'lucide-react';
import {
  startTransition,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Card } from '@/components/ui/Card';
import { NumberInput } from '@/components/ui/NumberInput';
import { Slider } from '@/components/ui/Slider';
import type { CountryConfig } from '@/data/countries';
import { SITE_NAME } from '@/lib/brand';
import { calculateTrueCost, type TrueCostInput, type TrueCostResult } from '@/lib/calc';
import { formatCurrency } from '@/lib/format';
import { calculateAprScenario } from '@/lib/rates/rateContext';
import type { BreakdownSlice } from './CostBreakdownChart';
import {
  TrueCostMobileBar,
  TrueCostMobileSheet,
  TrueCostResultsPanel,
} from './TrueCostResultsPanel';

function buildSlices(result: TrueCostResult, taxLabel: string): BreakdownSlice[] {
  return [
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
}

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
  const deferredInputs = useDeferredValue(inputs);
  const [debouncedInputs, setDebouncedInputs] = useState<TrueCostInput>(
    country.defaults,
  );
  const [aprScenarioDelta, setAprScenarioDelta] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const [summaryCopied, setSummaryCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [chartVisible, setChartVisible] = useState(false);
  const chartHostRef = useRef<HTMLDivElement | null>(null);
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestInputsRef = useRef(inputs);
  latestInputsRef.current = inputs;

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
    const resolved = changed ? next : country.defaults;
    setInputs(resolved);
    setDebouncedInputs(resolved);
  }, [country]);

  useEffect(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      startTransition(() => {
        setDebouncedInputs(inputs);
      });
      debounceTimerRef.current = null;
    }, 150);
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    };
  }, [inputs]);

  const flushDebounce = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    setDebouncedInputs(latestInputsRef.current);
  }, []);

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

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage((cur) => (cur === msg ? null : cur)), 2400);
  }, []);

  const result = useMemo(() => calculateTrueCost(deferredInputs), [deferredInputs]);
  const debouncedResult = useMemo(
    () => calculateTrueCost(debouncedInputs),
    [debouncedInputs],
  );
  const aprScenario = useMemo(
    () =>
      aprScenarioDelta > 0
        ? calculateAprScenario(deferredInputs, aprScenarioDelta)
        : null,
    [deferredInputs, aprScenarioDelta],
  );

  const fmt = useCallback(
    (n: number, decimals = 0) =>
      formatCurrency(n, country.currency.locale, country.currency.code, decimals),
    [country.currency.locale, country.currency.code],
  );

  const handleFieldChange = useCallback((key: string, val: number) => {
    setInputs((prev) => ({ ...prev, [key as NumericField]: val }));
  }, []);

  const handleReset = useCallback(() => {
    setInputs(country.defaults);
    setDebouncedInputs(country.defaults);
  }, [country.defaults]);

  const taxLabel = useMemo(
    () =>
      country.code === 'in'
        ? `GST (${deferredInputs.taxPct}%)`
        : country.code === 'ae'
          ? `VAT (${deferredInputs.taxPct}%)`
          : `Tax (${deferredInputs.taxPct}%)`,
    [country.code, deferredInputs.taxPct],
  );

  const slices = useMemo(() => buildSlices(result, taxLabel), [result, taxLabel]);
  const debouncedSlices = useMemo(
    () => buildSlices(debouncedResult, taxLabel),
    [debouncedResult, taxLabel],
  );

  const isNetGain = result.netCostAfterRewards < 0;
  const verdictHeadline = isNetGain
    ? `You gain ${fmt(Math.abs(result.netCostAfterRewards))} a year`
    : result.netCostAfterRewards === 0
      ? `You break even (${fmt(0)} a year)`
      : `You lose ${fmt(result.netCostAfterRewards)} a year`;

  const latestExportRef = useRef({ result, verdictHeadline, taxLabel });
  latestExportRef.current = { result, verdictHeadline, taxLabel };

  const handleCopyLink = useCallback(async () => {
    const curInputs = latestInputsRef.current;
    const { verdictHeadline: headline } = latestExportRef.current;
    const url = new URL(window.location.href);
    (Object.keys(NUMERIC_PARAM_KEYS) as NumericField[]).forEach((field) => {
      url.searchParams.set(NUMERIC_PARAM_KEYS[field], String(curInputs[field]));
    });
    url.searchParams.set('pm', curInputs.payOnlyMinimum ? '1' : '0');
    url.searchParams.set('ti', curInputs.taxAppliesToInterest ? '1' : '0');
    window.history.replaceState({}, '', url.toString());

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${SITE_NAME} (${country.name})`,
          text: headline,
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
  }, [country.name, showToast]);

  const handleCopySummary = useCallback(async () => {
    const {
      result: curResult,
      verdictHeadline: headline,
      taxLabel: curTaxLabel,
    } = latestExportRef.current;
    const lines = [
      `${SITE_NAME} (${country.name} — ${country.currency.code})`,
      headline,
      `Gross Cost (Interest + Fees): ${fmt(curResult.totalYearlyCost)}`,
      `Rewards Value: ${fmt(curResult.rewardsValue)}`,
      `Interest: ${fmt(curResult.yearlyInterest)}`,
      `Annual & Joining Fees: ${fmt(curResult.yearlyFees.annualFee + curResult.yearlyFees.joiningFee)}`,
      `Late Fees: ${fmt(curResult.yearlyFees.lateFees)}`,
      `Forex Markup: ${fmt(curResult.yearlyFees.forexMarkup)}`,
      `${curTaxLabel}: ${fmt(curResult.tax)}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setSummaryCopied(true);
      showToast('Summary copied to clipboard');
      setTimeout(() => setSummaryCopied(false), 2000);
    } catch {
      setSummaryCopied(false);
    }
  }, [country.currency.code, country.name, fmt, showToast]);

  const handleDownloadCsv = useCallback(() => {
    const { result: curResult, taxLabel: curTaxLabel } =
      latestExportRef.current;
    const rows = [
      ['Category', `Amount (${country.currency.code})`],
      ['Annual Spend', curResult.yearlySpend],
      ['Revolving Interest', curResult.revolvingInterest],
      ['New Purchase Interest (Minimum Due)', curResult.newPurchaseInterest],
      ['Total Yearly Interest', curResult.yearlyInterest],
      ['Annual Fee', curResult.yearlyFees.annualFee],
      ['Joining Fee', curResult.yearlyFees.joiningFee],
      ['Late Fees', curResult.yearlyFees.lateFees],
      ['Forex Markup', curResult.yearlyFees.forexMarkup],
      ['Cash Advance Fees', curResult.yearlyFees.cashAdvanceFees],
      [curTaxLabel, curResult.tax],
      ['Gross Yearly Cost', curResult.totalYearlyCost],
      ['Estimated Rewards Value', curResult.rewardsValue],
      ['Net Yearly Cost After Rewards', curResult.netCostAfterRewards],
      ['Cost as % of Spend', `${curResult.costAsPctOfSpend}%`],
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${SITE_NAME.toLowerCase().replace(/\s+/g, '-')}-${country.slug}-cost-breakdown.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }, [country.currency.code, country.slug]);

  const onOpenSheet = useCallback(() => setSheetOpen(true), []);
  const onCloseSheet = useCallback(() => setSheetOpen(false), []);

  const maxBar = Math.max(result.totalYearlyCost, result.rewardsValue, 1);
  const costBarPct = Math.round((result.totalYearlyCost / maxBar) * 100);
  const rewardBarPct = Math.round((result.rewardsValue / maxBar) * 100);

  return (
    <div className="grid gap-6 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:pb-0 lg:grid-cols-12 lg:items-start">
      {/* Left column: grouped cards */}
      <div className="space-y-6 lg:col-span-7" onBlurCapture={flushDebounce}>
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
              onClick={handleReset}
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
              fieldKey="annualFee"
              onFieldChange={handleFieldChange}
            />
            <NumberInput
              label="Joining Fee (Year 1)"
              prefix={country.currency.symbol}
              value={inputs.joiningFee}
              max={country.ranges.annualFeeMax * 5}
              fieldKey="joiningFee"
              onFieldChange={handleFieldChange}
            />
            <NumberInput
              label="Purchase APR"
              suffix="%"
              step={0.1}
              max={99}
              value={inputs.apr}
              fieldKey="apr"
              onFieldChange={handleFieldChange}
            />
            <NumberInput
              label="Rewards Rate"
              suffix="%"
              step={0.1}
              max={15}
              value={inputs.rewardsPct}
              fieldKey="rewardsPct"
              onFieldChange={handleFieldChange}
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
              fieldKey="rewardsValueFactor"
              onFieldChange={handleFieldChange}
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
              fieldKey="monthlySpend"
              onFieldChange={handleFieldChange}
            />

            <Slider
              label="Average Carried Balance (Revolving)"
              value={inputs.carriedBalance}
              min={0}
              max={country.ranges.carriedBalanceMax}
              step={country.ranges.carriedBalanceMax / 100}
              displayValue={fmt(inputs.carriedBalance)}
              hint="Set to 0 if you pay your full statement balance every month"
              fieldKey="carriedBalance"
              onFieldChange={handleFieldChange}
            />

            <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-2xl border border-[#E3DACF] bg-[#FBF9F6] p-3.5 transition-colors hover:border-[#C2462A] dark:border-white/12 dark:bg-white/[0.04]">
              <input
                type="checkbox"
                checked={Boolean(inputs.payOnlyMinimum)}
                onChange={(e) =>
                  setInputs((prev) => ({
                    ...prev,
                    payOnlyMinimum: e.target.checked,
                  }))
                }
                className="mt-0.5 h-5 w-5 accent-[#C2462A] cursor-pointer"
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
                fieldKey="foreignSpendPerYear"
                onFieldChange={handleFieldChange}
              />
              <NumberInput
                label="Late Payments / Year"
                value={inputs.lateCountPerYear}
                max={12}
                fieldKey="lateCountPerYear"
                onFieldChange={handleFieldChange}
              />
            </div>

            <NumberInput
              label="Cash Advances / Year"
              prefix={country.currency.symbol}
              value={inputs.cashAdvanceAmount}
              fieldKey="cashAdvanceAmount"
              onFieldChange={handleFieldChange}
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
              fieldKey="lateFeeAmount"
              onFieldChange={handleFieldChange}
            />
            <NumberInput
              label="Forex Markup"
              suffix="%"
              step={0.1}
              max={10}
              value={inputs.forexMarkupPct}
              fieldKey="forexMarkupPct"
              onFieldChange={handleFieldChange}
            />
            <NumberInput
              label="Cash Advance Fee"
              suffix="%"
              step={0.1}
              max={15}
              value={inputs.cashAdvanceFeePct}
              fieldKey="cashAdvanceFeePct"
              onFieldChange={handleFieldChange}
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
              fieldKey="taxPct"
              onFieldChange={handleFieldChange}
            />
          </div>

          {inputs.taxPct > 0 && (
            <label className="mt-4 flex min-h-[44px] cursor-pointer items-center gap-2.5 text-xs font-medium text-[#6B635A] dark:text-white/70">
              <input
                type="checkbox"
                checked={Boolean(inputs.taxAppliesToInterest)}
                onChange={(e) =>
                  setInputs((prev) => ({
                    ...prev,
                    taxAppliesToInterest: e.target.checked,
                  }))
                }
                className="h-5 w-5 accent-[#C2462A] cursor-pointer"
              />
              <span>
                Apply {inputs.taxPct}% tax to interest charges as well as fees
              </span>
            </label>
          )}
        </Card>
      </div>

      {/* Right column: Briku dark-framed sticky results panel */}
      <TrueCostResultsPanel
        country={country}
        result={result}
        debouncedResult={debouncedResult}
        slices={slices}
        debouncedSlices={debouncedSlices}
        verdictHeadline={verdictHeadline}
        isNetGain={isNetGain}
        taxPct={deferredInputs.taxPct}
        taxAppliesToInterest={Boolean(deferredInputs.taxAppliesToInterest)}
        taxLabel={taxLabel}
        aprScenarioDelta={aprScenarioDelta}
        aprScenario={aprScenario}
        onAprScenarioChange={setAprScenarioDelta}
        costBarPct={costBarPct}
        rewardBarPct={rewardBarPct}
        fmt={fmt}
        chartVisible={chartVisible}
        chartHostRef={chartHostRef}
        copied={copied}
        summaryCopied={summaryCopied}
        toastMessage={toastMessage}
        onCopyLink={handleCopyLink}
        onCopySummary={handleCopySummary}
        onDownloadCsv={handleDownloadCsv}
      />

      {/* Mobile Compact Sticky Bottom Bar (<640px, hidden while keyboard is open) */}
      {!keyboardOpen && (
        <TrueCostMobileBar
          verdictLabel={result.verdict.label}
          verdictHeadline={verdictHeadline}
          onOpenSheet={onOpenSheet}
        />
      )}

      {/* Mobile Bottom Sheet Breakdown (<640px) */}
      {sheetOpen && (
        <TrueCostMobileSheet
          result={result}
          slices={slices}
          verdictHeadline={verdictHeadline}
          fmt={fmt}
          copied={copied}
          summaryCopied={summaryCopied}
          onClose={onCloseSheet}
          onCopyLink={handleCopyLink}
          onCopySummary={handleCopySummary}
          onDownloadCsv={handleDownloadCsv}
        />
      )}
    </div>
  );
}
