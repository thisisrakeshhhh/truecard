import { describe, expect, it } from 'vitest';
import { IN_CONFIG, US_CONFIG } from '@/data/countries';
import { RATES } from '@/data/rates';
import { calculateAprScenario, isRateDisplayable } from './rateContext';

describe('RateContext guards & scenario math', () => {
  it('hides rates when value is TODO', () => {
    expect(isRateDisplayable(RATES.us, new Date('2026-12-12T00:00:00Z'))).toBe(
      false,
    );
    expect(isRateDisplayable(RATES.uk, new Date('2026-12-12T00:00:00Z'))).toBe(
      false,
    );
  });

  it('shows India repo rate when checked within 45 days', () => {
    expect(isRateDisplayable(RATES.in, new Date('2026-12-12T00:00:00Z'))).toBe(
      true,
    );
  });

  it('hides India repo rate when checkedOn is older than 45 days', () => {
    // 2026-12-04 + 46 days = 2027-01-19
    expect(isRateDisplayable(RATES.in, new Date('2027-01-19T00:00:00Z'))).toBe(
      false,
    );
  });

  it('calculates exact yearly interest deltas for +0.25, +0.5, +1, +2 pct points', () => {
    // US carriedBalance = 1800 -> +1% APR = +18 yearly interest
    const s025 = calculateAprScenario(US_CONFIG.defaults, 0.25);
    const s05 = calculateAprScenario(US_CONFIG.defaults, 0.5);
    const s1 = calculateAprScenario(US_CONFIG.defaults, 1);
    const s2 = calculateAprScenario(US_CONFIG.defaults, 2);

    expect(s025.yearlyInterestChange).toBe(4.5);
    expect(s05.yearlyInterestChange).toBe(9);
    expect(s1.yearlyInterestChange).toBe(18);
    expect(s2.yearlyInterestChange).toBe(36);
  });

  it('includes 18% GST on interest delta for India scenario', () => {
    // India carriedBalance = 15000 -> +1% APR = +150 interest -> +27 GST = +177 net cost change
    const s1 = calculateAprScenario(IN_CONFIG.defaults, 1);
    expect(s1.yearlyInterestChange).toBe(150);
    expect(s1.netCostChange).toBe(177);
  });
});
