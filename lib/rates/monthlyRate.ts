/**
 * Effective annual rate if a monthly interest rate `monthlyPct` (e.g. 3.5 for 3.5%/mo)
 * compounds monthly over 12 months: ((1 + m)^12 - 1) * 100.
 */
export function effectiveAnnualRateFromMonthly(monthlyPct: number): number {
  if (!Number.isFinite(monthlyPct) || monthlyPct < 0) {
    return 0;
  }
  const m = monthlyPct / 100;
  const effective = (Math.pow(1 + m, 12) - 1) * 100;
  return Math.round((effective + Number.EPSILON) * 10) / 10;
}

/**
 * Simple nominal annual percentage rate from a monthly rate: monthlyPct * 12.
 */
export function simpleAnnualRateFromMonthly(monthlyPct: number): number {
  if (!Number.isFinite(monthlyPct) || monthlyPct < 0) {
    return 0;
  }
  return Math.round((monthlyPct * 12 + Number.EPSILON) * 100) / 100;
}
