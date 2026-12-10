'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Button } from '@/components/ui/Button';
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
    <div className="rounded-[28px] bg-white/[0.06] p-2 ring-1 ring-white/15">
      <div className="rounded-[22px] bg-[#FBF9F6] p-5 text-[#16130F] shadow-2xl shadow-black/40 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#ECE5DC] pb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#C2462A] px-2.5 py-0.5 text-[11px] font-semibold text-white">
            Live Preview
          </span>
          <span className="text-xs font-medium text-[#857B70] tabular-nums">
            US Default • 22.8% APR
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

        <div className="mt-5 rounded-2xl border border-[#ECE5DC] bg-white p-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-medium text-[#6B635A]">
              Estimated Net Yearly Cost
            </span>
            <span
              className={`font-display text-2xl font-semibold tabular-nums ${
                result.netCostAfterRewards < 0
                  ? 'text-[#16130F]'
                  : 'text-[#C2462A]'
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
          <div className="mt-2 flex justify-between text-xs text-[#857B70] tabular-nums">
            <span>Gross fees &amp; interest: {fmt(result.totalYearlyCost)}</span>
            <span>Rewards: {fmt(result.rewardsValue)}</span>
          </div>
        </div>

        <div className="mt-4">
          <Link href="/calculator" className="block">
            <Button variant="secondary" className="w-full" size="md">
              Open Full Calculator
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
