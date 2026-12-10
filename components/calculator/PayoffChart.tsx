'use client';

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { PayoffMonth } from '@/lib/calc';
import { formatCurrency } from '@/lib/format';

interface PayoffChartProps {
  schedule: PayoffMonth[];
  scheduleWithExtra?: PayoffMonth[];
  locale: string;
  currencyCode: string;
}

export default function PayoffChart({
  schedule,
  scheduleWithExtra,
  locale,
  currencyCode,
}: PayoffChartProps) {
  const maxLen = Math.max(
    schedule.length,
    scheduleWithExtra ? scheduleWithExtra.length : 0,
  );

  if (maxLen === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        Enter a valid payment above monthly interest to view the payoff curve.
      </div>
    );
  }

  // Sample down to ~48 points if schedule is very long for crisp rendering
  const step = Math.max(1, Math.ceil(maxLen / 48));
  const data: Array<{ month: number; baseline?: number; boosted?: number }> =
    [];

  for (let i = 0; i < maxLen; i += step) {
    data.push({
      month: i + 1,
      baseline: schedule[i]?.endingBalance,
      boosted: scheduleWithExtra?.[i]?.endingBalance,
    });
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            tickFormatter={(m) => `M${m}`}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            width={65}
            tickFormatter={(v) =>
              formatCurrency(Number(v), locale, currencyCode, 0)
            }
          />
          <Tooltip
            formatter={(val) =>
              formatCurrency(Number(val ?? 0), locale, currencyCode, 0)
            }
            labelFormatter={(m) => `Month ${m}`}
            contentStyle={{
              backgroundColor: 'rgba(15, 23, 42, 0.92)',
              borderColor: 'rgba(148, 163, 184, 0.25)',
              borderRadius: '12px',
              color: '#f8fafc',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px' }} />
          <Line
            type="monotone"
            dataKey="baseline"
            name="Current Payment"
            stroke="#8b5cf6"
            strokeWidth={2.5}
            dot={false}
          />
          {scheduleWithExtra && scheduleWithExtra.length > 0 && (
            <Line
              type="monotone"
              dataKey="boosted"
              name="With Extra Payment"
              stroke="#2dd4bf"
              strokeWidth={2.5}
              dot={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
