'use client';

import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { formatCurrency } from '@/lib/format';

export interface BreakdownSlice {
  name: string;
  value: number;
  color: string;
}

interface CostBreakdownChartProps {
  slices: BreakdownSlice[];
  locale: string;
  currencyCode: string;
}

export default function CostBreakdownChart({
  slices,
  locale,
  currencyCode,
}: CostBreakdownChartProps) {
  const activeSlices = slices.filter((s) => s.value > 0);

  if (activeSlices.length === 0) {
    return (
      <div className="flex h-56 items-center justify-center rounded-2xl border border-dashed border-[#E3DACF] text-xs text-[#6B635A] dark:border-white/15 dark:text-white/55">
        Zero interest &amp; zero fees — nothing to chart!
      </div>
    );
  }

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={activeSlices}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={56}
            outerRadius={84}
            paddingAngle={3}
            stroke="none"
            animationDuration={450}
          >
            {activeSlices.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(val) =>
              formatCurrency(Number(val ?? 0), locale, currencyCode, 0)
            }
            contentStyle={{
              backgroundColor: '#16130F',
              borderColor: 'rgba(255, 255, 255, 0.15)',
              borderRadius: '14px',
              color: '#F4F1EC',
              fontSize: '12px',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
