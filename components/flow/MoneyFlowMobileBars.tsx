'use client';

import type { MoneyFlowModel } from '@/lib/flow/buildFlowData';
import { formatCurrency } from '@/lib/format';

interface MoneyFlowMobileBarsProps {
  model: MoneyFlowModel;
  locale: string;
  currencyCode: string;
}

export function MoneyFlowMobileBars({
  model,
  locale,
  currencyCode,
}: MoneyFlowMobileBarsProps) {
  const fmt = (n: number) => formatCurrency(n, locale, currencyCode, 0);
  const annualSpend = Math.max(1, model.engineResult.yearlySpend);

  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-[#5C544B] dark:text-white/70">
          <span>Annual Spend Allocation ({fmt(annualSpend)})</span>
          <span className="tabular-nums">{model.leakPct.toFixed(1)}% leak</span>
        </div>
        <div className="flex h-7 w-full overflow-hidden rounded-full bg-[#ECE5DC] dark:bg-white/10">
          {model.costStreams.map((s) => {
            const widthPct = Math.max(
              2,
              Math.min(100, (s.amount / annualSpend) * 100),
            );
            return (
              <div
                key={s.key}
                style={{ width: `${widthPct}%`, backgroundColor: s.color }}
                title={`${s.label}: ${fmt(s.amount)}`}
              />
            );
          })}
          <div
            className="flex-1 bg-[#16130F] dark:bg-white/25"
            title={`Merchant Spend: ${fmt(annualSpend)}`}
          />
        </div>
      </div>

      <dl className="divide-y divide-[#ECE5DC] rounded-2xl border border-[#ECE5DC] bg-white px-4 text-sm dark:divide-white/10 dark:border-white/10 dark:bg-white/[0.04]">
        <div className="flex items-center justify-between py-2.5">
          <dt className="flex items-center gap-2 text-[#5C544B] dark:text-white/75">
            <span className="h-2.5 w-2.5 rounded-full bg-[#16130F] dark:bg-white/40" />
            To Merchants
          </dt>
          <dd className="font-semibold tabular-nums text-[#16130F] dark:text-white">
            {fmt(annualSpend)}
          </dd>
        </div>

        {model.costStreams.map((s) => (
          <div key={s.key} className="flex items-center justify-between py-2.5">
            <dt className="flex items-center gap-2 text-[#5C544B] dark:text-white/75">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: s.color }}
              />
              {s.label}
            </dt>
            <dd className="font-semibold tabular-nums text-[#B03A20] dark:text-[#E9876C]">
              {fmt(s.amount)}
            </dd>
          </div>
        ))}

        <div className="flex items-center justify-between py-2.5">
          <dt className="flex items-center gap-2 text-[#5C544B] dark:text-white/75">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D99A2B]" />
            Rewards Returned
          </dt>
          <dd className="font-semibold tabular-nums text-[#7A4F0E] dark:text-[#F3E2BF]">
            +{fmt(model.rewardsReturned)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
