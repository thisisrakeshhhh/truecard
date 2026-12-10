import { describe, expect, it } from 'vitest';
import { calculatePayoff } from './payoff';

describe('calculatePayoff', () => {
  it('simulates month-by-month payoff accurately', () => {
    const result = calculatePayoff({
      balance: 1000,
      apr: 24,
      payment: 400,
    });

    expect(result.isPayoffPossible).toBe(true);
    expect(result.warning).toBeNull();
    expect(result.months).toBe(3);
    expect(result.firstMonthInterest).toBe(20);
    expect(result.totalInterest).toBe(37.05);
    expect(result.totalPaid).toBe(1037.05);
    expect(result.schedule).toEqual([
      {
        month: 1,
        startingBalance: 1000,
        payment: 400,
        principal: 380,
        interest: 20,
        endingBalance: 620,
      },
      {
        month: 2,
        startingBalance: 620,
        payment: 400,
        principal: 387.6,
        interest: 12.4,
        endingBalance: 232.4,
      },
      {
        month: 3,
        startingBalance: 232.4,
        payment: 237.05,
        principal: 232.4,
        interest: 4.65,
        endingBalance: 0,
      },
    ]);
  });

  it('warns when monthly payment is less than or equal to monthly interest', () => {
    const equalResult = calculatePayoff({
      balance: 5000,
      apr: 24,
      payment: 100,
    });

    expect(equalResult.isPayoffPossible).toBe(false);
    expect(equalResult.months).toBe(Infinity);
    expect(equalResult.firstMonthInterest).toBe(100);
    expect(equalResult.warning).toBeTruthy();
    expect(equalResult.schedule).toEqual([]);

    const lowerResult = calculatePayoff({
      balance: 5000,
      apr: 24,
      payment: 75,
    });

    expect(lowerResult.isPayoffPossible).toBe(false);
    expect(lowerResult.warning).toBeTruthy();
  });

  it('calculates time and interest saved with an extra monthly payment', () => {
    const result = calculatePayoff({
      balance: 1000,
      apr: 24,
      payment: 400,
      extraPayment: 200,
    });

    expect(result.extraPaymentSavings).not.toBeNull();
    expect(result.extraPaymentSavings?.isPayoffPossible).toBe(true);
    expect(result.extraPaymentSavings?.monthsWithExtra).toBe(2);
    expect(result.extraPaymentSavings?.monthsSaved).toBe(1);
    expect(result.extraPaymentSavings?.totalInterestWithExtra).toBe(28.4);
    expect(result.extraPaymentSavings?.interestSaved).toBe(8.65);
  });

  it('handles zero balance and zero APR cleanly', () => {
    const zeroBalance = calculatePayoff({ balance: 0, apr: 24, payment: 100 });
    expect(zeroBalance.isPayoffPossible).toBe(true);
    expect(zeroBalance.months).toBe(0);
    expect(zeroBalance.totalInterest).toBe(0);

    const zeroApr = calculatePayoff({ balance: 500, apr: 0, payment: 200 });
    expect(zeroApr.isPayoffPossible).toBe(true);
    expect(zeroApr.months).toBe(3);
    expect(zeroApr.totalInterest).toBe(0);
    expect(zeroApr.totalPaid).toBe(500);
  });
});
