export type WorldRegion =
  | 'Asia'
  | 'Europe'
  | 'Americas'
  | 'Middle East'
  | 'Africa'
  | 'Oceania';

export type WorldStatus = 'draft' | 'published';

export interface WorldCurrency {
  code: string;
  name: string;
  symbol: string;
}

export interface WorldCentralBank {
  name: string;
  abbreviation: string;
  officialUrl: string;
  policyRateName: string;
  policyRatePageUrl: string;
}

export interface WorldRegulator {
  name: string;
  role: string;
  url: string;
}

export interface WorldComplaintsBody {
  name: string;
  url: string;
  note?: string;
}

export interface WorldKeyLaw {
  name: string;
  url: string;
  summary: string;
}

export interface WorldConsumerProtection {
  topic: string;
  summary: string;
  claimId: string;
}

export interface WorldPricingNote {
  summary: string;
  claimId: string;
}

export interface WorldFaq {
  question: string;
  answer: string;
  claimId?: string;
  claimIds?: string[];
}

export interface WorldConsumerGuide {
  title: string;
  publisher: string;
  url: string;
  claimId?: string;
}

export interface WorldCountryData {
  code: string;
  name: string;
  region: WorldRegion;
  tier: 1 | 2;
  status: WorldStatus;
  updated: string;
  title: string;
  description: string;
  overview: string;
  currency: WorldCurrency;
  centralBank: WorldCentralBank;
  consumerCreditRegulators: WorldRegulator[];
  complaintsBodies: WorldComplaintsBody[];
  keyLaws: WorldKeyLaw[];
  consumerProtections: WorldConsumerProtection[];
  pricingNote: WorldPricingNote | null;
  relatedCalculatorPath: string | null;
  consumerGuides?: WorldConsumerGuide[];
  faqs: WorldFaq[];
}

export interface WorldClaim {
  id: string;
  claim: string;
  sourceUrl: string;
  sourceSection: string;
  language: string;
  verified: boolean;
  checkedOn: string | null;
  note?: string;
}

export interface WorldCountryEntry {
  data: WorldCountryData;
  claims: WorldClaim[];
}
