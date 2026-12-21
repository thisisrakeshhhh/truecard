'use client';

import { Check, RotateCcw, Share2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { NumberInput } from '@/components/ui/NumberInput';
import { COUNTRY_LIST, US_CONFIG, type CountryConfig } from '@/data/countries';
import { SITE_NAME } from '@/lib/brand';
import type { TrueCostInput } from '@/lib/calc';
import { buildMoneyFlowData } from '@/lib/flow/buildFlowData';
import { formatCurrency } from '@/lib/format';
import { MoneyFlowMobileBars } from './MoneyFlowMobileBars';

const MoneyFlowChart = dynamic(() => import('./MoneyFlowChart'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[380px] items-center justify-center rounded-2xl bg-[#FBF9F6] text-sm text-[#5C544B] dark:bg-white/[0.04] dark:text-white/70">
      Loading money flow map…
    </div>
  ),
});

const ISO_CURRENCIES = [
  'USD',
  'GBP',
  'CAD',
  'AUD',
  'INR',
  'AED',
  'EUR',
  'SGD',
  'JPY',
  'CHF',
  'NZD',
  'HKD',
  'SAR',
  'ZAR',
  'MXN',
  'BRL',
];

type NumericField = Exclude<
  keyof TrueCostInput,
  'taxAppliesToInterest' | 'payOnlyMinimum'
>;

const PARAM_KEYS: Record<NumericField, string> = {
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

function getCurrencySymbol(code: string): string {
  try {
    const parts = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
    }).formatToParts(0);
    return parts.find((p) => p.type === 'currency')?.value ?? code;
  } catch {
    return code;
  }
}

