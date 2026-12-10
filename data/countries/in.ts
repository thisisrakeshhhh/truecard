import type { CountryConfig } from './types';

export const IN_CONFIG: CountryConfig = {
  code: 'in',
  slug: 'in',
  name: 'India',
  shortName: 'India',
  badge: 'IN',
  currency: {
    code: 'INR',
    symbol: '₹',
    locale: 'en-IN',
  },
  defaults: {
    monthlySpend: 35000,
    annualFee: 1000,
    joiningFee: 1000,
    apr: 42.0,
    carriedBalance: 15000,
    lateFeeAmount: 750,
    lateCountPerYear: 1,
    foreignSpendPerYear: 25000,
    forexMarkupPct: 3.5,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 2.5,
    taxPct: 18,
    rewardsPct: 1.5,
    rewardsValueFactor: 0.75,
  },
  payoffDefaults: {
    balance: 75000,
    apr: 42.0,
    payment: 4500,
    extraPayment: 1500,
  },
  ranges: {
    monthlySpendMax: 300000,
    annualFeeMax: 15000,
    carriedBalanceMax: 500000,
    foreignSpendMax: 400000,
    cashAdvanceMax: 100000,
    lateFeeMax: 2000,
    balanceMax: 1000000,
    paymentMax: 60000,
  },
  verifiedBenchmarks: [
    {
      label: 'Typical Indian Card APR',
      value: '35% – 45% p.a.',
      note: 'Finance charges typically run 3.0%–3.75% per month (~36%–45% annualized) on revolving balances.',
      sourceName: 'RBI Master Direction on Credit Cards',
      sourceUrl: 'https://www.rbi.org.in/',
      lastUpdated: 'December 2026',
    },
    {
      label: 'Mandatory GST on All Fees & Interest',
      value: '18% GST',
      note: '18% Goods and Services Tax applies to annual fees, late fees, forex markup, cash advance fees, and interest.',
      sourceName: 'CBIC GST Tariff & Banking Notifications',
      sourceUrl: 'https://www.cbic.gov.in/',
      lastUpdated: 'December 2026',
    },
    {
      label: 'RBI 3-Day Grace Period & Late Fee Slabs',
      value: '₹100 – ₹1,300+',
      note: 'Under RBI rules, late fees only apply if payment is overdue by more than 3 days, based on the unpaid balance slab.',
      sourceName: 'RBI Credit Card Master Direction',
      sourceUrl: 'https://www.rbi.org.in/',
      lastUpdated: 'December 2026',
    },
  ],
  localRules: [
    {
      title: '18% GST Multiplier on Every Fee',
      summary:
        'Every ₹1,000 annual fee actually costs ₹1,180, and every 3.5% forex markup becomes 4.13% after 18% GST. TrueCard automatically models this 18% tax on fees.',
    },
    {
      title: 'Loss of Interest-Free Period from Transaction Date',
      summary:
        'If you pay only the Minimum Amount Due in India, you immediately lose the 45–50 day interest-free period—both your carried balance AND every new swipe accrue ~3.5%/month interest from day one.',
    },
    {
      title: 'RBI Mandatory 3-Day Grace Window',
      summary:
        'Per RBI Master Directions, issuers must grant a 3-day grace period past the due date before levying a late fee or reporting past-due status to CIBIL.',
    },
  ],
  faqs: [
    {
      question: 'Does 18% GST apply to credit card annual fees and forex markup in India?',
      answer:
        'Yes. In India, 18% GST is mandatorily added to joining fees, annual renewal fees, late payment fees, forex markup fees, cash advance fees, and finance charges.',
    },
    {
      question: 'Why is Indian credit card interest so high (36%–45% APR)?',
      answer:
        'Unsecured revolving credit in India is typically priced at 3.0%–3.75% per month, compounding to roughly 42%–45% annualized.',
    },
    {
      question: 'What happens if I pay only the Minimum Amount Due (5%)?',
      answer:
        'You avoid a late fee, but you lose the interest-free grace period on all new purchases and pay 3.5%/month + 18% GST on the remaining balance.',
    },
    {
      question: 'How does the RBI 3-day grace period work?',
      answer:
        'RBI rules prohibit banks from charging a late payment fee or reporting a default to credit bureaus until 3 days after the statement due date.',
    },
    {
      question: 'What is Dynamic Currency Conversion (DCC) markup?',
      answer:
        'If you choose to pay in INR at an overseas terminal or international site, you often pay an extra 3%–5% DCC fee plus issuer cross-currency fees. Always pay in local currency.',
    },
    {
      question: 'Why should I adjust the Rewards Value Factor in India?',
      answer:
        'Many Indian reward points are worth ₹0.20–₹0.50 on statement credit vs ₹1.00 on airmiles or hotel transfers. Adjusting the factor shows your true net benefit.',
    },
  ],
  seo: {
    title: 'India Credit Card True Cost Calculator (2026) | 18% GST & APR',
    description:
      'Calculate the real annual cost of your Indian credit card including 18% GST on fees, 42% APR revolving interest, 3.5% forex markup, and reward points.',
    keywords: [
      'India credit card true cost calculator',
      'credit card 18% GST calculator India',
      'credit card forex markup GST calculator',
      'credit card minimum due trap India',
    ],
  },
  lastUpdated: 'December 9, 2026',
};
