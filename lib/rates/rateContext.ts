import type { RateContextEntry } from '@/data/rates';
import { calculateTrueCost, round2, type TrueCostInput } from '@/lib/calc';

export const STALE_AFTER_DAYS = 45;

export function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime());
}

/**
 * Guard ensuring RateContext never displays a number if value is "TODO"
 * or if checkedOn is missing/invalid/older than 45 days.
 */
export function isRateDisplayable(
  entry: RateContextEntry,
  nowDate: Date = new Date(),
): boolean {
  const val = entry.value.trim();
  if (!val || val.toUpperCase() === 'TODO') {
    return false;
  }
  if (!isValidIsoDate(entry.checkedOn)) {
    return false;
  }
  const checkedMs = new Date(`${entry.checkedOn}T00:00:00Z`).getTime();
  const ageDays = (nowDate.getTime() - checkedMs) / (1000 * 60 * 60 * 24);
  return ageDays <= STALE_AFTER_DAYS;
}

export interface AprScenarioResult {
  deltaPctPoints: number;
  baseApr: number;
  scenarioApr: number;
  baseYearlyInterest: number;
  scenarioYearlyInterest: number;
  yearlyInterestChange: number;
  baseNetCost: number;
  scenarioNetCost: number;
  netCostChange: number;
}

/**
 * Pure scenario helper comparing base calculateTrueCost output against
 * an APR shifted by `deltaPctPoints`. Never alters base engine results.
 */
export function calculateAprScenario(
  input: TrueCostInput,
  deltaPctPoints: number,
): AprScenarioResult {
  const base = calculateTrueCost(input);
  const scenarioApr = round2(input.apr + deltaPctPoints);
  const scenario = calculateTrueCost({
    ...input,
    apr: scenarioApr,
  });

  return {
    deltaPctPoints,
    baseApr: input.apr,
    scenarioApr,
    baseYearlyInterest: base.yearlyInterest,
    scenarioYearlyInterest: scenario.yearlyInterest,
    yearlyInterestChange: round2(scenario.yearlyInterest - base.yearlyInterest),
    baseNetCost: base.netCostAfterRewards,
    scenarioNetCost: scenario.netCostAfterRewards,
    netCostChange: round2(
      scenario.netCostAfterRewards - base.netCostAfterRewards,
    ),
  };
}
