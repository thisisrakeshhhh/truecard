import type { TrueCostInput } from '@/lib/calc';

export type CountryCode = 'us' | 'uk' | 'ca' | 'au' | 'in' | 'ae';

export interface MarketBenchmark {
  label: string;
  value: string;
  note: string;
  sourceName: string;
  sourceUrl?: string;
  lastUpdated: string;
}

export interface LocalRule {
  title: string;
  summary: string;
}

export interface CountryFaq {
  question: string;
  answer: string;
}

export interface CountryWorkedExample {
  title: string;
  scenario: string;
  lines: Array<{ label: string; value: string }>;
  takeaway: string;
}

export interface CountryConfig {
  code: CountryCode;
  slug: CountryCode;
  name: string;
  shortName: string;
  badge: string;
  disclosureDocument: string;
  currency: {
    code: string;
    symbol: string;
    locale: string;
  };
  defaults: TrueCostInput;
  payoffDefaults: {
    balance: number;
    apr: number;
    payment: number;
    extraPayment: number;
  };
  ranges: {
    monthlySpendMax: number;
    annualFeeMax: number;
    carriedBalanceMax: number;
    foreignSpendMax: number;
    cashAdvanceMax: number;
    lateFeeMax: number;
    balanceMax: number;
    paymentMax: number;
  };
  marketBenchmarks: MarketBenchmark[];
  workedExample: CountryWorkedExample;
  localRules: LocalRule[];
  faqs: CountryFaq[];
  seo: {
    title: string;
    description: string;
  };
  lastUpdated: string;
}
