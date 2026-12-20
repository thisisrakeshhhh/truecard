import { SITE_NAME } from '@/lib/brand';
import type { CountryConfig } from './types';

export const AE_CONFIG: CountryConfig = {
  code: 'ae',
  slug: 'ae',
  name: 'United Arab Emirates',
  shortName: 'UAE',
  badge: 'UAE',
  disclosureDocument: 'Key Facts Statement and terms',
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
    taxAppliesToInterest: false,
    payOnlyMinimum: false,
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
  marketBenchmarks: [
    {
      label: 'CBUAE Capped Late Payment Fee',
      value: 'Max AED 230',
      note: 'The Central Bank of the UAE caps retail credit card late payment fees at AED 230 (exclusive of 5% VAT).',
      sourceName: 'Central Bank of the UAE (CBUAE)',
      lastUpdated: 'December 2026',
    },
    {
      label: 'Typical UAE Monthly Interest Rate',
      value: '38.3%–42% APR (3.19%–3.5%/mo, simple annual)',
      note: 'Quoted monthly in the UAE. For example, 3.5%/month equals 42% APR (simple annual) and 51.1% effective annual rate if compounded monthly via (1 + m)^12 − 1.',
      sourceName: 'UAE Banking Key Facts Statements',
      lastUpdated: 'December 2026',
    },
    {
      label: 'UAE 5% VAT on Banking Fees',
      value: '5% VAT',
      note: 'Standard 5% VAT applies to annual fees, late fees, and foreign transaction fees (exclusive of CBUAE caps).',
      sourceName: 'UAE Federal Tax Authority',
      lastUpdated: 'December 2026',
    },
  ],
  workedExample: {
    title: 'UAE Expat Card With AED 230 Late Fee Cap & 5% VAT',
    scenario:
      'A UAE resident spends AED 6,000/month (AED 72,000/year) on an AED 400 card earning 1.5% cashback, carries AED 4,000 at 39.9% APR (3.325%/month, simple annual), hits the AED 230 late fee cap once, and spends AED 8,000 in non-AED currencies at 3%.',
    lines: [
      { label: 'Yearly Interest (AED 4,000 × 39.9%)', value: 'AED 1,596.00' },
      { label: 'Annual Fee', value: 'AED 400.00' },
      { label: 'Capped Late Fee (1 × AED 230)', value: 'AED 230.00' },
      { label: 'Non-AED FX Markup (AED 8,000 × 3%)', value: 'AED 240.00' },
      { label: '5% VAT (on AED 870 bank fees only)', value: 'AED 43.50' },
      { label: 'Gross Yearly Cost', value: 'AED 2,509.50' },
      { label: 'Cashback Earned (AED 72,000 × 1.5%)', value: '-AED 1,080.00' },
      { label: 'Net Yearly Outcome', value: 'You lose AED 1,429.50' },
    ],
    takeaway:
      'UAE 5% VAT applies to explicit fees (making an AED 230 late fee bill at AED 241.50), while revolving interest at 3.325%/month drives over 60% of the total bill.',
  },
  localRules: [
    {
      title: 'Monthly Rate Quoting vs. Simple & Effective APR',
      summary:
        'UAE banks advertise 3.19%–3.5% monthly interest rather than an annual rate. On a simple annual basis that is 38.3%–42% APR; if compounded monthly via (1 + m)^12 − 1, 3.5%/month equals a 51.1% effective annual rate.',
    },
    {
      title: '5% VAT on Fees (Capped Fees Are Pre-VAT)',
      summary:
        `An AED 230 CBUAE-capped late fee actually bills at AED 241.50 after 5% VAT. ${SITE_NAME} applies 5% tax automatically to all card fees.`,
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
      question: 'Why is 3.25% monthly shown as 39% APR (simple annual)?',
      answer:
        'Because 3.25% × 12 = 39% APR (simple annual). If interest compounds monthly via (1 + 0.0325)^12 − 1, the effective annual rate is 46.8% (and at 3.5%/month, 42% simple APR equals 51.1% effective).',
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
  },
  lastUpdated: 'December 9, 2026',
};
