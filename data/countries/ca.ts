import type { CountryConfig } from './types';

export const CA_CONFIG: CountryConfig = {
  code: 'ca',
  slug: 'ca',
  name: 'Canada',
  shortName: 'Canada',
  badge: 'CA',
  disclosureDocument: 'Information Box and cardholder agreement',
  currency: {
    code: 'CAD',
    symbol: 'CA$',
    locale: 'en-CA',
  },
  defaults: {
    monthlySpend: 2000,
    annualFee: 120,
    joiningFee: 0,
    apr: 19.99,
    carriedBalance: 1500,
    lateFeeAmount: 29,
    lateCountPerYear: 1,
    foreignSpendPerYear: 1500,
    forexMarkupPct: 2.5,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 3.5,
    taxPct: 0,
    taxAppliesToInterest: false,
    payOnlyMinimum: false,
    rewardsPct: 1.5,
    rewardsValueFactor: 1.0,
  },
  payoffDefaults: {
    balance: 5500,
    apr: 19.99,
    payment: 200,
    extraPayment: 75,
  },
  ranges: {
    monthlySpendMax: 15000,
    annualFeeMax: 800,
    carriedBalanceMax: 25000,
    foreignSpendMax: 20000,
    cashAdvanceMax: 5000,
    lateFeeMax: 60,
    balanceMax: 50000,
    paymentMax: 3000,
  },
  marketBenchmarks: [
    {
      label: 'Standard Canadian Purchase APR',
      value: '19.99% – 21.99%',
      note: 'Most major Canadian bank rewards cards carry a standard 19.99%–21.99% purchase APR.',
      sourceName: 'Financial Consumer Agency of Canada (FCAC)',
      sourceUrl:
        'https://www.canada.ca/en/financial-consumer-agency/services/credit-cards.html',
      lastUpdated: 'December 2026',
    },
    {
      label: 'Standard Foreign Transaction Fee',
      value: '2.5%',
      note: 'The standard currency conversion markup across major Canadian Visa, Mastercard, and Amex issuers.',
      sourceName: 'FCAC Credit Card Fees Guide',
      sourceUrl:
        'https://www.canada.ca/en/financial-consumer-agency/services/credit-cards/credit-card-fees.html',
      lastUpdated: 'December 2026',
    },
    {
      label: 'Minimum 21-Day Grace Period',
      value: '21 Days',
      note: 'Federal regulations require at least a 21-day interest-free grace period on new purchases if you pay in full.',
      sourceName: 'Government of Canada Credit Card Regulations',
      sourceUrl:
        'https://www.canada.ca/en/financial-consumer-agency/services/credit-cards/how-credit-cards-work.html',
      lastUpdated: 'December 2026',
    },
  ],
  workedExample: {
    title: 'CA$120 Canadian Rewards Card Used for US Online Shopping',
    scenario:
      'A Canadian household spends CA$2,000/month (CA$24,000/year) earning 1.5%, carries CA$1,500 at 19.99% APR, pays one CA$29 late charge, and buys CA$1,500 of USD-billed goods at the standard 2.5% conversion fee.',
    lines: [
      { label: 'Yearly Interest (CA$1,500 × 19.99%)', value: 'CA$299.85' },
      { label: 'Annual Fee', value: 'CA$120.00' },
      { label: 'Late Payment Fee (1 × CA$29)', value: 'CA$29.00' },
      { label: 'FX Conversion Fee (CA$1,500 × 2.5%)', value: 'CA$37.50' },
      { label: 'Gross Yearly Cost', value: 'CA$486.35' },
      { label: 'Rewards Earned (CA$24,000 × 1.5%)', value: '-CA$360.00' },
      { label: 'Net Yearly Outcome', value: 'You lose CA$126.35' },
    ],
    takeaway:
      'Moving USD spend to a no-FX-fee card saves CA$37.50 instantly, while clearing the CA$1,500 revolving balance removes CA$299.85 in interest.',
  },
  localRules: [
    {
      title: 'The 2.5% Foreign Currency Conversion Fee',
      summary:
        'Almost all Big Six Canadian bank cards charge a 2.5% foreign exchange markup on USD and international purchases, even when shopping online from US retailers.',
    },
    {
      title: 'Penalty Interest Rate Hikes',
      summary:
        'Missing two or more minimum payments in a 12-month period in Canada commonly triggers a penalty APR increase from 19.99% up to 24.99%–27.99%.',
    },
    {
      title: 'Quebec Minimum Payment Rules',
      summary:
        'In Quebec, minimum monthly payments on credit cards are regulated at higher thresholds (5% of balance) to prevent perpetual debt traps.',
    },
  ],
  faqs: [
    {
      question: 'Why do Canadian credit cards charge 2.5% on USD purchases?',
      answer:
        'Most Canadian issuers add a 2.5% foreign currency conversion fee on top of the Visa/Mastercard/Amex exchange rate whenever a charge is billed in a non-CAD currency.',
    },
    {
      question: 'What is the typical credit card interest rate in Canada?',
      answer:
        'Standard rewards cards typically charge 19.99% to 21.99% on purchases and 22.99%+ on cash advances.',
    },
    {
      question: 'Are credit card annual fees worth it in Canada?',
      answer:
        'A CA$120–CA$150 card is only worth it if your net rewards value after subtracting interest and forex fees exceeds a no-fee 1%–2% cash-back card.',
    },
    {
      question: 'Does carrying a balance cancel my 21-day grace period?',
      answer:
        'Yes. If you do not pay your statement balance in full by the due date, new purchases typically accrue interest immediately from the transaction date.',
    },
    {
      question: 'How does cash advance interest work in Canada?',
      answer:
        'Cash advances—including lottery tickets, wire transfers, and ATM withdrawals—have no grace period and incur both an upfront fee and higher interest from day one.',
    },
    {
      question: 'Is there GST/HST on credit card fees in Canada?',
      answer:
        'No. Financial services such as credit card interest and annual fees are exempt from GST/HST.',
    },
  ],
  seo: {
    title: 'Canada Credit Card True Cost Calculator (2026) | 2.5% FX & APR',
    description:
      'Calculate the real annual cost of your Canadian credit card including 19.99% APR interest, 2.5% foreign transaction fees, annual fees, and rewards.',
  },
  lastUpdated: 'December 9, 2026',
};
