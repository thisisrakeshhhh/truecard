import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PRESENT_BIAS_CHOICES,
  evaluatePresentBias,
  impliedAnnualRatePct,
} from './presentBias';

describe('presentBias math', () => {
  it('computes 100 now vs 120 in 1 month = 791.6% (+/-0.1)', () => {
    const rate = impliedAnnualRatePct(100, 120, 1);
    expect(Math.abs(rate - 791.6)).toBeLessThanOrEqual(0.1);
  });

  it('computes 100 now vs 110 in 6 months = 21.0% annualised (+/-0.1)', () => {
    const rate = impliedAnnualRatePct(100, 110, 6);
    expect(Math.abs(rate - 21.0)).toBeLessThanOrEqual(0.1);
  });

  it('identifies the switching point as the smallest premium accepted', () => {
    const summary = evaluatePresentBias(DEFAULT_PRESENT_BIAS_CHOICES, {
      c1: 'now',
      c2: 'now',
      c3: 'later',
      c4: 'later',
      c5: 'later',
    });

    expect(summary.switchingPointPct).toBe(impliedAnnualRatePct(100, 115, 3));
    expect(summary.switchingPremiumPct).toBe(15);
    expect(summary.highestRejectedRatePct).toBe(21.0);
  });

  it('returns null switching point when user chooses now for every option', () => {
    const summary = evaluatePresentBias(DEFAULT_PRESENT_BIAS_CHOICES, {
      c1: 'now',
      c2: 'now',
      c3: 'now',
      c4: 'now',
      c5: 'now',
    });

    expect(summary.switchingPointPct).toBeNull();
    expect(summary.switchingPremiumPct).toBeNull();
  });
});
