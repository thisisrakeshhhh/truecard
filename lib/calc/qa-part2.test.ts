import { describe, expect, it } from 'vitest';
import { calculatePayoff, calculateTrueCost } from '@/lib/calc/index';
import { buildMoneyFlowData } from '@/lib/flow/buildFlowData';
import {
  effectiveAnnualRateFromMonthly,
  simpleAnnualRateFromMonthly,
} from '@/lib/rates/monthlyRate';
import { IN_CONFIG } from '@/data/countries/in';
import { US_CONFIG } from '@/data/countries/us';

describe('QA Part 2 — Hard-coded expected values', () => {
  it('India defaults match engine, /flow INR, and /in worked example', () => {
    const res = calculateTrueCost(IN_CONFIG.defaults);
    expect(res.yearlyInterest).toBe(6300);
    expect(res.yearlyFees.annualFee + res.yearlyFees.joiningFee).toBe(2000);
    expect(res.yearlyFees.lateFees).toBe(750);
    expect(res.yearlyFees.forexMarkup).toBe(875);
    const preTax =
      res.yearlyInterest +
      res.yearlyFees.total;
    expect(preTax).toBe(9925);
    expect(res.tax).toBe(1786.5);
    expect(res.totalYearlyCost).toBe(11711.5);
    expect(res.rewardsValue).toBe(4725);
    expect(res.netCostAfterRewards).toBe(6986.5);

    const flow = buildMoneyFlowData(IN_CONFIG.defaults);
    expect(flow.grossCost).toBe(11711.5);
    expect(flow.netCost).toBe(6986.5);
    expect(flow.rewardsReturned).toBe(4725);
  });

  it('India defaults + cash advance 20000 at 2.5% -> fee 500 and GST +90', () => {
    const base = calculateTrueCost(IN_CONFIG.defaults);
    const withCa = calculateTrueCost({
      ...IN_CONFIG.defaults,
      cashAdvanceAmount: 20000,
      cashAdvanceFeePct: 2.5,
    });
    expect(withCa.yearlyFees.cashAdvanceFees).toBe(500);
    expect(withCa.tax - base.tax).toBe(90);
  });

  it('Zero case -> cost exactly 0, no NaN/-0/Infinity', () => {
    const zero = calculateTrueCost({
      monthlySpend: 0,
      annualFee: 0,
      joiningFee: 0,
      apr: 0,
      carriedBalance: 0,
      lateFeeAmount: 0,
      lateCountPerYear: 0,
      foreignSpendPerYear: 0,
      forexMarkupPct: 0,
      cashAdvanceAmount: 0,
      cashAdvanceFeePct: 0,
      taxPct: 0,
      taxAppliesToInterest: false,
      payOnlyMinimum: false,
      rewardsPct: 0,
      rewardsValueFactor: 0,
    });
    expect(zero.totalYearlyCost).toBe(0);
    expect(Object.is(zero.totalYearlyCost, -0)).toBe(false);
    expect(zero.netCostAfterRewards).toBe(0);
    expect(Object.is(zero.netCostAfterRewards, -0)).toBe(false);
    expect(Number.isFinite(zero.costAsPctOfSpend)).toBe(true);
  });

  it('Net gain case -> spend 100000/mo, 2% rewards at 100% value, no fees -> Net gain', () => {
    const gain = calculateTrueCost({
      monthlySpend: 100000,
      annualFee: 0,
      joiningFee: 0,
      apr: 0,
      carriedBalance: 0,
      lateFeeAmount: 0,
      lateCountPerYear: 0,
      foreignSpendPerYear: 0,
      forexMarkupPct: 0,
      cashAdvanceAmount: 0,
      cashAdvanceFeePct: 0,
      taxPct: 0,
      taxAppliesToInterest: false,
      payOnlyMinimum: false,
      rewardsPct: 2,
      rewardsValueFactor: 1,
    });
    expect(gain.netCostAfterRewards).toBe(-24000);
    expect(gain.verdict.label).toBe('Net gain');
  });

  it('Payoff cases match expected months, interest, and warning', () => {
    const p1 = calculatePayoff({ balance: 5000, apr: 20, payment: 200 });
    expect(p1.months).toBe(33);
    expect(Math.abs(p1.totalInterest - 1522)).toBeLessThanOrEqual(5);

    const p2 = calculatePayoff({ balance: 6500, apr: 22.8, payment: 220 });
    expect(p2.months).toBe(44);
    expect(Math.abs(p2.totalInterest - 3132)).toBeLessThanOrEqual(10);

    const p3 = calculatePayoff({ balance: 5000, apr: 20, payment: 80 });
    expect(p3.isPayoffPossible).toBe(false);
    expect(p3.warning?.toLowerCase()).toContain('never');
  });

  it('Monthly-rate check: 3.5%/mo -> 42% simple, 51.1% effective (+/-0.1)', () => {
    expect(simpleAnnualRateFromMonthly(3.5)).toBe(42);
    expect(Math.abs(effectiveAnnualRateFromMonthly(3.5) - 51.1)).toBeLessThanOrEqual(0.1);
  });

  it('US edition defaults: gross 573.40, rewards 396.00, net loss 177.40', () => {
    const us = calculateTrueCost(US_CONFIG.defaults);
    expect(us.totalYearlyCost).toBe(573.4);
    expect(us.rewardsValue).toBe(396);
    expect(us.netCostAfterRewards).toBe(177.4);
  });
});
