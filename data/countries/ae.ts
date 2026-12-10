import type { CountryConfig } from './types';

export const AE_CONFIG: CountryConfig = {
  code: 'ae',
  slug: 'ae',
  name: 'United Arab Emirates',
  shortName: 'UAE',
  badge: 'UAE',
  currency: {
    code: 'AED',
    symbol: 'AED ',
    locale: 'en-AE',
  },
  defaults: {
    monthlySpend: 6000,
    annualFee: 400,
    joiningFee: 0,
    apr: 39.9,
    carriedBalance: 4000,
    lateFeeAmount: 230,
    lateCountPerYear: 1,
    foreignSpendPerYear: 8000,
    forexMarkupPct: 3.0,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 3.0,
    taxPct: 5,
    rewardsPct: 1.5,
    rewardsValueFactor: 1.0,
  },
  payoffDefaults: {
    balance: 15000,
    apr: 39.9,
    payment: 900,
    extraPayment: 300,
  },
  ranges: {
    monthlySpendMax: 50000,
    annualFeeMax: 5000,
    carriedBalanceMax: 100000,
    foreignSpendMax: 80000,
    cashAdvanceMax: 25000,
    lateFeeMax: 300,
    balanceMax: 200000,
    paymentMax: 15000,
  },
  verifiedBenchmarks: [
    {
      label: 'CBUAE Capped Late Payment Fee',
      value: 'Max AED 230',
      note: 'The Central Bank of the UAE caps retail credit card late payment fees at AED 230 (exclusive of 5% VAT).',
      sourceName: 'Central Bank of the UAE (CBUAE)',
      sourceUrl: 'https://www.centralbank.ae/',
      lastUpdated: 'December 2026',
    },
    {
      label: 'Typical UAE Monthly Interest Rate',
      value: '3.19% – 3.5% / mo',
      note: 'Quoted monthly in the UAE, translating to roughly 38%–42% annualized APR on revolving balances.',
      sourceName: 'UAE Banking Key Facts Statements',
      sourceUrl: 'https://www.centralbank.ae/',
      lastUpdated: 'December 2026',
    },
    {
      label: 'UAE 5% VAT on Banking Fees',
      value: '5% VAT',
      note: 'Standard 5% VAT applies to annual fees, late fees, and foreign transaction fees (exclusive of CBUAE caps).',
      sourceName: 'UAE Federal Tax Authority',
      sourceUrl: 'https://tax.gov.ae/',
      lastUpdated: 'December 2026',
    },
  ],
  localRules: [
    {
      title: 'Monthly Rate Quoting vs. Effective APR',
      summary:
        'UAE banks advertise 3.19%–3.5% monthly interest rather than an annual rate. On an annualized basis, carrying a balance costs ~39%–42% per year.',
    },
    {
      title: '5% VAT on Fees (Capped Fees Are Pre-VAT)',
      summary:
        'An AED 230 CBUAE-capped late fee actually bills at AED 241.50 after 5% VAT. TrueCard applies 5% tax automatically to all card fees.',
    },
    {
      title: 'Expat Foreign Spend & Non-AED Markup',
      summary:
        'UAE expats frequently spend abroad or on international flights; most local cards add 2.99%–3.5% (including scheme fees) on non-AED transactions.',
    },
  ],
  faqs: [
    {
      question: 'What is the maximum credit card late fee in the UAE?',
      answer:
        'The Central Bank of the UAE caps the late payment fee at AED 230 before VAT, which equals AED 241.50 after 5% VAT.',
    },
    {
      question: 'Does 5% VAT apply to credit card interest in the UAE?',
      answer:
        'No. Margin/interest charges are exempt from VAT, but 5% VAT applies to explicit service fees such as annual fees, late fees, and foreign transaction fees.',
    },
    {
      question: 'Why does a 3.25% monthly rate equal nearly 40% APR?',
      answer:
        'Because 3.25% × 12 = 39% nominal APR, and daily compounding pushes the effective annual cost even higher if you carry a balance all year.',
    },
    {
      question: 'What happens if I only pay the 5% minimum in the UAE?',
      answer:
        'You avoid the AED 230 late fee, but you lose your 25–55 day grace period and pay monthly finance charges on your remaining and new spend.',
    },
    {
      question: 'How do Islamic credit cards in the UAE differ?',
      answer:
        'Islamic cards replace interest with a fixed monthly profit rate or ujrah fee structure, though the effective cost when carrying a balance is often comparable to conventional APRs.',
    },
    {
      question: 'Are no-annual-fee UAE cashback cards better for expats?',
      answer:
        'Unless you fully maximize airport lounge, golf, and travel perks, a zero-fee cashback card often delivers a better net return after fees and 5% VAT.',
    },
  ],
  seo: {
    title: 'UAE Credit Card True Cost Calculator (2026) | AED 230 Cap & 5% VAT',
    description:
      'Calculate the true annual cost of your UAE credit card in AED after 39.9% APR, AED 230 late fee cap, 5% VAT on fees, and 3% foreign spend markup.',
    keywords: [
      'UAE credit card true cost calculator',
      'UAE credit card late fee AED 230 VAT',
      'credit card interest calculator Dubai UAE',
      'UAE credit card payoff calculator',
    ],
  },
  lastUpdated: 'December 9, 2026',
};
