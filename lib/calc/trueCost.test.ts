import { describe, expect, it } from 'vitest';
import { calculateTrueCost } from './trueCost';

describe('calculateTrueCost', () => {
  it('computes itemised fees, interest, rewards, and net cost for a typical cardholder', () => {
    const result = calculateTrueCost({
      monthlySpend: 2000,
      annualFee: 95,
      joiningFee: 0,
      apr: 24,
      carriedBalance: 1500,
      lateFeeAmount: 30,
      lateCountPerYear: 1,
      foreignSpendPerYear: 1000,
      forexMarkupPct: 3,
      cashAdvanceAmount: 200,
      cashAdvanceFeePct: 5,
      taxPct: 0,
      rewardsPct: 1.5,
      rewardsValueFactor: 1.0,
    });

    expect(result.yearlySpend).toBe(24000);
    expect(result.yearlyInterest).toBe(360);
    expect(result.yearlyFees).toEqual({
      annualFee: 95,
      joiningFee: 0,
      lateFees: 30,
      forexMarkup: 30,
      cashAdvanceFees: 10,
      total: 165,
    });
    expect(result.tax).toBe(0);
    expect(result.rewardsValue).toBe(360);
    expect(result.totalYearlyCost).toBe(525);
    expect(result.netCostAfterRewards).toBe(165);
    expect(result.costAsPctOfSpend).toBe(0.69);
    expect(result.verdict.status).toBe('low_cost');
  });

  it('applies tax on fees (e.g. 18% GST) and detects net reward gain', () => {
    const result = calculateTrueCost({
      monthlySpend: 50000,
      annualFee: 1000,
      joiningFee: 1000,
      apr: 42,
      carriedBalance: 0,
      lateFeeAmount: 500,
      lateCountPerYear: 0,
      foreignSpendPerYear: 20000,
      forexMarkupPct: 3.5,
      cashAdvanceAmount: 0,
      cashAdvanceFeePct: 2.5,
      taxPct: 18,
      rewardsPct: 1.5,
      rewardsValueFactor: 0.5,
    });

    expect(result.yearlySpend).toBe(600000);
    expect(result.yearlyInterest).toBe(0);
    expect(result.yearlyFees.total).toBe(2700);
    expect(result.tax).toBe(486);
    expect(result.rewardsValue).toBe(4500);
    expect(result.totalYearlyCost).toBe(3186);
    expect(result.netCostAfterRewards).toBe(-1314);
    expect(result.costAsPctOfSpend).toBe(-0.22);
    expect(result.verdict.status).toBe('net_gain');
  });

  it('handles zero spend without division by zero and clamps negative inputs', () => {
    const result = calculateTrueCost({
      monthlySpend: 0,
      annualFee: -50,
      joiningFee: 0,
      apr: 20,
      carriedBalance: 1000,
      lateFeeAmount: 0,
      lateCountPerYear: 0,
      foreignSpendPerYear: 0,
      forexMarkupPct: 0,
      cashAdvanceAmount: 0,
      cashAdvanceFeePct: 0,
      taxPct: 0,
      rewardsPct: 2,
      rewardsValueFactor: 1,
    });

    expect(result.yearlySpend).toBe(0);
    expect(result.yearlyFees.annualFee).toBe(0);
    expect(result.yearlyInterest).toBe(200);
    expect(result.costAsPctOfSpend).toBe(0);
    expect(result.verdict.status).toBe('high_cost');
  });

  it('taxes interest when taxAppliesToInterest is true and charges interest on new purchases when payOnlyMinimum is true', () => {
    const result = calculateTrueCost({
      monthlySpend: 20000,
      annualFee: 1000,
      joiningFee: 0,
      apr: 42,
      carriedBalance: 10000,
      lateFeeAmount: 0,
      lateCountPerYear: 0,
      foreignSpendPerYear: 0,
      forexMarkupPct: 0,
      cashAdvanceAmount: 0,
      cashAdvanceFeePct: 0,
      taxPct: 18,
      taxAppliesToInterest: true,
      payOnlyMinimum: true,
      rewardsPct: 1,
      rewardsValueFactor: 1,
    });

    // revolvingInterest = 10000 * 0.42 = 4200
    // newPurchaseInterest = (20000 * 0.5) * 0.42 = 4200
    // yearlyInterest = 8400; totalFees = 1000; taxableBase = 9400
    // tax (18% GST) = 9400 * 0.18 = 1692
    expect(result.revolvingInterest).toBe(4200);
    expect(result.newPurchaseInterest).toBe(4200);
    expect(result.yearlyInterest).toBe(8400);
    expect(result.tax).toBe(1692);
    expect(result.totalYearlyCost).toBe(11092);
  });
});
