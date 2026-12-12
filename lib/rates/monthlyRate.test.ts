import { describe, expect, it } from 'vitest';
import {
  effectiveAnnualRateFromMonthly,
  simpleAnnualRateFromMonthly,
} from './monthlyRate';

describe('monthlyRate conversion', () => {
  it('converts 3.5% monthly to 51.1% effective annual rate (+/-0.1)', () => {
    const eff = effectiveAnnualRateFromMonthly(3.5);
    expect(Math.abs(eff - 51.1)).toBeLessThanOrEqual(0.1);
  });

  it('computes 42% simple annual APR from 3.5% monthly', () => {
    expect(simpleAnnualRateFromMonthly(3.5)).toBe(42);
  });
});
