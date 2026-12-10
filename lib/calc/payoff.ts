import { round2 } from './trueCost';

export interface PayoffInput {
  /** Current credit card balance */
  balance: number;
  /** Annual Percentage Rate in % (e.g. 24 for 24%) */
  apr: number;
  /** Planned monthly payment */
  payment: number;
  /** Optional additional monthly payment to model savings */
  extraPayment?: number;
  /** Safety cap on simulation months (default 600 = 50 years) */
  maxMonths?: number;
}

export interface PayoffMonth {
  month: number;
  startingBalance: number;
  payment: number;
  principal: number;
  interest: number;
  endingBalance: number;
}

export interface ExtraPaymentSavings {
  extraPayment: number;
  isPayoffPossible: boolean;
  monthsWithExtra: number;
  monthsSaved: number;
  totalInterestWithExtra: number;
  interestSaved: number;
  scheduleWithExtra: PayoffMonth[];
}

export interface PayoffResult {
  isPayoffPossible: boolean;
  months: number;
  totalInterest: number;
  totalPaid: number;
  firstMonthInterest: number;
  warning: string | null;
  schedule: PayoffMonth[];
  extraPaymentSavings: ExtraPaymentSavings | null;
}

interface SimulationOutput {
  isPayoffPossible: boolean;
  months: number;
  totalInterest: number;
  totalPaid: number;
  firstMonthInterest: number;
  warning: string | null;
  schedule: PayoffMonth[];
}

function nonNegative(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function simulatePayoff(
  rawBalance: number,
  rawApr: number,
  rawPayment: number,
  maxMonths: number,
): SimulationOutput {
  const balance = round2(nonNegative(rawBalance));
  const apr = nonNegative(rawApr);
  const payment = round2(nonNegative(rawPayment));

  if (balance === 0) {
    return {
      isPayoffPossible: true,
      months: 0,
      totalInterest: 0,
      totalPaid: 0,
      firstMonthInterest: 0,
      warning: null,
      schedule: [],
    };
  }

  const monthlyRate = apr / 100 / 12;
  const firstMonthInterest = round2(balance * monthlyRate);

  if (payment <= 0 || payment <= firstMonthInterest) {
    return {
      isPayoffPossible: false,
      months: Infinity,
      totalInterest: Infinity,
      totalPaid: Infinity,
      firstMonthInterest,
      warning:
        'Your monthly payment is less than or equal to the first month’s interest charge. The balance will never be paid off at this rate.',
      schedule: [],
    };
  }

  let remaining = balance;
  let totalInterest = 0;
  let totalPaid = 0;
  const schedule: PayoffMonth[] = [];

  for (let month = 1; month <= maxMonths && remaining > 0; month++) {
    const startingBalance = remaining;
    const interest = round2(startingBalance * monthlyRate);
    const neededToClear = round2(startingBalance + interest);
    const actualPayment = payment >= neededToClear ? neededToClear : payment;
    const principal = round2(actualPayment - interest);
    const endingBalance = round2(Math.max(0, startingBalance - principal));

    totalInterest = round2(totalInterest + interest);
    totalPaid = round2(totalPaid + actualPayment);

    schedule.push({
      month,
      startingBalance,
      payment: actualPayment,
      principal,
      interest,
      endingBalance,
    });

    remaining = endingBalance;
  }

  if (remaining > 0) {
    return {
      isPayoffPossible: false,
      months: Infinity,
      totalInterest: Infinity,
      totalPaid: Infinity,
      firstMonthInterest,
      warning: `Balance could not be paid off within ${maxMonths} months.`,
      schedule,
    };
  }

  return {
    isPayoffPossible: true,
    months: schedule.length,
    totalInterest,
    totalPaid,
    firstMonthInterest,
    warning: null,
    schedule,
  };
}

/**
 * Simulate month-by-month credit card payoff and optional extra-payment savings.
 */
export function calculatePayoff(input: PayoffInput): PayoffResult {
  const maxMonths = input.maxMonths ?? 600;
  const base = simulatePayoff(input.balance, input.apr, input.payment, maxMonths);

  const extra = round2(nonNegative(input.extraPayment ?? 0));
  let extraPaymentSavings: ExtraPaymentSavings | null = null;

  if (extra > 0 && nonNegative(input.balance) > 0) {
    const boosted = simulatePayoff(
      input.balance,
      input.apr,
      nonNegative(input.payment) + extra,
      maxMonths,
    );

    const monthsSaved =
      base.isPayoffPossible && boosted.isPayoffPossible
        ? base.months - boosted.months
        : 0;

    const interestSaved =
      base.isPayoffPossible && boosted.isPayoffPossible
        ? round2(base.totalInterest - boosted.totalInterest)
        : 0;

    extraPaymentSavings = {
      extraPayment: extra,
      isPayoffPossible: boosted.isPayoffPossible,
      monthsWithExtra: boosted.months,
      monthsSaved,
      totalInterestWithExtra: boosted.totalInterest,
      interestSaved,
      scheduleWithExtra: boosted.schedule,
    };
  }

  return {
    ...base,
    extraPaymentSavings,
  };
}
