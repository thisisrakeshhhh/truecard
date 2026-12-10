import { describe, expect, it } from 'vitest';
import { calculatePayoff, calculateTrueCost, type TrueCostInput } from './index';

const INDIA_BASE: TrueCostInput = {
  monthlySpend: 35000,
  annualFee: 1000,
  joiningFee: 1000,
  apr: 42,
  carriedBalance: 15000,
  lateFeeAmount: 750,
  lateCountPerYear: 1,
  foreignSpendPerYear: 25000,
  forexMarkupPct: 3.5,
  cashAdvanceAmount: 0,
  cashAdvanceFeePct: 2.5,
  taxPct: 18,
  taxAppliesToInterest: true,
  payOnlyMinimum: false,
  rewardsPct: 1.5,
  rewardsValueFactor: 0.75,
};

describe('QA Part 1: True Cost Engine', () => {
  it('A. India defaults with 18% GST on fees AND interest', () => {
    const res = calculateTrueCost(INDIA_BASE);
    expect(res.yearlyInterest).toBe(6300);
    expect(res.yearlyFees.annualFee + res.yearlyFees.joiningFee).toBe(2000);
    expect(res.yearlyFees.lateFees).toBe(750);
    expect(res.yearlyFees.forexMarkup).toBe(875);
    expect(res.yearlyInterest + res.yearlyFees.total).toBe(9925);
    expect(res.tax).toBe(1786.5);
    expect(res.totalYearlyCost).toBe(11711.5);
    expect(res.rewardsValue).toBe(4725);
    expect(res.netCostAfterRewards).toBe(6986.5);
  });

  it('B. Same inputs, GST applied to fees only (taxAppliesToInterest=false)', () => {
    const res = calculateTrueCost({
      ...INDIA_BASE,
      taxAppliesToInterest: false,
    });
    expect(res.tax).toBe(652.5);
    expect(res.totalYearlyCost).toBe(10577.5);
    expect(res.netCostAfterRewards).toBe(5852.5);
  });

  it('C. Cash advance 20000/yr at 2.5% adds 500 fee and 90 GST', () => {
    const base = calculateTrueCost(INDIA_BASE);
    const res = calculateTrueCost({
      ...INDIA_BASE,
      cashAdvanceAmount: 20000,
      cashAdvanceFeePct: 2.5,
    });
    expect(res.yearlyFees.cashAdvanceFees).toBe(500);
    expect(res.tax - base.tax).toBe(90);
    expect(res.yearlyInterest).toBe(base.yearlyInterest);
  });

  it('D. Pay only minimum ON adds extra interest 7350', () => {
    const res = calculateTrueCost({
      ...INDIA_BASE,
      payOnlyMinimum: true,
    });
    expect(res.yearlyInterest).toBe(13650);
    expect(res.yearlyInterest + res.yearlyFees.total).toBe(17275);
    expect(res.tax).toBe(3109.5);
    expect(res.totalYearlyCost).toBe(20384.5);
    expect(res.rewardsValue).toBe(4725);
    expect(res.netCostAfterRewards).toBe(15659.5);
  });

  it('E. Zero case: all zeros -> exact 0, no NaN, no -0, no Infinity', () => {
    const res = calculateTrueCost({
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
      rewardsPct: 0,
      rewardsValueFactor: 0,
    });
    expect(res.totalYearlyCost).toBe(0);
    expect(res.netCostAfterRewards).toBe(0);
    expect(Object.is(res.totalYearlyCost, -0)).toBe(false);
    expect(Object.is(res.netCostAfterRewards, -0)).toBe(false);
    expect(Number.isFinite(res.costAsPctOfSpend)).toBe(true);
  });

  it('F. Net gain case: 100000/mo, 2% rewards, 100% factor, no fees/balance', () => {
    const res = calculateTrueCost({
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
      rewardsPct: 2,
      rewardsValueFactor: 1,
    });
    expect(res.netCostAfterRewards).toBeLessThan(0);
    expect(res.verdict.label).toBe('Net gain');
  });

  describe('G. Payoff engine', () => {
    it('5000 balance, 20% APR, 200/mo -> 33 months, interest ~1522 (+/-5)', () => {
      const res = calculatePayoff({ balance: 5000, apr: 20, payment: 200 });
      expect(res.isPayoffPossible).toBe(true);
      expect(res.months).toBe(33);
      expect(Math.abs(res.totalInterest - 1522)).toBeLessThanOrEqual(5);
      const last = res.schedule[res.schedule.length - 1];
      expect(last.endingBalance).toBe(0);
      expect(last.payment).toBeLessThanOrEqual(200);
    });

    it('6500 balance, 22.8% APR, 220/mo -> 44 months, interest ~3132 (+/-10)', () => {
      const res = calculatePayoff({ balance: 6500, apr: 22.8, payment: 220 });
      expect(res.isPayoffPossible).toBe(true);
      expect(res.months).toBe(44);
      expect(Math.abs(res.totalInterest - 3132)).toBeLessThanOrEqual(10);
    });

    it('5000 balance, 20% APR, 80/mo -> never pays off', () => {
      const res = calculatePayoff({ balance: 5000, apr: 20, payment: 80 });
      expect(res.isPayoffPossible).toBe(false);
      expect(res.warning).toBeTruthy();
    });

    it('5000 balance, 20% APR, 83.33/mo (equals monthly interest) -> never pays off', () => {
      const res = calculatePayoff({ balance: 5000, apr: 20, payment: 83.33 });
      expect(res.isPayoffPossible).toBe(false);
      expect(res.warning).toBeTruthy();
    });

    it('0% APR: 1200 at 100/mo -> 12 months, interest 0', () => {
      const res = calculatePayoff({ balance: 1200, apr: 0, payment: 100 });
      expect(res.months).toBe(12);
      expect(res.totalInterest).toBe(0);
    });

    it('payment greater than balance -> 1 month, interest = one month interest', () => {
      const res = calculatePayoff({ balance: 500, apr: 24, payment: 1000 });
      expect(res.months).toBe(1);
      expect(res.totalInterest).toBe(10);
    });

    it('balance 0 -> 0 months, no crash', () => {
      const res = calculatePayoff({ balance: 0, apr: 24, payment: 100 });
      expect(res.months).toBe(0);
      expect(res.totalInterest).toBe(0);
    });

    it('extraSavings(5000, 20, 200, extra=50) -> strictly positive savings', () => {
      const res = calculatePayoff({
        balance: 5000,
        apr: 20,
        payment: 200,
        extraPayment: 50,
      });
      expect(res.extraPaymentSavings?.monthsSaved).toBeGreaterThan(0);
      expect(res.extraPaymentSavings?.interestSaved).toBeGreaterThan(0);
    });

    it('schedule invariants: strictly increasing months, non-negative balance, interest sum matches', () => {
      const res = calculatePayoff({ balance: 5000, apr: 20, payment: 200 });
      let sumInterest = 0;
      for (let i = 0; i < res.schedule.length; i++) {
        const row = res.schedule[i];
        expect(row.month).toBe(i + 1);
        expect(row.endingBalance).toBeGreaterThanOrEqual(0);
        sumInterest += row.interest;
      }
      expect(Math.abs(sumInterest - res.totalInterest)).toBeLessThanOrEqual(0.01);
    });
  });

  describe('H. Verdict bands (annual spend 100,000)', () => {
    const makeBandInput = (annualFee: number): TrueCostInput => ({
      monthlySpend: 100000 / 12,
      annualFee,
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
      rewardsPct: 0,
      rewardsValueFactor: 1,
    });

    it('net <= 0 -> "Net gain"', () => {
      const res = calculateTrueCost({ ...makeBandInput(0), rewardsPct: 1 });
      expect(res.verdict.label).toBe('Net gain');
    });

    it('net 299 -> "Break-even / tiny cost"', () => {
      expect(calculateTrueCost(makeBandInput(299)).verdict.label).toBe(
        'Break-even / tiny cost',
      );
    });

    it('net 300 -> "Low cost"', () => {
      expect(calculateTrueCost(makeBandInput(300)).verdict.label).toBe(
        'Low cost',
      );
    });

    it('net 799 -> "Low cost"', () => {
      expect(calculateTrueCost(makeBandInput(799)).verdict.label).toBe(
        'Low cost',
      );
    });

    it('net 800 -> "Moderate cost"', () => {
      expect(calculateTrueCost(makeBandInput(800)).verdict.label).toBe(
        'Moderate cost',
      );
    });

    it('net 1999 -> "Moderate cost"', () => {
      expect(calculateTrueCost(makeBandInput(1999)).verdict.label).toBe(
        'Moderate cost',
      );
    });

    it('net 2000 -> "High cost"', () => {
      expect(calculateTrueCost(makeBandInput(2000)).verdict.label).toBe(
        'High cost',
      );
    });
  });

  it('I. Input robustness: negatives, NaN, strings, APR 500, spend 1e12, 0.1+0.2', () => {
    const badInputs: Array<Partial<TrueCostInput>> = [
      { monthlySpend: -500, annualFee: -100, apr: -20 },
      { monthlySpend: Number.NaN, apr: Number.NaN },
      { monthlySpend: 'abc' as unknown as number, apr: '20' as unknown as number },
      { apr: 0, carriedBalance: 1000 },
      { apr: 500, carriedBalance: 1000 },
      { monthlySpend: 1e12, rewardsPct: 1.5, rewardsValueFactor: 1 },
      { monthlySpend: 0.1 + 0.2, apr: 0.1 + 0.2 },
    ];

    for (const partial of badInputs) {
      const res = calculateTrueCost({ ...INDIA_BASE, ...partial });
      expect(Number.isNaN(res.totalYearlyCost)).toBe(false);
      expect(Number.isNaN(res.netCostAfterRewards)).toBe(false);
      expect(Number.isNaN(res.costAsPctOfSpend)).toBe(false);
    }
  });
});
