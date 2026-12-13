import fs from 'node:fs';
import path from 'node:path';
import { calculatePayoff, calculateTrueCost } from '../lib/calc/index';
import {
  effectiveAnnualRateFromMonthly,
  simpleAnnualRateFromMonthly,
} from '../lib/rates/monthlyRate';

export interface ExampleLine {
  label: string;
  value: string;
}

export interface GeneratedExample {
  id: string;
  title: string;
  scenario: string;
  lines: ExampleLine[];
  takeaway: string;
  raw: Record<string, number | string | boolean>;
}

function fmtInr(n: number): string {
  return `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

function fmtUsd(n: number): string {
  return `$${n.toLocaleString('en-US', { maximumFractionDigits: 2 })}`;
}

export function buildAllExamples(): Record<string, GeneratedExample> {
  // 1. minimum-amount-due-interest-india
  const minDueOff = calculateTrueCost({
    monthlySpend: 35000,
    annualFee: 0,
    joiningFee: 0,
    apr: 42,
    carriedBalance: 15000,
    lateFeeAmount: 0,
    lateCountPerYear: 0,
    foreignSpendPerYear: 0,
    forexMarkupPct: 0,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 0,
    taxPct: 18,
    taxAppliesToInterest: true,
    payOnlyMinimum: false,
    rewardsPct: 0,
    rewardsValueFactor: 1,
  });
  const minDueOn = calculateTrueCost({
    monthlySpend: 35000,
    annualFee: 0,
    joiningFee: 0,
    apr: 42,
    carriedBalance: 15000,
    lateFeeAmount: 0,
    lateCountPerYear: 0,
    foreignSpendPerYear: 0,
    forexMarkupPct: 0,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 0,
    taxPct: 18,
    taxAppliesToInterest: true,
    payOnlyMinimum: true,
    rewardsPct: 0,
    rewardsValueFactor: 1,
  });

  // 2. gst-on-credit-card-interest-and-fees-india
  const gstExample = calculateTrueCost({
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
  });

  // 3. credit-card-late-fee-india-how-it-is-charged
  const lateFeeIndia = calculateTrueCost({
    monthlySpend: 25000,
    annualFee: 0,
    joiningFee: 0,
    apr: 42,
    carriedBalance: 0,
    lateFeeAmount: 750,
    lateCountPerYear: 2,
    foreignSpendPerYear: 0,
    forexMarkupPct: 0,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 0,
    taxPct: 18,
    taxAppliesToInterest: true,
    payOnlyMinimum: false,
    rewardsPct: 0,
    rewardsValueFactor: 1,
  });

  // 4. forex-markup-with-gst-india
  const forexIndia = calculateTrueCost({
    monthlySpend: 30000,
    annualFee: 0,
    joiningFee: 0,
    apr: 42,
    carriedBalance: 0,
    lateFeeAmount: 0,
    lateCountPerYear: 0,
    foreignSpendPerYear: 100000,
    forexMarkupPct: 3.5,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 0,
    taxPct: 18,
    taxAppliesToInterest: true,
    payOnlyMinimum: false,
    rewardsPct: 1.5,
    rewardsValueFactor: 0.75,
  });

  // 5. is-my-credit-card-annual-fee-worth-it
  const annualFeeCard = calculateTrueCost({
    monthlySpend: 1500,
    annualFee: 250,
    joiningFee: 0,
    apr: 22.8,
    carriedBalance: 0,
    lateFeeAmount: 0,
    lateCountPerYear: 0,
    foreignSpendPerYear: 0,
    forexMarkupPct: 0,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 0,
    taxPct: 0,
    taxAppliesToInterest: false,
    payOnlyMinimum: false,
    rewardsPct: 2.0,
    rewardsValueFactor: 0.75,
  });

  // 6. minimum-payment-trap-explained
  const minTrapPayoff = calculatePayoff({
    balance: 5000,
    apr: 22.8,
    payment: 120,
    extraPayment: 80,
  });

  // 7. credit-card-grace-period-explained
  const graceLost = calculateTrueCost({
    monthlySpend: 2000,
    annualFee: 0,
    joiningFee: 0,
    apr: 24,
    carriedBalance: 1000,
    lateFeeAmount: 0,
    lateCountPerYear: 0,
    foreignSpendPerYear: 0,
    forexMarkupPct: 0,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 0,
    taxPct: 0,
    taxAppliesToInterest: false,
    payOnlyMinimum: true,
    rewardsPct: 0,
    rewardsValueFactor: 1,
  });

  // 8. apr-vs-monthly-rate-vs-effective-rate
  const simpleApr = simpleAnnualRateFromMonthly(3.5);
  const effectiveApr = effectiveAnnualRateFromMonthly(3.5);

  // 9. credit-card-cash-advance-fees-and-interest
  const cashAdv = calculateTrueCost({
    monthlySpend: 2000,
    annualFee: 0,
    joiningFee: 0,
    apr: 28,
    carriedBalance: 500,
    lateFeeAmount: 0,
    lateCountPerYear: 0,
    foreignSpendPerYear: 0,
    forexMarkupPct: 0,
    cashAdvanceAmount: 1000,
    cashAdvanceFeePct: 5,
    taxPct: 0,
    taxAppliesToInterest: false,
    payOnlyMinimum: false,
    rewardsPct: 0,
    rewardsValueFactor: 1,
  });

  // 10. does-the-central-bank-rate-change-your-card-interest
  const aprBase = calculateTrueCost({
    monthlySpend: 2000,
    annualFee: 0,
    joiningFee: 0,
    apr: 22.0,
    carriedBalance: 3000,
    lateFeeAmount: 0,
    lateCountPerYear: 0,
    foreignSpendPerYear: 0,
    forexMarkupPct: 0,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 0,
    taxPct: 0,
    taxAppliesToInterest: false,
    payOnlyMinimum: false,
    rewardsPct: 0,
    rewardsValueFactor: 1,
  });
  const aprPlus1 = calculateTrueCost({
    monthlySpend: 2000,
    annualFee: 0,
    joiningFee: 0,
    apr: 23.0,
    carriedBalance: 3000,
    lateFeeAmount: 0,
    lateCountPerYear: 0,
    foreignSpendPerYear: 0,
    forexMarkupPct: 0,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 0,
    taxPct: 0,
    taxAppliesToInterest: false,
    payOnlyMinimum: false,
    rewardsPct: 0,
    rewardsValueFactor: 1,
  });

  // 11. dynamic-currency-conversion-explained
  const dccVsLocal = calculateTrueCost({
    monthlySpend: 2000,
    annualFee: 0,
    joiningFee: 0,
    apr: 22,
    carriedBalance: 0,
    lateFeeAmount: 0,
    lateCountPerYear: 0,
    foreignSpendPerYear: 2000,
    forexMarkupPct: 3.0,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 0,
    taxPct: 0,
    taxAppliesToInterest: false,
    payOnlyMinimum: false,
    rewardsPct: 0,
    rewardsValueFactor: 1,
  });

  // 12. avalanche-vs-snowball-payoff
  const highAprCard = calculatePayoff({
    balance: 4000,
    apr: 24,
    payment: 180,
    extraPayment: 70,
  });
  const lowAprCard = calculatePayoff({
    balance: 2000,
    apr: 14,
    payment: 100,
    extraPayment: 70,
  });

  // 13. credit-card-traps-complete-guide
  const trapsHub = calculateTrueCost({
    monthlySpend: 2200,
    annualFee: 95,
    joiningFee: 0,
    apr: 22.8,
    carriedBalance: 1800,
    lateFeeAmount: 32,
    lateCountPerYear: 1,
    foreignSpendPerYear: 1200,
    forexMarkupPct: 3.0,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 5.0,
    taxPct: 0,
    taxAppliesToInterest: false,
    payOnlyMinimum: false,
    rewardsPct: 1.5,
    rewardsValueFactor: 1.0,
  });

  return {
    'minimum-amount-due-interest-india': {
      id: 'minimum-amount-due-interest-india',
      title: 'Carrying ₹15,000 + ₹35,000 Monthly Spend at 42% APR (18% GST)',
      scenario:
        'Compares paying an average carried balance of ₹15,000 with grace period intact versus losing the grace period on new purchases when paying only the minimum.',
      lines: [
        { label: 'Revolving Interest (₹15,000 × 42%)', value: fmtInr(minDueOff.revolvingInterest) },
        { label: 'New Purchase Interest Estimate (Minimum Due ON)', value: fmtInr(minDueOn.newPurchaseInterest) },
        { label: 'Total Yearly Interest (Minimum Due ON)', value: fmtInr(minDueOn.yearlyInterest) },
        { label: '18% GST on Interest', value: fmtInr(minDueOn.tax) },
        { label: 'Gross Yearly Cost (Minimum Due ON)', value: fmtInr(minDueOn.totalYearlyCost) },
      ],
      takeaway:
        `With minimum-due interest active, annual interest and GST total ${fmtInr(minDueOn.totalYearlyCost)} compared to ${fmtInr(minDueOff.totalYearlyCost)} without new-purchase interest.`,
      raw: {
        revolvingInterest: minDueOff.revolvingInterest,
        newPurchaseInterest: minDueOn.newPurchaseInterest,
        yearlyInterestOn: minDueOn.yearlyInterest,
        taxOn: minDueOn.tax,
        totalYearlyCostOn: minDueOn.totalYearlyCost,
        totalYearlyCostOff: minDueOff.totalYearlyCost,
      },
    },
    'gst-on-credit-card-interest-and-fees-india': {
      id: 'gst-on-credit-card-interest-and-fees-india',
      title: '18% GST on Fees and Interest (India Defaults)',
      scenario:
        'Annual spend ₹4,20,000, ₹1,000 joining + ₹1,000 annual fee, ₹15,000 carried balance at 42% APR, one ₹750 late fee, and ₹25,000 foreign spend at 3.5%.',
      lines: [
        { label: 'Yearly Interest', value: fmtInr(gstExample.yearlyInterest) },
        { label: 'Total Card Fees', value: fmtInr(gstExample.yearlyFees.total) },
        { label: '18% GST (Fees + Interest)', value: fmtInr(gstExample.tax) },
        { label: 'Gross Yearly Cost', value: fmtInr(gstExample.totalYearlyCost) },
        { label: 'Estimated Rewards', value: `-${fmtInr(gstExample.rewardsValue)}` },
        { label: 'Net Yearly Cost', value: fmtInr(gstExample.netCostAfterRewards) },
      ],
      takeaway:
        `18% GST adds ${fmtInr(gstExample.tax)} to the annual bill before subtracting rewards.`,
      raw: {
        yearlyInterest: gstExample.yearlyInterest,
        feesTotal: gstExample.yearlyFees.total,
        tax: gstExample.tax,
        totalYearlyCost: gstExample.totalYearlyCost,
        netCostAfterRewards: gstExample.netCostAfterRewards,
      },
    },
    'credit-card-late-fee-india-how-it-is-charged': {
      id: 'credit-card-late-fee-india-how-it-is-charged',
      title: 'Two ₹750 Late Fees With 18% GST',
      scenario:
        'Assumes two missed due dates in a year at ₹750 per late fee and 18% GST, with zero carried balance.',
      lines: [
        { label: 'Base Late Fees (2 × ₹750)', value: fmtInr(lateFeeIndia.yearlyFees.lateFees) },
        { label: '18% GST on Late Fees', value: fmtInr(lateFeeIndia.tax) },
        { label: 'Total Yearly Late-Fee Cost', value: fmtInr(lateFeeIndia.totalYearlyCost) },
      ],
      takeaway:
        `Each ₹750 late fee bills at ${fmtInr(lateFeeIndia.totalYearlyCost / 2)} once 18% GST is included.`,
      raw: {
        lateFees: lateFeeIndia.yearlyFees.lateFees,
        tax: lateFeeIndia.tax,
        totalYearlyCost: lateFeeIndia.totalYearlyCost,
      },
    },
    'forex-markup-with-gst-india': {
      id: 'forex-markup-with-gst-india',
      title: '₹1,00,000 International Spend at 3.5% Markup + 18% GST',
      scenario:
        'Models ₹1,00,000 in annual foreign currency spending on a card with a 3.5% forex markup and 18% GST.',
      lines: [
        { label: 'Forex Markup (3.5% × ₹1,00,000)', value: fmtInr(forexIndia.yearlyFees.forexMarkup) },
        { label: '18% GST on Forex Markup', value: fmtInr(forexIndia.tax) },
        { label: 'Total Forex + GST Cost', value: fmtInr(forexIndia.totalYearlyCost) },
      ],
      takeaway:
        `A 3.5% markup effectively costs 4.13% (${fmtInr(forexIndia.totalYearlyCost)} on ₹1,00,000) after 18% GST.`,
      raw: {
        forexMarkup: forexIndia.yearlyFees.forexMarkup,
        tax: forexIndia.tax,
        totalYearlyCost: forexIndia.totalYearlyCost,
      },
    },
    'is-my-credit-card-annual-fee-worth-it': {
      id: 'is-my-credit-card-annual-fee-worth-it',
      title: '$250 Annual Fee Card With $1,500 Monthly Spend',
      scenario:
        'Spend $1,500/month ($18,000/year) on a card with a $250 annual fee, 2% headline rewards, and a 75% redemption value factor (no carried balance).',
      lines: [
        { label: 'Annual Spend', value: fmtUsd(annualFeeCard.yearlySpend) },
        { label: 'Annual Fee', value: fmtUsd(annualFeeCard.yearlyFees.annualFee) },
        { label: 'Adjusted Rewards (2% × 0.75)', value: fmtUsd(annualFeeCard.rewardsValue) },
        { label: 'Net Yearly Gain', value: fmtUsd(Math.abs(annualFeeCard.netCostAfterRewards)) },
      ],
      takeaway:
        `At 75% point value, rewards ($270) barely exceed the $250 fee—leaving a ${fmtUsd(Math.abs(annualFeeCard.netCostAfterRewards))} net gain before comparing against a $0-fee card.`,
      raw: {
        yearlySpend: annualFeeCard.yearlySpend,
        annualFee: annualFeeCard.yearlyFees.annualFee,
        rewardsValue: annualFeeCard.rewardsValue,
        netCostAfterRewards: annualFeeCard.netCostAfterRewards,
      },
    },
    'minimum-payment-trap-explained': {
      id: 'minimum-payment-trap-explained',
      title: '$5,000 Balance at 22.8% APR: $120/mo vs. $200/mo',
      scenario:
        'Simulates paying $120/month versus adding $80/month extra ($200/month total) on a $5,000 balance.',
      lines: [
        { label: 'Months at $120/mo', value: `${minTrapPayoff.months} months` },
        { label: 'Total Interest at $120/mo', value: fmtUsd(minTrapPayoff.totalInterest) },
        { label: 'Months at $200/mo (+$80)', value: `${minTrapPayoff.extraPaymentSavings?.monthsWithExtra ?? 0} months` },
        { label: 'Interest Saved With +$80/mo', value: fmtUsd(minTrapPayoff.extraPaymentSavings?.interestSaved ?? 0) },
      ],
      takeaway:
        `Adding $80/month cuts ${minTrapPayoff.extraPaymentSavings?.monthsSaved ?? 0} months off payoff and saves ${fmtUsd(minTrapPayoff.extraPaymentSavings?.interestSaved ?? 0)} in interest.`,
      raw: {
        months: minTrapPayoff.months,
        totalInterest: minTrapPayoff.totalInterest,
        monthsWithExtra: minTrapPayoff.extraPaymentSavings?.monthsWithExtra ?? 0,
        interestSaved: minTrapPayoff.extraPaymentSavings?.interestSaved ?? 0,
      },
    },
    'credit-card-grace-period-explained': {
      id: 'credit-card-grace-period-explained',
      title: 'Impact of Losing the Grace Period ($2,000/mo Spend, 24% APR)',
      scenario:
        'Models carrying a $1,000 balance at 24% APR while continuing to spend $2,000/month with the grace period lost.',
      lines: [
        { label: 'Revolving Interest ($1,000 × 24%)', value: fmtUsd(graceLost.revolvingInterest) },
        { label: 'Estimated New-Purchase Interest', value: fmtUsd(graceLost.newPurchaseInterest) },
        { label: 'Total Yearly Interest', value: fmtUsd(graceLost.yearlyInterest) },
      ],
      takeaway:
        `Losing the grace period doubles annual interest from ${fmtUsd(graceLost.revolvingInterest)} to ${fmtUsd(graceLost.yearlyInterest)} in this scenario.`,
      raw: {
        revolvingInterest: graceLost.revolvingInterest,
        newPurchaseInterest: graceLost.newPurchaseInterest,
        yearlyInterest: graceLost.yearlyInterest,
      },
    },
    'apr-vs-monthly-rate-vs-effective-rate': {
      id: 'apr-vs-monthly-rate-vs-effective-rate',
      title: '3.5% Monthly Rate: Simple Annual vs. Monthly Compounded',
      scenario:
        'Compares multiplying 3.5%/month by 12 against compounding monthly via (1 + 0.035)^12 − 1.',
      lines: [
        { label: 'Monthly Rate', value: '3.5%/month' },
        { label: 'Simple Annual APR (3.5% × 12)', value: `${simpleApr}%` },
        { label: 'Effective Rate if Compounded Monthly', value: `${effectiveApr}%` },
      ],
      takeaway:
        `A 3.5%/month rate equals ${simpleApr}% simple annual APR, or ${effectiveApr}% effective if compounded monthly.`,
      raw: {
        simpleApr,
        effectiveApr,
      },
    },
    'credit-card-cash-advance-fees-and-interest': {
      id: 'credit-card-cash-advance-fees-and-interest',
      title: '$1,000 Annual Cash Advance (5% Fee + $500 Average Balance @ 28% APR)',
      scenario:
        'Models $1,000 in annual ATM cash advances with a 5% upfront fee and an average $500 balance accruing 28% APR.',
      lines: [
        { label: 'Upfront Cash Advance Fee (5%)', value: fmtUsd(cashAdv.yearlyFees.cashAdvanceFees) },
        { label: 'Yearly Interest ($500 × 28%)', value: fmtUsd(cashAdv.yearlyInterest) },
        { label: 'Total Annual Cost', value: fmtUsd(cashAdv.totalYearlyCost) },
      ],
      takeaway:
        `The 5% upfront fee (${fmtUsd(cashAdv.yearlyFees.cashAdvanceFees)}) plus interest (${fmtUsd(cashAdv.yearlyInterest)}) totals ${fmtUsd(cashAdv.totalYearlyCost)}/year.`,
      raw: {
        cashAdvanceFees: cashAdv.yearlyFees.cashAdvanceFees,
        yearlyInterest: cashAdv.yearlyInterest,
        totalYearlyCost: cashAdv.totalYearlyCost,
      },
    },
    'does-the-central-bank-rate-change-your-card-interest': {
      id: 'does-the-central-bank-rate-change-your-card-interest',
      title: 'APR Sensitivity Scenario: +1.00 pp on a $3,000 Carried Balance',
      scenario:
        'Compares carrying $3,000 at 22.0% APR versus a 23.0% APR scenario (+1 percentage point).',
      lines: [
        { label: 'Interest at 22.0% APR', value: fmtUsd(aprBase.yearlyInterest) },
        { label: 'Interest at 23.0% APR', value: fmtUsd(aprPlus1.yearlyInterest) },
        { label: 'Annual Interest Difference', value: `+${fmtUsd(aprPlus1.yearlyInterest - aprBase.yearlyInterest)}/yr` },
      ],
      takeaway:
        `Each 1 percentage point APR change shifts annual interest by ${fmtUsd(aprPlus1.yearlyInterest - aprBase.yearlyInterest)} on a $3,000 carried balance.`,
      raw: {
        baseInterest: aprBase.yearlyInterest,
        plus1Interest: aprPlus1.yearlyInterest,
        delta: aprPlus1.yearlyInterest - aprBase.yearlyInterest,
      },
    },
    'dynamic-currency-conversion-explained': {
      id: 'dynamic-currency-conversion-explained',
      title: '$2,000 Foreign Spend at 3.0% Card FX Fee',
      scenario:
        'Baseline issuer foreign transaction fee (3.0%) on $2,000 of annual international spending when paying in local currency.',
      lines: [
        { label: 'Foreign Spend', value: fmtUsd(2000) },
        { label: 'Issuer FX Fee (3.0%)', value: fmtUsd(dccVsLocal.yearlyFees.forexMarkup) },
        { label: 'Total Card FX Cost', value: fmtUsd(dccVsLocal.totalYearlyCost) },
      ],
      takeaway:
        `Paying in local currency limits bank FX charges to ${fmtUsd(dccVsLocal.yearlyFees.forexMarkup)} at 3.0%, avoiding extra merchant conversion markups.`,
      raw: {
        forexMarkup: dccVsLocal.yearlyFees.forexMarkup,
        totalYearlyCost: dccVsLocal.totalYearlyCost,
      },
    },
    'avalanche-vs-snowball-payoff': {
      id: 'avalanche-vs-snowball-payoff',
      title: 'Putting +$70/mo Extra Toward 24% APR ($4,000) vs. 14% APR ($2,000)',
      scenario:
        'Compares payoff interest saved when directing an extra $70/month toward a 24% APR balance versus a 14% APR balance.',
      lines: [
        { label: '24% APR Card ($4,000) Interest Saved (+$70/mo)', value: fmtUsd(highAprCard.extraPaymentSavings?.interestSaved ?? 0) },
        { label: '24% APR Card Months Saved', value: `${highAprCard.extraPaymentSavings?.monthsSaved ?? 0} months` },
        { label: '14% APR Card ($2,000) Interest Saved (+$70/mo)', value: fmtUsd(lowAprCard.extraPaymentSavings?.interestSaved ?? 0) },
        { label: '14% APR Card Months Saved', value: `${lowAprCard.extraPaymentSavings?.monthsSaved ?? 0} months` },
      ],
      takeaway:
        `Directing the extra $70/month to the 24% APR balance saves ${fmtUsd(highAprCard.extraPaymentSavings?.interestSaved ?? 0)} vs. ${fmtUsd(lowAprCard.extraPaymentSavings?.interestSaved ?? 0)} on the 14% balance.`,
      raw: {
        highAprSaved: highAprCard.extraPaymentSavings?.interestSaved ?? 0,
        lowAprSaved: lowAprCard.extraPaymentSavings?.interestSaved ?? 0,
      },
    },
    'credit-card-traps-complete-guide': {
      id: 'credit-card-traps-complete-guide',
      title: 'Combined Cost of Interest, $95 Fee, 1 Late Fee & 3% FX',
      scenario:
        'Spend $2,200/month ($26,400/year), $95 annual fee, $1,800 carried balance at 22.8% APR, one $32 late fee, $1,200 foreign spend at 3%, and 1.5% rewards.',
      lines: [
        { label: 'Yearly Interest', value: fmtUsd(trapsHub.yearlyInterest) },
        { label: 'Annual + Late + FX Fees', value: fmtUsd(trapsHub.yearlyFees.total) },
        { label: 'Gross Yearly Cost', value: fmtUsd(trapsHub.totalYearlyCost) },
        { label: 'Rewards Earned', value: `-${fmtUsd(trapsHub.rewardsValue)}` },
        { label: 'Net Yearly Cost', value: fmtUsd(trapsHub.netCostAfterRewards) },
      ],
      takeaway:
        `Combined interest and fees (${fmtUsd(trapsHub.totalYearlyCost)}) exceed rewards (${fmtUsd(trapsHub.rewardsValue)}), resulting in a ${fmtUsd(trapsHub.netCostAfterRewards)} net annual cost.`,
      raw: {
        yearlyInterest: trapsHub.yearlyInterest,
        feesTotal: trapsHub.yearlyFees.total,
        totalYearlyCost: trapsHub.totalYearlyCost,
        rewardsValue: trapsHub.rewardsValue,
        netCostAfterRewards: trapsHub.netCostAfterRewards,
      },
    },
  };
}

const isCli =
  process.env.GENERATE_EXAMPLES === '1' ||
  (process.argv[1] &&
    typeof import.meta.url === 'string' &&
    path.resolve(process.argv[1]) ===
      path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')));

if (isCli) {
  const examples = buildAllExamples();
  const outPath = path.resolve('data/learn/examples.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(examples, null, 2)}\n`, 'utf8');
  console.log(`Generated ${Object.keys(examples).length} examples -> data/learn/examples.json`);
}
