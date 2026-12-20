import { SITE_NAME } from '@/lib/brand';
import type { CountryConfig } from './types';

export const IN_CONFIG: CountryConfig = {
  code: 'in',
  slug: 'in',
  name: 'India',
  shortName: 'India',
  badge: 'IN',
  disclosureDocument: 'MITC / Key Fact Statement',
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
    taxAppliesToInterest: true,
    payOnlyMinimum: false,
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
  marketBenchmarks: [
    {
      label: 'Typical Indian Card APR',
      value: '36%–45% APR (3.0%–3.75%/mo, simple annual)',
      note: 'At 3.5%/month, the simple annual rate is 42% APR; if compounded monthly via (1 + m)^12 − 1, the effective annual rate is 51.1%. One issuer publishes 21.48%–47.40% depending on the card.',
      sourceName: 'Issuer MITC examples',
      lastUpdated: 'December 2026',
    },
    {
      label: 'Mandatory GST on All Fees & Interest',
      value: '18% GST',
      note: '18% Goods and Services Tax applies to annual fees, late fees, forex markup, cash advance fees, and interest.',
      sourceName: 'CBIC GST Tariff & Banking Notifications',
      lastUpdated: 'December 2026',
    },
    {
      label: 'Late Fee Slabs (after RBI 3-day grace window)',
      value: '₹100 – ₹1,300+ (issuer-set)',
      note: "Under RBI rules, late fees only apply if payment is overdue by more than 3 days. Slab amounts come from issuer-set fee tables, which vary and change; example: one issuer's table effective 15 June 2026.",
      sourceName: "Issuer-set fee tables, which vary and change; example: one issuer's table effective 15 June 2026",
      lastUpdated: 'December 2026',
    },
  ],
  workedExample: {
    title: 'First-Year Indian Card With 18% GST on Fees & Interest',
    scenario:
      'A cardholder in India spends ₹35,000/month (₹4,20,000/year) on a card with a ₹1,000 joining fee and ₹1,000 annual fee, carries ₹15,000 at 42% APR (3.5%/month, simple annual), pays one ₹750 late fee (example amount), spends ₹25,000 abroad at 3.5% markup, and earns 1.5% points valued at 75%.',
    lines: [
      { label: 'Yearly Interest (₹15,000 × 42%)', value: '₹6,300.00' },
      { label: 'Joining + Annual Fee', value: '₹2,000.00' },
      { label: 'Late Fee (1 × ₹750 example amount)', value: '₹750.00' },
      { label: 'Forex Markup (₹25,000 × 3.5%)', value: '₹875.00' },
      { label: '18% GST (on ₹9,925 fees + interest)', value: '₹1,786.50' },
      { label: 'Gross Yearly Cost', value: '₹11,711.50' },
      { label: 'Adjusted Rewards (₹4,20,000 × 1.5% × 0.75)', value: '-₹4,725.00' },
      { label: 'Net Yearly Outcome', value: 'You lose ₹6,986.50' },
    ],
    takeaway:
      'GST adds ₹1,786.50 on top of the headline bank charges—and if you pay only the minimum due, lost grace-period interest pushes the loss far higher.',
  },
  localRules: [
    {
      title: '18% GST Multiplier on Every Fee',
      summary:
        `Every ₹1,000 annual fee actually costs ₹1,180, and every 3.5% forex markup becomes 4.13% after 18% GST. ${SITE_NAME} automatically models this 18% tax on fees.`,
    },
    {
      title: 'Loss of Interest-Free Period from Transaction Date',
      summary:
        'If you pay only the Minimum Amount Due in India, you typically lose the interest-free grace period on new purchases—both your carried balance and new swipes accrue finance charges from the transaction date.',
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
      question: 'Why is Indian credit card interest so high (42% APR / 3.5% monthly)?',
      answer:
        'Unsecured revolving credit in India is typically priced at 3.0%–3.75% per month (36%–45% APR, simple annual). At 3.5%/month, the effective annual rate if compounded monthly is (1 + 0.035)^12 − 1 = 51.1%.',
    },
    {
      question: 'What happens if I pay only the Minimum Amount Due?',
      answer:
        'The minimum is typically a percentage of the outstanding balance plus 100% of interest, GST and fees, and the percentage varies by issuer; see your MITC. Paying only the minimum avoids a late fee, but you lose the interest-free grace period on new purchases and pay finance charges plus 18% GST on the remaining balance.',
    },
    {
      question: 'How does the RBI 3-day grace period work?',
      answer:
        'RBI rules prohibit banks from charging a late payment fee or reporting a default to credit bureaus until 3 days after the statement due date.',
    },
    {
      question: 'What is Dynamic Currency Conversion (DCC) markup?',
      answer:
        "If you choose to pay in INR at an overseas terminal or international site, a DCC markup may apply. Fees vary by issuer and card (for example, one issuer's MITC lists 1%–2% plus GST); check your MITC.",
    },
    {
      question: 'Why should I adjust the Rewards Value Factor in India?',
      answer:
        'Reward point redemption values vary depending on whether you redeem for statement credit, vouchers, or travel transfers. Adjusting the factor reflects your actual redemption value.',
    },
  ],
  seo: {
    title: 'India Credit Card True Cost Calculator (2026) | 18% GST & APR',
    description:
      'Calculate the real annual cost of your Indian credit card including 18% GST on fees and interest, 42% APR revolving interest, 3.5% forex markup, and reward points.',
  },
  lastUpdated: 'December 9, 2026',
};
