import type { CountryConfig } from './types';

export const AU_CONFIG: CountryConfig = {
  code: 'au',
  slug: 'au',
  name: 'Australia',
  shortName: 'Australia',
  badge: 'AU',
  disclosureDocument: 'Key Facts Sheet and terms',
  currency: {
    code: 'AUD',
    symbol: 'A$',
    locale: 'en-AU',
  },
  defaults: {
    monthlySpend: 2200,
    annualFee: 149,
    joiningFee: 0,
    apr: 19.5,
    carriedBalance: 1600,
    lateFeeAmount: 20,
    lateCountPerYear: 1,
    foreignSpendPerYear: 1500,
    forexMarkupPct: 3.0,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 3.0,
    taxPct: 0,
    taxAppliesToInterest: false,
    payOnlyMinimum: false,
    rewardsPct: 1.0,
    rewardsValueFactor: 0.85,
  },
  payoffDefaults: {
    balance: 5000,
    apr: 19.5,
    payment: 190,
    extraPayment: 60,
  },
  ranges: {
    monthlySpendMax: 15000,
    annualFeeMax: 900,
    carriedBalanceMax: 25000,
    foreignSpendMax: 20000,
    cashAdvanceMax: 5000,
    lateFeeMax: 50,
    balanceMax: 50000,
    paymentMax: 3000,
  },
  marketBenchmarks: [
    {
      label: 'Average Australian Purchase Rate',
      value: '18% – 20%+',
      note: 'RBA data highlighted by ASIC MoneySmart shows standard credit card rates typically sit above 18% p.a.',
      sourceName: 'ASIC MoneySmart Credit Cards',
      sourceUrl: 'https://moneysmart.gov.au/credit-cards',
      lastUpdated: 'December 2026',
    },
    {
      label: 'Typical Late Payment Fee',
      value: 'A$10 – A$20+',
      note: 'Charged when at least the minimum monthly repayment is not received by the due date.',
      sourceName: 'ASIC MoneySmart Credit Card Fees',
      sourceUrl: 'https://moneysmart.gov.au/credit-cards/credit-card-fees',
      lastUpdated: 'December 2026',
    },
    {
      label: 'International Transaction Fee',
      value: '3.0% – 3.5%',
      note: 'Most traditional Australian bank cards charge ~3% on overseas or AUD-settled international merchants.',
      sourceName: 'Reserve Bank of Australia (RBA)',
      sourceUrl: 'https://www.rba.gov.au/statistics/tables/',
      lastUpdated: 'December 2026',
    },
  ],
  workedExample: {
    title: 'Australian Points Card With 85% Redemption Value',
    scenario:
      'An Australian cardholder spends A$2,200/month (A$26,400/year) on a A$149 card earning 1.0% headline points valued at 85%, carries A$1,600 at 19.5% p.a., misses one payment (A$20), and spends A$1,500 with overseas merchants at 3%.',
    lines: [
      { label: 'Yearly Interest (A$1,600 × 19.5%)', value: 'A$312.00' },
      { label: 'Annual Fee', value: 'A$149.00' },
      { label: 'Late Payment Fee (1 × A$20)', value: 'A$20.00' },
      { label: 'International Fee (A$1,500 × 3%)', value: 'A$45.00' },
      { label: 'Gross Yearly Cost', value: 'A$526.00' },
      { label: 'Adjusted Rewards (A$26,400 × 1% × 0.85)', value: '-A$224.40' },
      { label: 'Net Yearly Outcome', value: 'You lose A$301.60' },
    ],
    takeaway:
      'When points redeem below 1 cent each, a A$149 annual fee plus overseas merchant fees leaves the card firmly in net loss even before revolving interest.',
  },
  localRules: [
    {
      title: 'Overseas Merchant AUD Billing Still Triggers FX Fees',
      summary:
        'Many Australian banks charge a 3% international transaction fee even when an overseas website bills you in Australian Dollars (AUD) because the processor is domiciled abroad.',
    },
    {
      title: 'Cash Advance & Quasi-Cash Transactions',
      summary:
        'Gambling, crypto exchanges, and ATM withdrawals are classified as cash advances—incurring a ~3% fee and ~21.99% interest from day one.',
    },
    {
      title: '3-Year Credit Limit Assessment Rule',
      summary:
        'Australian lenders must assess credit card limits based on your ability to repay the entire limit within three years.',
    },
  ],
  faqs: [
    {
      question: 'Why am I charged an international fee on AUD purchases in Australia?',
      answer:
        'If the merchant’s acquiring bank is located outside Australia, many issuers still apply their 3%–3.5% international transaction fee even when the checkout price is in AUD.',
    },
    {
      question: 'What is the average credit card interest rate in Australia?',
      answer:
        'Standard purchase rates average around 18%–20% p.a., while low-rate cards sit around 10%–14% p.a.',
    },
    {
      question: 'Are credit card surcharges included in this calculator?',
      answer:
        'Merchant card surcharges (typically 0.5%–1.5% in Australia) are charged at checkout rather than by your bank, so factor them in alongside your annual fee.',
    },
    {
      question: 'How much are late payment fees in Australia?',
      answer:
        'Major Australian banks typically charge A$15 to A$20 per missed minimum payment, alongside loss of interest-free days.',
    },
    {
      question: 'Are Qantas or Velocity points worth 1 cent each?',
      answer:
        'Not always. Gift-card redemptions often yield 0.4–0.6 cents per point, whereas business-class flight redemptions can yield 1.5+ cents—use the rewards value slider to model your real redemption rate.',
    },
    {
      question: 'Does GST apply to Australian credit card interest?',
      answer:
        'No. Financial supplies including credit card interest and account fees are input-taxed (no GST charged to the consumer).',
    },
  ],
  seo: {
    title: 'Australia Credit Card True Cost Calculator (2026) | Fees & APR',
    description:
      'Calculate the real yearly cost of your Australian credit card after 19.5% p.a. interest, 3% international fees, late fees, and rewards.',
  },
  lastUpdated: 'December 9, 2026',
};
