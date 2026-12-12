import type { CountryConfig } from './types';

export const US_CONFIG: CountryConfig = {
  code: 'us',
  slug: 'us',
  name: 'United States',
  shortName: 'US',
  badge: 'US',
  disclosureDocument: 'account-opening fee & APR table and cardholder agreement',
  currency: {
    code: 'USD',
    symbol: '$',
    locale: 'en-US',
  },
  defaults: {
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
  },
  payoffDefaults: {
    balance: 6500,
    apr: 22.8,
    payment: 220,
    extraPayment: 75,
  },
  ranges: {
    monthlySpendMax: 15000,
    annualFeeMax: 1000,
    carriedBalanceMax: 25000,
    foreignSpendMax: 20000,
    cashAdvanceMax: 5000,
    lateFeeMax: 60,
    balanceMax: 50000,
    paymentMax: 3000,
  },
  marketBenchmarks: [
    {
      label: 'Typical US Credit Card APR',
      value: '21% – 25%+',
      note: 'Standard purchase APRs for revolving accounts commonly exceed 20% across major US issuers.',
      sourceName: 'CFPB Consumer Credit Card Market Report',
      sourceUrl:
        'https://www.consumerfinance.gov/data-research/research-reports/the-consumer-credit-card-market/',
      lastUpdated: 'December 2026',
    },
    {
      label: 'Typical Late Payment Fee',
      value: '$32',
      note: 'Average late fee charged by major issuers (the proposed $8 CFPB cap remains subject to court challenges).',
      sourceName: 'CFPB Credit Card Late Fees',
      sourceUrl:
        'https://www.consumerfinance.gov/rules-policy/final-rules/credit-card-penalty-fees-regulation-z/',
      lastUpdated: 'December 2026',
    },
    {
      label: 'Foreign Transaction Fee',
      value: '0% – 3%',
      note: 'Many cash-back and entry-level cards charge 3% on non-USD or foreign-processed purchases.',
      sourceName: 'CFPB Consumer Resources',
      sourceUrl:
        'https://www.consumerfinance.gov/consumer-tools/credit-cards/',
      lastUpdated: 'December 2026',
    },
  ],
  workedExample: {
    title: 'Everyday $95 US Cash-Back Card With a Carried Balance',
    scenario:
      'A US cardholder spends $2,200/month ($26,400/year), carries $1,800 on average at 22.8% APR, pays one $32 late fee, and spends $1,200 abroad at a 3% foreign transaction fee.',
    lines: [
      { label: 'Yearly Interest ($1,800 × 22.8%)', value: '$410.40' },
      { label: 'Annual Fee', value: '$95.00' },
      { label: 'Late Payment Fee (1 × $32)', value: '$32.00' },
      { label: 'Foreign Transaction Fee ($1,200 × 3%)', value: '$36.00' },
      { label: 'Gross Yearly Cost', value: '$573.40' },
      { label: 'Cash-Back Rewards ($26,400 × 1.5%)', value: '-$396.00' },
      { label: 'Net Yearly Outcome', value: 'You lose $177.40' },
    ],
    takeaway:
      'Interest alone ($410.40) exceeds every dollar of cash back ($396.00)—clearing the carried balance flips this card from a loss to a gain.',
  },
  localRules: [
    {
      title: 'Penalty APR & Loss of Grace Period',
      summary:
        'Under US card agreements, carrying a balance eliminates your interest-free grace period on new purchases, and a 60-day delinquency can trigger a Penalty APR near 29.99%.',
    },
    {
      title: 'The 0% Intro APR & Deferred Interest Trap',
      summary:
        'True 0% intro APR bank cards waive interest during the promo window, whereas retail store cards often use deferred interest—charging retroactive interest from day one if $1 remains unpaid.',
    },
    {
      title: 'Cash Advance Immediate Interest',
      summary:
        'Cash advances typically carry a 5% upfront fee (or $10 minimum) plus a separate, higher APR that starts accruing immediately with no grace period.',
    },
  ],
  faqs: [
    {
      question: 'What is the true annual cost of a US credit card?',
      answer:
        'Your true annual cost equals revolving interest plus annual fees, late payment fees, foreign transaction fees, and cash advance fees, minus the real-world value of rewards you actually redeem.',
    },
    {
      question: 'Do US credit cards charge sales tax on annual fees or interest?',
      answer:
        'No. Unlike countries such as India (18% GST) or the UAE (5% VAT), US credit card interest and bank fees are not subject to a federal sales tax or VAT.',
    },
    {
      question: 'How much does one late payment cost in the US?',
      answer:
        'Beyond the typical $30–$32 late fee, missing a payment forfeits your grace period on new purchases and can hurt your FICO score if it reaches 30 days past due.',
    },
    {
      question: 'When is a $95 or $250 annual fee card worth it?',
      answer:
        'Only if your annual rewards value minus the fee—and minus any interest you pay—beats a no-annual-fee 1.5%–2% cash-back card.',
    },
    {
      question: 'How is credit card interest calculated in the US?',
      answer:
        'Most US issuers use the average daily balance method, multiplying your daily balance by APR/365 each day and compounding monthly.',
    },
    {
      question: 'Does paying the minimum keep me out of trouble?',
      answer:
        'Paying the minimum avoids late fees, but because minimum payments are often only 1%–2% of the balance plus interest, carrying a balance can cost thousands in interest over time.',
    },
  ],
  seo: {
    title: 'US Credit Card True Cost Calculator (2026) | Hidden Fees & APR',
    description:
      'Calculate the real yearly cost of your US credit card after 22%+ APR interest, $32 late fees, 3% foreign transaction fees, and cash-back rewards.',
  },
  lastUpdated: 'December 9, 2026',
};
