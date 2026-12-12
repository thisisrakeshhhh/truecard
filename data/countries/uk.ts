import type { CountryConfig } from './types';

export const UK_CONFIG: CountryConfig = {
  code: 'uk',
  slug: 'uk',
  name: 'United Kingdom',
  shortName: 'UK',
  badge: 'UK',
  disclosureDocument: 'Summary Box and credit agreement',
  currency: {
    code: 'GBP',
    symbol: '£',
    locale: 'en-GB',
  },
  defaults: {
    monthlySpend: 1400,
    annualFee: 0,
    joiningFee: 0,
    apr: 23.5,
    carriedBalance: 1200,
    lateFeeAmount: 12,
    lateCountPerYear: 1,
    foreignSpendPerYear: 1000,
    forexMarkupPct: 2.99,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 3.0,
    taxPct: 0,
    taxAppliesToInterest: false,
    payOnlyMinimum: false,
    rewardsPct: 0.5,
    rewardsValueFactor: 1.0,
  },
  payoffDefaults: {
    balance: 4000,
    apr: 23.5,
    payment: 150,
    extraPayment: 50,
  },
  ranges: {
    monthlySpendMax: 10000,
    annualFeeMax: 700,
    carriedBalanceMax: 20000,
    foreignSpendMax: 15000,
    cashAdvanceMax: 4000,
    lateFeeMax: 30,
    balanceMax: 35000,
    paymentMax: 2500,
  },
  marketBenchmarks: [
    {
      label: 'UK Average Credit Card APR',
      value: '21% – 25%',
      note: 'Bank of England quoted household credit card rates typically sit in the low-to-mid 20% range.',
      sourceName: 'Bank of England Effective Interest Rates',
      sourceUrl:
        'https://www.bankofengland.co.uk/statistics/effective-interest-rates',
      lastUpdated: 'December 2026',
    },
    {
      label: 'Standard UK Late Payment Fee',
      value: '£12',
      note: 'Industry-standard £12 default charge benchmark stemming from OFT guidance and monitored by the FCA.',
      sourceName: 'FCA Consumer Credit Sourcebook (CONC)',
      sourceUrl: 'https://www.fca.org.uk/consumers/credit-cards',
      lastUpdated: 'December 2026',
    },
    {
      label: 'Non-Sterling Transaction Fee',
      value: '2.75% – 2.99%',
      note: 'Most high-street UK credit cards add nearly 3% on foreign currency purchases.',
      sourceName: 'MoneyHelper UK Credit Card Guide',
      sourceUrl:
        'https://www.moneyhelper.org.uk/en/everyday-money/credit/credit-cards',
      lastUpdated: 'December 2026',
    },
  ],
  workedExample: {
    title: 'No-Fee UK Card With Holiday Spend & One £12 Default Charge',
    scenario:
      'A UK cardholder spends £1,400/month (£16,800/year) earning 0.5% cashback, carries £1,200 at 23.5% APR, incurs one £12 default fee, and puts £1,000 of European travel on a 2.99% non-sterling card.',
    lines: [
      { label: 'Yearly Interest (£1,200 × 23.5%)', value: '£282.00' },
      { label: 'Default Late Fee (1 × £12)', value: '£12.00' },
      { label: 'Non-Sterling Fee (£1,000 × 2.99%)', value: '£29.90' },
      { label: 'Gross Yearly Cost', value: '£323.90' },
      { label: 'Cashback Earned (£16,800 × 0.5%)', value: '-£84.00' },
      { label: 'Net Yearly Outcome', value: 'You lose £239.90' },
    ],
    takeaway:
      'Because UK interchange caps keep cashback modest (often 0.25%–0.5%), even a single £12 fee and occasional non-sterling spending can quickly outstrip rewards.',
  },
  localRules: [
    {
      title: 'Representative APR vs. Purchase Interest Rate',
      summary:
        'In the UK, Representative APR includes mandatory fees (like an annual fee) in addition to the interest rate, and lenders only have to offer the advertised rate to at least 51% of accepted applicants.',
    },
    {
      title: 'FCA Persistent Debt Rules (18–36 Months)',
      summary:
        'Under FCA rules, if you pay more in interest and charges than toward your principal balance over 18 months, your card issuer must step in and prompt you to increase repayments.',
    },
    {
      title: 'Section 75 Protection & Cash Advance Trap',
      summary:
        'UK cards offer valuable Section 75 protection on purchases £100–£30,000, but using your card at an ATM or buying foreign currency triggers a ~3% cash advance fee plus immediate daily interest.',
    },
  ],
  faqs: [
    {
      question: 'Why is the UK standard late payment fee £12?',
      answer:
        'The £12 cap became standard across UK banks following the Office of Fair Trading ruling that default charges must reflect administrative costs rather than punitive profit.',
    },
    {
      question: 'What is the difference between APR and interest rate in the UK?',
      answer:
        'The interest rate only measures borrowing cost, while APR folds in compulsory account fees like annual fees so you can compare cards on a like-for-like basis.',
    },
    {
      question: 'How much do UK banks charge for spending abroad?',
      answer:
        'Standard UK credit cards typically charge a 2.75% to 2.99% non-sterling transaction fee, though specialist travel cards charge 0%.',
    },
    {
      question: 'Is there VAT on UK credit card fees?',
      answer:
        'No. Financial services and credit card interest/fees in the UK are generally exempt from VAT.',
    },
    {
      question: 'What happens if I only pay the minimum in the UK?',
      answer:
        'You avoid the £12 late fee, but interest compounds monthly and if your account stays in persistent debt for 36 months, the issuer may suspend the card.',
    },
    {
      question: 'Why are UK cashback rewards lower than in the US?',
      answer:
        'UK interchange fees are capped at 0.3% for credit cards, leaving issuers much less margin to fund 2%+ cash-back programs outside premium Amex cards.',
    },
  ],
  seo: {
    title: 'UK Credit Card True Cost Calculator (2026) | APR, £12 Fee & FX',
    description:
      'Find out what your UK credit card really costs each year after Bank of England-level APRs, £12 default fees, 2.99% non-sterling fees, and rewards.',
  },
  lastUpdated: 'December 9, 2026',
};