export function MoneyFlowClient() {
  const [currencyCode, setCurrencyCode] = useState(US_CONFIG.currency.code);
  const [locale, setLocale] = useState(US_CONFIG.currency.locale);
  const [inputs, setInputs] = useState<TrueCostInput>(US_CONFIG.defaults);
  const [copied, setCopied] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);
  const [chartVisible, setChartVisible] = useState(false);
  const chartHostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const updateMedia = () => setIsDesktop(mq.matches);
    updateMedia();
    mq.addEventListener('change', updateMedia);
    return () => mq.removeEventListener('change', updateMedia);
  }, []);

  useEffect(() => {
    if (!isDesktop || chartVisible) return;
    const el = chartHostRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setChartVisible(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setChartVisible(true);
          obs.disconnect();
        }
      },
      { rootMargin: '120px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [isDesktop, chartVisible]);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const cur = searchParams.get('cur');
    if (cur && /^[A-Z]{3}$/i.test(cur)) {
      setCurrencyCode(cur.toUpperCase());
    }
    const next = { ...US_CONFIG.defaults };
    let changed = false;
    (Object.keys(PARAM_KEYS) as NumericField[]).forEach((field) => {
      const raw = searchParams.get(PARAM_KEYS[field]);
      if (raw !== null) {
        const parsed = parseFloat(raw);
        if (Number.isFinite(parsed) && parsed >= 0) {
          next[field] = parsed;
          changed = true;
        }
      }
    });
    const pm = searchParams.get('pm');
    if (pm === '1' || pm === '0') {
      next.payOnlyMinimum = pm === '1';
      changed = true;
    }
    const ti = searchParams.get('ti');
    if (ti === '1' || ti === '0') {
      next.taxAppliesToInterest = ti === '1';
      changed = true;
    }
    if (changed) {
      setInputs(next);
    }
  }, []);

  const symbol = useMemo(() => getCurrencySymbol(currencyCode), [currencyCode]);
  const model = useMemo(() => buildMoneyFlowData(inputs), [inputs]);

  const fmt = (n: number, decimals = 0) =>
    formatCurrency(n, locale, currencyCode, decimals);

  const update = <K extends NumericField>(key: K, val: number) => {
    setInputs((prev) => ({ ...prev, [key]: val }));
  };

  const applyPreset = (country: CountryConfig) => {
    setCurrencyCode(country.currency.code);
    setLocale(country.currency.locale);
    setInputs(country.defaults);
  };

  const handleCopyLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('cur', currencyCode);
    (Object.keys(PARAM_KEYS) as NumericField[]).forEach((field) => {
      url.searchParams.set(PARAM_KEYS[field], String(inputs[field]));
    });
    url.searchParams.set('pm', inputs.payOnlyMinimum ? '1' : '0');
    url.searchParams.set('ti', inputs.taxAppliesToInterest ? '1' : '0');
    window.history.replaceState({}, '', url.toString());
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${SITE_NAME} Money Flow Map`,
          text: `Leak %: ${model.leakPct.toFixed(1)}%`,
          url: url.toString(),
        });
        setToastMessage('Share link sent');
        setTimeout(() => setToastMessage(null), 2000);
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      setToastMessage('Share link copied to clipboard');
      setTimeout(() => {
        setCopied(false);
        setToastMessage(null);
      }, 2000);
    } catch {
      setCopied(false);
    }
  };

  const isNetGain = model.netCost < 0;

  return (
    <div className="space-y-8">
      {/* Top Toolbar: Currency Selector + Country Presets */}
      <Card padding="sm" className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label
            htmlFor="iso-currency-select"
            className="text-xs font-semibold uppercase tracking-wider text-[#5C544B] dark:text-white/75"
          >
            ISO Currency (symbol only)
          </label>
          <select
            id="iso-currency-select"
            value={ISO_CURRENCIES.includes(currencyCode) ? currencyCode : 'USD'}
            onChange={(e) => {
              setCurrencyCode(e.target.value);
              setLocale('en-US');
            }}
            className="min-h-[44px] rounded-xl border border-[#E3DACF] bg-[#FBF9F6] px-3 py-2 text-sm font-semibold text-[#16130F] focus:border-[#B03A20] focus:outline-none dark:border-white/15 dark:bg-white/[0.06] dark:text-white"
          >
            {ISO_CURRENCIES.map((code) => (
              <option key={code} value={code} className="text-[#16130F]">
                {code} ({getCurrencySymbol(code)})
              </option>
            ))}
          </select>
          <input
            aria-label="Custom 3-letter ISO currency code"
            type="text"
            suppressHydrationWarning
            maxLength={3}
            value={currencyCode}
            onChange={(e) => {
              const v = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
              if (v.length === 3) {
                setCurrencyCode(v);
              }
            }}
            placeholder="ISO"
            className="min-h-[44px] w-20 rounded-xl border border-[#E3DACF] bg-[#FBF9F6] px-2.5 py-2 text-center text-base font-semibold uppercase text-[#16130F] focus:border-[#B03A20] focus:outline-none dark:border-white/15 dark:bg-white/[0.06] dark:text-white"
          />
        </div>

        <div className="flex snap-x snap-mandatory items-center gap-2 overflow-x-auto pb-1">
          <span className="mr-1 shrink-0 text-xs font-medium text-[#5C544B] dark:text-white/70">
            Presets:
          </span>
          {COUNTRY_LIST.map((c) => (
            <button
              key={c.code}
              type="button"
              onClick={() => applyPreset(c)}
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 snap-start items-center justify-center rounded-full border border-[#E3DACF] bg-white px-3.5 py-2 text-xs font-semibold text-[#16130F] transition-colors hover:border-[#B03A20] dark:border-white/15 dark:bg-white/5 dark:text-white cursor-pointer"
            >
              {c.badge}
            </button>
          ))}
        </div>
      </Card>

      {/* Main Sankey Flow Map */}
      <div className="rounded-[28px] bg-[#16130F] p-2 sm:shadow-xl sm:shadow-black/10">
        <div className="space-y-6 rounded-[22px] bg-[#FBF9F6] p-5 text-[#16130F] sm:p-7 dark:bg-[#1E1A15] dark:text-[#F4F1EC]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECE5DC] pb-4 dark:border-white/10">
            <div>
              <h2 className="font-display text-xl font-semibold text-[#16130F] dark:text-white">
                Annual Credit Card Money Flow
              </h2>
              <p className="text-xs text-[#5C544B] dark:text-white/70">
                Where your card spend goes vs. what leaks to interest, fees, and taxes
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={handleCopyLink}>
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#B03A20]" />
                  Link Copied
                </>
              ) : (
                <>
                  <Share2 className="h-4 w-4" />
                  Copy Share Link
                </>
              )}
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

          <div ref={chartHostRef}>
            {isDesktop && chartVisible ? (
              <MoneyFlowChart
                model={model}
                locale={locale}
                currencyCode={currencyCode}
              />
            ) : (
              <MoneyFlowMobileBars
                model={model}
                locale={locale}
                currencyCode={currencyCode}
              />
            )}
          </div>

          {/* Below-chart Summary: Leak %, Gross Cost, Rewards, Net Cost */}
          <div className="grid gap-3 border-t border-[#ECE5DC] pt-5 sm:grid-cols-4 dark:border-white/10">
            <div className="rounded-2xl border border-[#ECE5DC] bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-xs text-[#5C544B] dark:text-white/70">
                Leak % (Costs / Spend)
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-[#B03A20] dark:text-[#E9876C]">
                <AnimatedNumber
                  value={model.leakPct}
                  formatter={(n) => `${n.toFixed(2)}%`}
                />
              </p>
            </div>

            <div className="rounded-2xl border border-[#ECE5DC] bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-xs text-[#5C544B] dark:text-white/70">
                Gross Leak (Interest + Fees + Tax)
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-[#16130F] dark:text-white">
                <AnimatedNumber
                  value={model.grossCost}
                  formatter={(n) => fmt(n)}
                />
              </p>
            </div>

            <div className="rounded-2xl border border-[#ECE5DC] bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-xs text-[#5C544B] dark:text-white/70">
                Rewards Stream Back
              </p>
              <p className="mt-1 font-display text-2xl font-semibold text-[#7A4F0E] dark:text-[#F3E2BF]">
                <AnimatedNumber
                  value={model.rewardsReturned}
                  formatter={(n) => fmt(n)}
                />
              </p>
            </div>

            <div className="rounded-2xl border border-[#ECE5DC] bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-xs text-[#5C544B] dark:text-white/70">
                {isNetGain ? 'Net Reward Gain' : 'Net Card Cost'}
              </p>
              <p
                className={`mt-1 font-display text-2xl font-semibold ${
                  isNetGain
                    ? 'text-[#16130F] dark:text-[#F3E2BF]'
                    : 'text-[#B03A20] dark:text-[#E9876C]'
                }`}
              >
                <AnimatedNumber
                  value={Math.abs(model.netCost)}
                  formatter={(n) => (isNetGain ? `+${fmt(n)}` : fmt(n))}
                />
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Manual Rate Inputs */}
      <Card>
        <div className="mb-5 flex items-center justify-between border-b border-[#ECE5DC] pb-4 dark:border-white/10">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
              Manual Inputs &amp; Rates
            </h2>
            <p className="text-xs text-[#5C544B] dark:text-white/70">
              Edit any spend, interest, fee, tax, or reward rate directly
            </p>
          </div>
          <button
            type="button"
            onClick={() => applyPreset(US_CONFIG)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 rounded-full border border-[#E3DACF] bg-[#FBF9F6] px-3.5 py-2 text-xs font-semibold text-[#524B43] hover:border-[#B03A20] dark:border-white/15 dark:bg-white/5 dark:text-white/75 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <NumberInput
            label="Monthly Spend"
            prefix={symbol}
            value={inputs.monthlySpend}
            onChange={(v) => update('monthlySpend', v)}
          />
          <NumberInput
            label="Carried Balance"
            prefix={symbol}
            value={inputs.carriedBalance}
            onChange={(v) => update('carriedBalance', v)}
          />
          <NumberInput
            label="Purchase APR"
            suffix="%"
            step={0.1}
            value={inputs.apr}
            onChange={(v) => update('apr', v)}
          />
          <NumberInput
            label="Annual Fee"
            prefix={symbol}
            value={inputs.annualFee}
            onChange={(v) => update('annualFee', v)}
          />
          <NumberInput
            label="Joining Fee (Year 1)"
            prefix={symbol}
            value={inputs.joiningFee}
            onChange={(v) => update('joiningFee', v)}
          />
          <NumberInput
            label="Late Fee Amount"
            prefix={symbol}
            value={inputs.lateFeeAmount}
            onChange={(v) => update('lateFeeAmount', v)}
          />
          <NumberInput
            label="Late Payments / Year"
            value={inputs.lateCountPerYear}
            max={12}
            onChange={(v) => update('lateCountPerYear', v)}
          />
          <NumberInput
            label="Foreign Spend / Year"
            prefix={symbol}
            value={inputs.foreignSpendPerYear}
            onChange={(v) => update('foreignSpendPerYear', v)}
          />
          <NumberInput
            label="Forex Markup"
            suffix="%"
            step={0.1}
            value={inputs.forexMarkupPct}
            onChange={(v) => update('forexMarkupPct', v)}
          />
          <NumberInput
            label="Cash Advances / Year"
            prefix={symbol}
            value={inputs.cashAdvanceAmount}
            onChange={(v) => update('cashAdvanceAmount', v)}
          />
          <NumberInput
            label="Cash Advance Fee"
            suffix="%"
            step={0.1}
            value={inputs.cashAdvanceFeePct}
            onChange={(v) => update('cashAdvanceFeePct', v)}
          />
          <NumberInput
            label="Tax Rate (GST / VAT)"
            suffix="%"
            step={0.5}
            value={inputs.taxPct}
            onChange={(v) => update('taxPct', v)}
          />
          <NumberInput
            label="Rewards Rate"
            suffix="%"
            step={0.1}
            value={inputs.rewardsPct}
            onChange={(v) => update('rewardsPct', v)}
          />
          <NumberInput
            label="Reward Value Factor"
            step={0.05}
            value={inputs.rewardsValueFactor}
            onChange={(v) => update('rewardsValueFactor', v)}
            hint="1.0 = face value, 0.75 = 75%"
          />
        </div>

        <div className="mt-5 flex flex-wrap gap-6 border-t border-[#ECE5DC] pt-4 text-xs font-medium text-[#524B43] dark:border-white/10 dark:text-white/75">
          <label className="flex min-h-[44px] cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(inputs.payOnlyMinimum)}
              onChange={(e) =>
                setInputs((prev) => ({
                  ...prev,
                  payOnlyMinimum: e.target.checked,
                }))
              }
              className="h-5 w-5 accent-[#B03A20] cursor-pointer"
            />
            <span>I pay only the minimum (rough yearly estimate)</span>
          </label>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={Boolean(inputs.taxAppliesToInterest)}
              onChange={(e) =>
                setInputs((prev) => ({
                  ...prev,
                  taxAppliesToInterest: e.target.checked,
                }))
              }
              className="h-5 w-5 accent-[#B03A20] cursor-pointer"
            />
            <span>Apply tax to interest charges too</span>
          </label>
        </div>
      </Card>
    </div>
  );
}
