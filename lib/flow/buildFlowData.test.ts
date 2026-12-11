import { describe, expect, it } from 'vitest';
import { IN_CONFIG, US_CONFIG } from '@/data/countries';
import { calculateTrueCost } from '@/lib/calc';
import { buildMoneyFlowData } from './buildFlowData';

describe('buildMoneyFlowData', () => {
  it('matches engine gross cost, net cost, and leak % for US defaults', () => {
    const engine = calculateTrueCost(US_CONFIG.defaults);
    const flow = buildMoneyFlowData(US_CONFIG.defaults);

    const costLinkSum = flow.links
      .filter((l) => l.category === 'cost')
      .reduce((acc, l) => acc + l.value, 0);

    expect(flow.grossCost).toBe(engine.totalYearlyCost);
    expect(costLinkSum).toBeCloseTo(engine.totalYearlyCost, 2);
    expect(flow.rewardsReturned).toBe(engine.rewardsValue);
    expect(flow.netCost).toBe(engine.netCostAfterRewards);
    expect(flow.leakPct).toBeCloseTo(
      (engine.totalYearlyCost / engine.yearlySpend) * 100,
      2,
    );
  });

  it('matches engine gross cost and net cost for India defaults (18% GST on fees + interest)', () => {
    const engine = calculateTrueCost(IN_CONFIG.defaults);
    const flow = buildMoneyFlowData(IN_CONFIG.defaults);

    const costLinkSum = flow.links
      .filter((l) => l.category === 'cost')
      .reduce((acc, l) => acc + l.value, 0);

    expect(flow.grossCost).toBe(engine.totalYearlyCost);
    expect(costLinkSum).toBeCloseTo(engine.totalYearlyCost, 2);
    expect(flow.netCost).toBe(engine.netCostAfterRewards);
  });

  it('handles zero spend without NaN or division by zero', () => {
    const zeroInput = {
      ...US_CONFIG.defaults,
      monthlySpend: 0,
      annualFee: 0,
      carriedBalance: 0,
      lateCountPerYear: 0,
      foreignSpendPerYear: 0,
    };
    const engine = calculateTrueCost(zeroInput);
    const flow = buildMoneyFlowData(zeroInput);

    expect(flow.grossCost).toBe(engine.totalYearlyCost);
    expect(flow.netCost).toBe(engine.netCostAfterRewards);
    expect(flow.leakPct).toBe(0);
    expect(Number.isNaN(flow.leakPct)).toBe(false);
  });
});
