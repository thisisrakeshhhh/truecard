'use client';

import {
  Layer,
  Rectangle,
  ResponsiveContainer,
  Sankey,
  Tooltip,
} from 'recharts';
import { formatCurrency } from '@/lib/format';
import type { MoneyFlowModel } from '@/lib/flow/buildFlowData';

interface MoneyFlowChartProps {
  model: MoneyFlowModel;
  locale: string;
  currencyCode: string;
}

interface CustomNodeProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  index?: number;
  payload?: {
    name?: string;
    value?: number;
  };
  containerWidth?: number;
  fmt: (n: number) => string;
}

function FlowCustomNode({
  x = 0,
  y = 0,
  width = 12,
  height = 20,
  payload,
  containerWidth = 700,
  fmt,
}: CustomNodeProps) {
  const isLeft = x < containerWidth / 2;
  const label = payload?.name ?? '';
  const val = payload?.value ?? 0;
  const textX = isLeft ? x + width + 8 : x - 8;
  const anchor = isLeft ? 'start' : 'end';

  return (
    <Layer>
      <Rectangle
        x={x}
        y={y}
        width={width}
        height={Math.max(4, height)}
        fill={label.includes('Reward') ? '#D99A2B' : '#16130F'}
        rx={4}
      />
      <text
        x={textX}
        y={y + Math.max(4, height) / 2 - 4}
        textAnchor={anchor}
        fontSize={12}
        fontWeight={600}
        fill="#16130F"
      >
        {label}
      </text>
      <text
        x={textX}
        y={y + Math.max(4, height) / 2 + 11}
        textAnchor={anchor}
        fontSize={11}
        fill="#5C544B"
      >
        {fmt(val)}
      </text>
    </Layer>
  );
}

interface CustomLinkProps {
  sourceX?: number;
  targetX?: number;
  sourceY?: number;
  targetY?: number;
  sourceControlX?: number;
  targetControlX?: number;
  linkWidth?: number;
  payload?: {
    color?: string;
  };
}

function FlowCustomLink({
  sourceX = 0,
  targetX = 0,
  sourceY = 0,
  targetY = 0,
  sourceControlX = 0,
  targetControlX = 0,
  linkWidth = 2,
  payload,
}: CustomLinkProps) {
  const color = payload?.color ?? '#A39689';
  return (
    <path
      d={`
        M${sourceX},${sourceY}
        C${sourceControlX},${sourceY} ${targetControlX},${targetY} ${targetX},${targetY}
      `}
      fill="none"
      stroke={color}
      strokeOpacity={0.45}
      strokeWidth={Math.max(2, linkWidth)}
    />
  );
}

export default function MoneyFlowChart({
  model,
  locale,
  currencyCode,
}: MoneyFlowChartProps) {
  const fmt = (n: number) => formatCurrency(n, locale, currencyCode, 0);

  if (model.links.length === 0) {
    return (
      <div className="flex h-[380px] items-center justify-center rounded-2xl border border-dashed border-[#E3DACF] text-sm text-[#5C544B] dark:border-white/15 dark:text-white/70">
        Enter annual spend or card fees to visualize your money flow.
      </div>
    );
  }

  const totalOutflow =
    model.engineResult.yearlySpend + model.grossCost || 1;

  return (
    <div>
      {/* Desktop / Tablet Sankey */}
      <div className="hidden h-[380px] w-full sm:block">
        <ResponsiveContainer width="100%" height="100%">
          <Sankey
            data={{ nodes: model.nodes, links: model.links }}
            nodeWidth={12}
            nodePadding={22}
            margin={{ top: 18, right: 170, bottom: 18, left: 140 }}
            link={<FlowCustomLink />}
            node={(nodeProps) => (
              <FlowCustomNode
                {...nodeProps}
                fmt={fmt}
                containerWidth={680}
              />
            )}
          >
            <Tooltip
              formatter={(value) => fmt(Number(value ?? 0))}
              contentStyle={{
                backgroundColor: '#16130F',
                borderColor: 'rgba(255, 255, 255, 0.15)',
                borderRadius: '14px',
                color: '#F4F1EC',
                fontSize: '12px',
              }}
            />
          </Sankey>
        </ResponsiveContainer>
      </div>

      {/* Mobile Stacked Bar Breakdown */}
      <div className="space-y-4 sm:hidden">
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#16130F] dark:text-white">
            <span>Outflow Breakdown</span>
            <span className="tabular-nums">{fmt(totalOutflow)}</span>
          </div>
          <div className="flex h-6 w-full overflow-hidden rounded-full bg-[#ECE5DC] dark:bg-white/10">
            {model.engineResult.yearlySpend > 0 && (
              <div
                title={`Merchants: ${fmt(model.engineResult.yearlySpend)}`}
                style={{
                  width: `${(model.engineResult.yearlySpend / totalOutflow) * 100}%`,
                  backgroundColor: '#A39689',
                }}
              />
            )}
            {model.costStreams.map((stream) => (
              <div
                key={stream.key}
                title={`${stream.label}: ${fmt(stream.amount)}`}
                style={{
                  width: `${(stream.amount / totalOutflow) * 100}%`,
                  backgroundColor: stream.color,
                }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-2 rounded-2xl border border-[#ECE5DC] bg-white p-3.5 text-xs dark:border-white/10 dark:bg-white/[0.04]">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-medium text-[#16130F] dark:text-white">
              <span className="h-2.5 w-2.5 rounded-full bg-[#A39689]" />
              Merchants (Spend)
            </span>
            <span className="font-semibold tabular-nums">
              {fmt(model.engineResult.yearlySpend)}
            </span>
          </div>
          {model.costStreams.map((stream) => (
            <div key={stream.key} className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-[#524B43] dark:text-white/75">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: stream.color }}
                />
                {stream.label}
              </span>
              <span className="font-semibold tabular-nums text-[#B03A20] dark:text-[#E9876C]">
                {fmt(stream.amount)}
              </span>
            </div>
          ))}
        </div>

        {model.rewardsReturned > 0 && (
          <div className="flex items-center justify-between rounded-2xl border border-[#D99A2B]/40 bg-[#F3E2BF]/50 px-4 py-3 text-xs font-semibold text-[#7A4F0E] dark:bg-[#D99A2B]/15 dark:text-[#F3E2BF]">
            <span>Rewards Returned to You (Separate Stream)</span>
            <span className="tabular-nums">+{fmt(model.rewardsReturned)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
