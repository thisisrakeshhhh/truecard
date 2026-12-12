'use client';

import { Check, Copy, RotateCcw } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { NumberInput } from '@/components/ui/NumberInput';
import { PRESENT_BIAS_EVIDENCE } from '@/data/brain/presentBias';
import {
  DEFAULT_PRESENT_BIAS_CHOICES,
  evaluatePresentBias,
  type ChoiceSelection,
} from '@/lib/brain/presentBias';
import type { RateComparisonPoint } from './PresentBiasChart';

const PresentBiasChart = dynamic(() => import('./PresentBiasChart'), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 items-center justify-center rounded-2xl bg-[#FBF9F6] text-xs text-[#5C544B] dark:bg-white/[0.04] dark:text-white/70">
      Loading comparison chart…
    </div>
  ),
});

const SYMBOLS = ['$', '£', 'CA$', 'A$', '₹', 'AED ', '€'];

const DEFAULT_SELECTIONS: Record<string, ChoiceSelection> = {
  c1: 'now',
  c2: 'now',
  c3: 'later',
  c4: 'later',
  c5: 'later',
};

export function PresentBiasClient() {
  const searchParams = useSearchParams();
  const [symbol, setSymbol] = useState('$');
  const [selections, setSelections] =
    useState<Record<string, ChoiceSelection>>(DEFAULT_SELECTIONS);
  const [cardApr, setCardApr] = useState(22.8);
  const [savingsRate, setSavingsRate] = useState(4.0);
  const [showResults, setShowResults] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const sym = searchParams.get('sym');
    if (sym && SYMBOLS.includes(sym)) {
      setSymbol(sym);
    }
    const apr = searchParams.get('apr');
    if (apr !== null) {
      const parsed = parseFloat(apr);
      if (Number.isFinite(parsed) && parsed >= 0) setCardApr(parsed);
    }
    const sav = searchParams.get('sav');
    if (sav !== null) {
      const parsed = parseFloat(sav);
      if (Number.isFinite(parsed) && parsed >= 0) setSavingsRate(parsed);
    }
    const c = searchParams.get('c');
    if (c) {
      const parts = c.split(',');
      if (parts.length === DEFAULT_PRESENT_BIAS_CHOICES.length) {
        const next: Record<string, ChoiceSelection> = {};
        DEFAULT_PRESENT_BIAS_CHOICES.forEach((choice, i) => {
          next[choice.id] = parts[i] === 'l' ? 'later' : 'now';
        });
        setSelections(next);
        setShowResults(true);
      }
    }
  }, [searchParams]);

  const summary = useMemo(
    () => evaluatePresentBias(DEFAULT_PRESENT_BIAS_CHOICES, selections),
    [selections],
  );

  const chartData: RateComparisonPoint[] = useMemo(() => {
    const points: RateComparisonPoint[] = [
      { name: 'Savings Rate', ratePct: savingsRate, color: '#5C544B' },
      { name: 'Your Card APR', ratePct: cardApr, color: '#B03A20' },
    ];
    if (summary.switchingPointPct !== null) {
      points.push({
        name: 'Switching Point',
        ratePct: summary.switchingPointPct,
        color: '#D99A2B',
      });
    }
    return points;
  }, [savingsRate, cardApr, summary.switchingPointPct]);

  const handleCopyLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('sym', symbol);
    url.searchParams.set('apr', String(cardApr));
    url.searchParams.set('sav', String(savingsRate));
    url.searchParams.set(
      'c',
      DEFAULT_PRESENT_BIAS_CHOICES.map((ch) =>
        selections[ch.id] === 'later' ? 'l' : 'n',
      ).join(','),
    );
    window.history.replaceState({}, '', url.toString());
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const resetAll = () => {
    setSelections(DEFAULT_SELECTIONS);
    setCardApr(22.8);
    setSavingsRate(4.0);
  };

  return (
    <div className="space-y-8">
      {/* Currency & Benchmark Rate Inputs */}
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ECE5DC] pb-4 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#5C544B] dark:text-white/75">
              Currency Symbol (no conversion)
            </span>
            {SYMBOLS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSymbol(s)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  symbol === s
                    ? 'bg-[#16130F] text-white dark:bg-[#B03A20]'
                    : 'border border-[#E3DACF] bg-white text-[#16130F] hover:border-[#B03A20] dark:border-white/15 dark:bg-white/5 dark:text-white'
                }`}
              >
                {s.trim()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E3DACF] bg-[#FBF9F6] px-3 py-1 text-xs font-semibold text-[#524B43] hover:border-[#B03A20] dark:border-white/15 dark:bg-white/5 dark:text-white/75 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <NumberInput
            label="Your Credit Card APR"
            suffix="%"
            step={0.1}
            value={cardApr}
            onChange={setCardApr}
          />
          <NumberInput
            label="Typical Savings Rate"
            suffix="%"
            step={0.1}
            value={savingsRate}
            onChange={setSavingsRate}
          />
        </div>
      </Card>

      {/* 5 Interactive Choices */}
      <Card>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE5DC] pb-4 dark:border-white/10">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
              Five Hypothetical Timing Choices
            </h2>
            <p className="text-xs text-[#5C544B] dark:text-white/70">
              Select which option you prefer in each pair. Nothing is saved or sent anywhere.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={handleCopyLink}>
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#B03A20]" />
                Link Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy Share Link
              </>
            )}
          </Button>
        </div>

        <div className="divide-y divide-[#ECE5DC] dark:divide-white/10">
          {summary.choices.map((c, idx) => (
            <div
              key={c.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <p className="text-sm font-semibold text-[#16130F] dark:text-white">
                  {idx + 1}. Receive {symbol}
                  {c.nowAmount} now or {symbol}
                  {c.laterAmount} in {c.months}{' '}
                  {c.months === 1 ? 'month' : 'months'}
                </p>
                {showResults && (
                  <p className="mt-0.5 text-xs text-[#5C544B] tabular-nums dark:text-white/70">
                    Implied annual rate:{' '}
                    <strong className="text-[#16130F] dark:text-white">
                      {c.impliedAnnualRatePct.toFixed(1)}%
                    </strong>{' '}
                    (+{c.premiumPct.toFixed(0)}% over {c.months}{' '}
                    {c.months === 1 ? 'mo' : 'mo'})
                  </p>
                )}
              </div>

              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setSelections((prev) => ({ ...prev, [c.id]: 'now' }))
                  }
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    c.selection === 'now'
                      ? 'bg-[#16130F] text-white dark:bg-[#B03A20]'
                      : 'border border-[#E3DACF] bg-[#FBF9F6] text-[#16130F] hover:border-[#B03A20] dark:border-white/15 dark:bg-white/5 dark:text-white'
                  }`}
                >
                  {symbol}
                  {c.nowAmount} now
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSelections((prev) => ({ ...prev, [c.id]: 'later' }))
                  }
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    c.selection === 'later'
                      ? 'bg-[#B03A20] text-white'
                      : 'border border-[#E3DACF] bg-[#FBF9F6] text-[#16130F] hover:border-[#B03A20] dark:border-white/15 dark:bg-white/5 dark:text-white'
                  }`}
                >
                  {symbol}
                  {c.laterAmount} in {c.months}m
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex justify-end">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShowResults((prev) => !prev)}
          >
            {showResults ? 'Hide Implied Rates' : 'Show Implied Rates'}
          </Button>
        </div>
      </Card>

      {/* Results & Comparison */}
      {showResults && (
        <div className="rounded-[28px] bg-[#16130F] p-2 shadow-xl shadow-black/10">
          <div className="space-y-6 rounded-[22px] bg-[#FBF9F6] p-6 text-[#16130F] dark:bg-[#1E1A15] dark:text-[#F4F1EC]">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[#ECE5DC] bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
                <p className="text-xs text-[#5C544B] dark:text-white/70">
                  Switching Point (Lowest Accepted Rate)
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-[#B03A20] dark:text-[#E9876C]">
                  {summary.switchingPointPct !== null
                    ? `${summary.switchingPointPct.toFixed(1)}% / yr`
                    : 'Above 791.6%'}
                </p>
              </div>

              <div className="rounded-2xl border border-[#ECE5DC] bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
                <p className="text-xs text-[#5C544B] dark:text-white/70">
                  Your Card APR
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-[#16130F] dark:text-white">
                  {cardApr.toFixed(1)}% / yr
                </p>
              </div>

              <div className="rounded-2xl border border-[#ECE5DC] bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
                <p className="text-xs text-[#5C544B] dark:text-white/70">
                  Typical Savings Rate
                </p>
                <p className="mt-1 font-display text-2xl font-semibold text-[#524B43] dark:text-white/80">
                  {savingsRate.toFixed(1)}% / yr
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-[#ECE5DC] bg-white p-4 text-sm leading-relaxed text-[#3E3730] dark:border-white/10 dark:bg-white/[0.04] dark:text-white/80">
              {summary.switchingPointPct === null ? (
                <p>
                  In this set of choices, none of the offered delayed premiums
                  (up to <strong>791.6% annualized</strong>) were selected over
                  receiving the money immediately. That reflects a higher
                  preference for immediate funds relative to the options shown.
                </p>
              ) : (
                <p>
                  Your switching point is{' '}
                  <strong>{summary.switchingPointPct.toFixed(1)}% annualized</strong>{' '}
                  (+{summary.switchingPremiumPct?.toFixed(0)}% nominal premium).
                  Compared with your inputs, that rate is{' '}
                  {summary.switchingPointPct > cardApr
                    ? 'above'
                    : summary.switchingPointPct < cardApr
                      ? 'below'
                      : 'equal to'}{' '}
                  your credit card APR ({cardApr.toFixed(1)}%) and{' '}
                  {summary.switchingPointPct > savingsRate
                    ? 'above'
                    : summary.switchingPointPct < savingsRate
                      ? 'below'
                      : 'equal to'}{' '}
                  your savings rate ({savingsRate.toFixed(1)}%). This simply
                  illustrates the mathematical trade-off between timing and
                  borrowing/saving rates.
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-[#ECE5DC] bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <PresentBiasChart data={chartData} />
            </div>
          </div>
        </div>
      )}

      {/* Evidence Section (omits TODO entries until verified sources are added) */}
      {(() => {
        const readySources = PRESENT_BIAS_EVIDENCE.sources.filter(
          (src) =>
            !src.title.includes('TODO') &&
            !src.citation.includes('TODO') &&
            !src.note.includes('TODO'),
        );
        if (readySources.length === 0) return null;
        return (
          <Card>
            <div className="border-b border-[#ECE5DC] pb-3 dark:border-white/10">
              <h2 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
                Evidence &amp; Sources
              </h2>
              <p className="text-xs text-[#5C544B] dark:text-white/70">
                Last updated: {PRESENT_BIAS_EVIDENCE.lastUpdated}
              </p>
            </div>
            <ul className="mt-4 space-y-3 text-sm text-[#524B43] dark:text-white/75">
              {readySources.map((src) => (
                <li
                  key={src.id}
                  className="rounded-2xl border border-[#ECE5DC] bg-[#FBF9F6] p-4 dark:border-white/10 dark:bg-white/[0.04]"
                >
                  <p className="font-semibold text-[#16130F] dark:text-white">
                    {src.title}
                  </p>
                  <p className="mt-1 text-xs">{src.citation}</p>
                  <p className="mt-1 text-xs text-[#5C544B] dark:text-white/65">
                    {src.note}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        );
      })()}
    </div>
  );
}
