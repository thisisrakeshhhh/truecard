'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export interface RateComparisonPoint {
  name: string;
  ratePct: number;
  color: string;
}

interface PresentBiasChartProps {
  data: RateComparisonPoint[];
}

export default function PresentBiasChart({ data }: PresentBiasChartProps) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(107,99,90,0.2)" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: '#5C544B' }}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#5C544B' }}
            width={58}
            tickFormatter={(v) => `${v}%`}
          />
          <Tooltip
            formatter={(val) => `${Number(val ?? 0).toFixed(1)}%`}
            contentStyle={{
              backgroundColor: '#16130F',
              borderColor: 'rgba(255, 255, 255, 0.15)',
              borderRadius: '14px',
              color: '#F4F1EC',
              fontSize: '12px',
            }}
          />
          <Bar dataKey="ratePct" radius={[8, 8, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
