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
import { useTheme } from '@/components/layout/ThemeProvider';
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
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const tickFill = isDark ? '#C8C0B6' : '#5C544B';
  const baselineStroke = isDark ? '#E9876C' : '#C2462A';
  const boostedStroke = isDark ? '#F4F1EC' : '#16130F';

  const maxLen = Math.max(
    schedule.length,
    scheduleWithExtra ? scheduleWithExtra.length : 0,
  );

  if (maxLen === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-[#E3DACF] text-xs text-[#6B635A] dark:border-white/15 dark:text-white/55">
        Enter a valid payment above monthly interest to view the payoff curve.
      </div>
    );
  }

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
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(107,99,90,0.2)" />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11, fill: tickFill }}
            tickFormatter={(m) => `M${m}`}
          />
          <YAxis
            tick={{ fontSize: 11, fill: tickFill }}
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
              backgroundColor: '#16130F',
              borderColor: 'rgba(255, 255, 255, 0.15)',
              borderRadius: '14px',
              color: '#F4F1EC',
              fontSize: '12px',
            }}
          />
          <Legend wrapperStyle={{ fontSize: '12px', color: tickFill }} />
          <Line
            type="monotone"
            dataKey="baseline"
            name="Current Payment"
            stroke={baselineStroke}
            strokeWidth={2.5}
            dot={false}
          />
          {scheduleWithExtra && scheduleWithExtra.length > 0 && (
            <Line
              type="monotone"
              dataKey="boosted"
              name="With Extra Payment"
              stroke={boostedStroke}
              strokeWidth={2.5}
              dot={false}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
