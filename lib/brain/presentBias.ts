export interface PresentBiasChoice {
  id: string;
  nowAmount: number;
  laterAmount: number;
  months: number;
}

export type ChoiceSelection = 'now' | 'later';

export interface EvaluatedChoice extends PresentBiasChoice {
  impliedAnnualRatePct: number;
  premiumPct: number;
  selection: ChoiceSelection;
}

export interface PresentBiasSummary {
  choices: EvaluatedChoice[];
  /** Smallest implied annual rate (%) where the user chose "later", or null if all "now" */
  switchingPointPct: number | null;
  /** Smallest premium (%) where the user chose "later", or null if all "now" */
  switchingPremiumPct: number | null;
  /** Highest implied annual rate (%) where the user chose "now", or null if all "later" */
  highestRejectedRatePct: number | null;
}

export const DEFAULT_PRESENT_BIAS_CHOICES: PresentBiasChoice[] = [
  { id: 'c1', nowAmount: 100, laterAmount: 105, months: 6 },
  { id: 'c2', nowAmount: 100, laterAmount: 110, months: 6 },
  { id: 'c3', nowAmount: 100, laterAmount: 115, months: 3 },
  { id: 'c4', nowAmount: 100, laterAmount: 125, months: 3 },
  { id: 'c5', nowAmount: 100, laterAmount: 120, months: 1 },
];

/**
 * Compound annualized rate implied by choosing `laterAmount` in `months`
 * over `nowAmount` today: ((later / now)^(12 / months) - 1) * 100.
 */
export function impliedAnnualRatePct(
  nowAmount: number,
  laterAmount: number,
  months: number,
): number {
  if (
    !Number.isFinite(nowAmount) ||
    !Number.isFinite(laterAmount) ||
    !Number.isFinite(months) ||
    nowAmount <= 0 ||
    laterAmount <= 0 ||
    months <= 0
  ) {
    return 0;
  }
  const rate = (Math.pow(laterAmount / nowAmount, 12 / months) - 1) * 100;
  return Math.round((rate + Number.EPSILON) * 10) / 10;
}

/**
 * Evaluate the 5 choices and identify the user's switching point
 * (the smallest premium / lowest implied annual rate accepted).
 */
export function evaluatePresentBias(
  choices: PresentBiasChoice[],
  selections: Record<string, ChoiceSelection>,
): PresentBiasSummary {
  const evaluated: EvaluatedChoice[] = choices.map((c) => {
    const implied = impliedAnnualRatePct(c.nowAmount, c.laterAmount, c.months);
    const premiumPct =
      c.nowAmount > 0
        ? Math.round((((c.laterAmount - c.nowAmount) / c.nowAmount) * 100 + Number.EPSILON) * 10) / 10
        : 0;
    return {
      ...c,
      impliedAnnualRatePct: implied,
      premiumPct,
      selection: selections[c.id] ?? 'now',
    };
  });

  const accepted = evaluated
    .filter((c) => c.selection === 'later')
    .sort((a, b) => a.impliedAnnualRatePct - b.impliedAnnualRatePct);

  const rejected = evaluated
    .filter((c) => c.selection === 'now')
    .sort((a, b) => b.impliedAnnualRatePct - a.impliedAnnualRatePct);

  return {
    choices: evaluated,
    switchingPointPct: accepted.length > 0 ? accepted[0].impliedAnnualRatePct : null,
    switchingPremiumPct: accepted.length > 0 ? accepted[0].premiumPct : null,
    highestRejectedRatePct: rejected.length > 0 ? rejected[0].impliedAnnualRatePct : null,
  };
}
