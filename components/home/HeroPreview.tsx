'use client';

import { ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Slider } from '@/components/ui/Slider';
import { calculateTrueCost } from '@/lib/calc';
import { formatCurrency } from '@/lib/format';

export function HeroPreview() {
  const [monthlySpend, setMonthlySpend] = useState(2000);
  const [carriedBalance, setCarriedBalance] = useState(1500);
  const [annualFee, setAnnualFee] = useState(95);

  const result = useMemo(
    () =>
      calculateTrueCost({
        monthlySpend,
        annualFee,
        joiningFee: 0,
        apr: 22.8,
        carriedBalance,
        lateFeeAmount: 32,
        lateCountPerYear: 1,
        foreignSpendPerYear: 1000,
        forexMarkupPct: 3.0,
        cashAdvanceAmount: 0,
        cashAdvanceFeePct: 5.0,
        taxPct: 0,
        rewardsPct: 1.5,
        rewardsValueFactor: 1.0,
      }),
    [monthlySpend, carriedBalance, annualFee],
  );

  const fmt = (n: number) => formatCurrency(n, 'en-US', 'USD', 0);

  return (
    <Card glow="teal" className="relative overflow-hidden">
      <div className="mb-4 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-600 dark:text-teal-300">
          <Sparkles className="h-3.5 w-3.5" />
          Live Preview
        </span>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          US Default (22.8% APR)
        </span>
      </div>

      <div className="space-y-4">
        <Slider
          label="Monthly Spend"
          value={monthlySpend}
          min={200}
          max={8000}
          step={100}
          displayValue={`${fmt(monthlySpend)}/mo`}
          onChange={setMonthlySpend}
        />
        <Slider
          label="Carried Balance"
          value={carriedBalance}
          min={0}
          max={10000}
          step={100}
          displayValue={fmt(carriedBalance)}
          onChange={setCarriedBalance}
        />
        <Slider
          label="Annual Fee"
          value={annualFee}
          min={0}
          max={695}
          step={5}
          displayValue={fmt(annualFee)}
          onChange={setAnnualFee}
        />
      </div>

      <div className="mt-6 rounded-xl border border-slate-200/80 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Estimated Net Yearly Cost
          </span>
          <span
            className={`text-2xl font-extrabold ${
              result.netCostAfterRewards < 0
                ? 'text-teal-500'
                : 'text-rose-500'
            }`}
          >
            <AnimatedNumber
              value={result.netCostAfterRewards}
              formatter={(n) =>
                n < 0 ? `+${fmt(Math.abs(n))} gain` : `${fmt(n)}/yr`
              }
            />
          </span>
        </div>
        <div className="mt-2 flex justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Gross fees &amp; interest: {fmt(result.totalYearlyCost)}</span>
          <span>Rewards: {fmt(result.rewardsValue)}</span>
        </div>
      </div>

      <div className="mt-5">
        <Link href="/calculator" className="block">
          <Button className="w-full" size="md">
            Open Full Calculator
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </Card>
  );
}
