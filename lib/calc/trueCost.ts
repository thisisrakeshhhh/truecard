export interface TrueCostInput {
  /** Average monthly spend on the card */
  monthlySpend: number;
  /** Annual card membership fee */
  annualFee: number;
  /** One-time joining / initiation fee (Year 1) */
  joiningFee: number;
  /** Annual Percentage Rate in % (e.g. 24.99 for 24.99%) */
  apr: number;
  /** Average monthly carried (revolving) balance */
  carriedBalance: number;
  /** Fee charged per late payment */
  lateFeeAmount: number;
  /** Number of late payments per year */
  lateCountPerYear: number;
  /** Total foreign currency spend per year */
  foreignSpendPerYear: number;
  /** Foreign exchange markup in % (e.g. 3.5 for 3.5%) */
  forexMarkupPct: number;
  /** Total cash advance amount withdrawn per year */
  cashAdvanceAmount: number;
  /** Cash advance fee in % (e.g. 2.5 for 2.5%) */
  cashAdvanceFeePct: number;
  /** Tax rate on card fees (and interest if taxAppliesToInterest is true) in % */
  taxPct: number;
  /** Whether tax (e.g. India 18% GST) also applies to interest charges */
  taxAppliesToInterest?: boolean;
  /** Whether user pays only the minimum due (loses grace period on new purchases) */
  payOnlyMinimum?: boolean;
  /** Rewards / cashback earn rate in % of spend (e.g. 1.5 for 1.5%) */
  rewardsPct: number;
  /** Multiplier for real-world value of rewards (e.g. 1.0 = face value, 0.5 = half value) */
  rewardsValueFactor: number;
}

export interface ItemisedYearlyFees {
  annualFee: number;
  joiningFee: number;
  lateFees: number;
  forexMarkup: number;
  cashAdvanceFees: number;
  total: number;
}

export type VerdictStatus =
  | 'net_gain'
  | 'break_even'
  | 'low_cost'
  | 'moderate_cost'
  | 'high_cost';

export interface TrueCostVerdict {
  status: VerdictStatus;
  label: string;
}

export interface TrueCostResult {
  yearlySpend: number;
  revolvingInterest: number;
  newPurchaseInterest: number;
  yearlyInterest: number;
  yearlyFees: ItemisedYearlyFees;
  tax: number;
  rewardsValue: number;
  /** Gross yearly cost (interest + fees + tax) before rewards */
  totalYearlyCost: number;
  /** Net yearly cost after subtracting rewardsValue (negative = net gain) */
  netCostAfterRewards: number;
  /** Net cost as a percentage of annual spend (0 if annual spend is 0) */
  costAsPctOfSpend: number;
  verdict: TrueCostVerdict;
}

/** Round a number to 2 decimal places for currency precision. */
export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function nonNegative(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function classifyVerdict(
  netCostAfterRewards: number,
  yearlySpend: number,
): TrueCostVerdict {
  if (netCostAfterRewards < -1) {
    return { status: 'net_gain', label: 'Net Reward Gain' };
  }
  if (Math.abs(netCostAfterRewards) <= 1) {
    return { status: 'break_even', label: 'Break Even' };
  }

  const pctOfSpend =
    yearlySpend > 0 ? (netCostAfterRewards / yearlySpend) * 100 : Infinity;

  if (pctOfSpend <= 1.5 && netCostAfterRewards <= 250) {
    return { status: 'low_cost', label: 'Low Cost' };
  }
  if (pctOfSpend <= 4 && netCostAfterRewards <= 750) {
    return { status: 'moderate_cost', label: 'Moderate Cost' };
  }
  return { status: 'high_cost', label: 'High Cost' };
}

/**
 * Calculate the true annual cost of owning and using a credit card,
 * accounting for revolving interest, optional loss-of-grace-period interest
 * on new purchases, all itemised fees, taxes (on fees and optionally interest),
 * and the real-world value of earned rewards.
 */
export function calculateTrueCost(input: TrueCostInput): TrueCostResult {
  const monthlySpend = nonNegative(input.monthlySpend);
  const annualFee = nonNegative(input.annualFee);
  const joiningFee = nonNegative(input.joiningFee);
  const apr = nonNegative(input.apr);
  const carriedBalance = nonNegative(input.carriedBalance);
  const lateFeeAmount = nonNegative(input.lateFeeAmount);
  const lateCountPerYear = nonNegative(input.lateCountPerYear);
  const foreignSpendPerYear = nonNegative(input.foreignSpendPerYear);
  const forexMarkupPct = nonNegative(input.forexMarkupPct);
  const cashAdvanceAmount = nonNegative(input.cashAdvanceAmount);
  const cashAdvanceFeePct = nonNegative(input.cashAdvanceFeePct);
  const taxPct = nonNegative(input.taxPct);
  const taxAppliesToInterest = Boolean(input.taxAppliesToInterest);
  const payOnlyMinimum = Boolean(input.payOnlyMinimum);
  const rewardsPct = nonNegative(input.rewardsPct);
  const rewardsValueFactor = nonNegative(input.rewardsValueFactor);

  const yearlySpend = round2(monthlySpend * 12);
  const revolvingInterest = round2(carriedBalance * (apr / 100));
  // When paying only the minimum, new purchases lose their grace period and
  // carry an average daily balance of roughly half a month's spend across the year.
  const newPurchaseInterest = payOnlyMinimum
    ? round2(monthlySpend * 0.5 * (apr / 100))
    : 0;
  const yearlyInterest = round2(revolvingInterest + newPurchaseInterest);

  const lateFees = round2(lateFeeAmount * lateCountPerYear);
  const forexMarkup = round2(foreignSpendPerYear * (forexMarkupPct / 100));
  const cashAdvanceFees = round2(cashAdvanceAmount * (cashAdvanceFeePct / 100));
  const totalFees = round2(
    annualFee + joiningFee + lateFees + forexMarkup + cashAdvanceFees,
  );

  const yearlyFees: ItemisedYearlyFees = {
    annualFee: round2(annualFee),
    joiningFee: round2(joiningFee),
    lateFees,
    forexMarkup,
    cashAdvanceFees,
    total: totalFees,
  };

  const taxableBase = taxAppliesToInterest
    ? round2(totalFees + yearlyInterest)
    : totalFees;
  const tax = round2(taxableBase * (taxPct / 100));
  const rewardsValue = round2(
    yearlySpend * (rewardsPct / 100) * rewardsValueFactor,
  );

  const totalYearlyCost = round2(yearlyInterest + totalFees + tax);
  const netCostAfterRewards = round2(totalYearlyCost - rewardsValue);

  const costAsPctOfSpend =
    yearlySpend > 0 ? round2((netCostAfterRewards / yearlySpend) * 100) : 0;

  const verdict = classifyVerdict(netCostAfterRewards, yearlySpend);

  return {
    yearlySpend,
    revolvingInterest,
    newPurchaseInterest,
    yearlyInterest,
    yearlyFees,
    tax,
    rewardsValue,
    totalYearlyCost,
    netCostAfterRewards,
    costAsPctOfSpend,
    verdict,
  };
}
