import {
  calculateTrueCost,
  round2,
  type TrueCostInput,
  type TrueCostResult,
} from '@/lib/calc';

export interface FlowNode {
  name: string;
}

export interface FlowLink {
  source: number;
  target: number;
  value: number;
  color: string;
  category: 'merchant' | 'cost' | 'reward';
}

export interface CostStreamItem {
  key: string;
  label: string;
  amount: number;
  color: string;
}

export interface MoneyFlowModel {
  engineResult: TrueCostResult;
  nodes: FlowNode[];
  links: FlowLink[];
  costStreams: CostStreamItem[];
  grossCost: number;
  rewardsReturned: number;
  netCost: number;
  leakPct: number;
}

/**
 * Maps the credit card cost engine output into an acyclic Sankey graph and summary metrics
 * without modifying or duplicating any engine math.
 */
export function buildMoneyFlowData(input: TrueCostInput): MoneyFlowModel {
  const engineResult = calculateTrueCost(input);

  const rawCostStreams: CostStreamItem[] = [
    {
      key: 'interest',
      label: 'Interest',
      amount: engineResult.yearlyInterest,
      color: '#B03A20',
    },
    {
      key: 'annualFees',
      label: 'Annual & Joining Fees',
      amount: round2(
        engineResult.yearlyFees.annualFee + engineResult.yearlyFees.joiningFee,
      ),
      color: '#16130F',
    },
    {
      key: 'lateFees',
      label: 'Late Fees',
      amount: engineResult.yearlyFees.lateFees,
      color: '#D99A2B',
    },
    {
      key: 'forex',
      label: 'Forex Markup',
      amount: engineResult.yearlyFees.forexMarkup,
      color: '#5C544B',
    },
    {
      key: 'cashAdvance',
      label: 'Cash Advance Fees',
      amount: engineResult.yearlyFees.cashAdvanceFees,
      color: '#E9876C',
    },
    {
      key: 'tax',
      label: 'Tax (GST / VAT)',
      amount: engineResult.tax,
      color: '#8C7E70',
    },
  ];

  const costStreams = rawCostStreams.filter((item) => item.amount > 0);

  const nodes: FlowNode[] = [{ name: 'Annual Card Spend' }];
  const links: FlowLink[] = [];

  if (engineResult.yearlySpend > 0) {
    const merchantIdx = nodes.length;
    nodes.push({ name: 'Merchants' });
    links.push({
      source: 0,
      target: merchantIdx,
      value: engineResult.yearlySpend,
      color: '#A39689',
      category: 'merchant',
    });
  }

  for (const stream of costStreams) {
    const idx = nodes.length;
    nodes.push({ name: stream.label });
    links.push({
      source: 0,
      target: idx,
      value: stream.amount,
      color: stream.color,
      category: 'cost',
    });
  }

  if (engineResult.rewardsValue > 0) {
    const rewardSourceIdx = nodes.length;
    nodes.push({ name: 'Issuer Rewards' });
    const rewardTargetIdx = nodes.length;
    nodes.push({ name: 'Rewards Returned to You' });
    links.push({
      source: rewardSourceIdx,
      target: rewardTargetIdx,
      value: engineResult.rewardsValue,
      color: '#D99A2B',
      category: 'reward',
    });
  }

  const grossCost = round2(
    costStreams.reduce((sum, item) => sum + item.amount, 0),
  );
  const rewardsReturned = engineResult.rewardsValue;
  const netCost = round2(grossCost - rewardsReturned);
  const leakPct =
    engineResult.yearlySpend > 0
      ? round2((grossCost / engineResult.yearlySpend) * 100)
      : 0;

  return {
    engineResult,
    nodes,
    links,
    costStreams,
    grossCost,
    rewardsReturned,
    netCost,
    leakPct,
  };
}
