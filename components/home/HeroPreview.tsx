'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import { US_CONFIG } from '@/data/countries';
import { calculateTrueCost } from '@/lib/calc';
import { formatCurrency } from '@/lib/format';

export function HeroPreview() {
  const [monthlySpend, setMonthlySpend] = useState(
    US_CONFIG.defaults.monthlySpend,
  );
  const [carriedBalance, setCarriedBalance] = useState(
    US_CONFIG.defaults.carriedBalance,
  );
  const [annualFee, setAnnualFee] = useState(US_CONFIG.defaults.annualFee);

  const result = useMemo(
    () =>
      calculateTrueCost({
        ...US_CONFIG.defaults,
        monthlySpend,
        carriedBalance,
        annualFee,
      }),
    [monthlySpend, carriedBalance, annualFee],
  );

  const fmt = (n: number) =>
    formatCurrency(
      n,
      US_CONFIG.currency.locale,
      US_CONFIG.currency.code,
      0,
    );

  return (
    <div className="rounded-[28px] bg-white/[0.06] p-2 ring-1 ring-white/15">
      <div className="rounded-[22px] bg-[#FBF9F6] p-5 text-[#16130F] sm:p-6 sm:shadow-2xl sm:shadow-black/40 dark:bg-[#1E1A16] dark:text-[#F4F1EC]">
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#ECE5DC] pb-3 dark:border-white/10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#B03A20] px-2.5 py-0.5 text-[11px] font-semibold text-white">
            Live Preview
          </span>
          <span className="text-xs font-medium text-[#5C544B] tabular-nums dark:text-white/75">
            US Default • {US_CONFIG.defaults.apr}% APR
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

        <div className="mt-5 rounded-2xl border border-[#ECE5DC] bg-white p-4 dark:border-white/10 dark:bg-white/[0.04]">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-xs font-medium text-[#524B43] dark:text-white/75">
              Estimated Net Yearly Outcome
            </span>
            <span
              className={`whitespace-nowrap font-display text-lg font-semibold tabular-nums sm:text-xl ${
                result.netCostAfterRewards <= 0
                  ? 'text-[#16130F] dark:text-white'
                  : 'text-[#B03A20] dark:text-[#E9876C]'
              }`}
            >
              <AnimatedNumber
                value={Math.abs(result.netCostAfterRewards)}
                formatter={(n) =>
                  result.netCostAfterRewards < 0
                    ? `You gain ${fmt(n)} a year`
                    : result.netCostAfterRewards === 0
                      ? `Break even (${fmt(0)})`
                      : `You lose ${fmt(n)} a year`
                }
              />
            </span>
          </div>
          <div className="mt-2 flex justify-between text-xs text-[#5C544B] tabular-nums dark:text-white/75">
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
