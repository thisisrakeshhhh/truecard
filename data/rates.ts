import type { CountryCode } from './countries';

export type RateDirection = 'raised' | 'cut' | 'held' | 'TODO';

export interface RateLastChange {
  date: string;
  bps: number | null;
  direction: RateDirection;
}

export interface RateContextEntry {
  country: CountryCode;
  rateName: string;
  value: string;
  lastChange: RateLastChange;
  nextMeeting: string;
  sourceUrl: string;
  checkedOn: string;
  cardLinkNote: string;
}

export const RATES: Record<CountryCode, RateContextEntry> = {
  in: {
    country: 'in',
    rateName: 'RBI Policy Repo Rate',
    value: '6.00%',
    lastChange: {
      date: '2026-12-04',
      bps: 50,
      direction: 'raised',
    },
    nextMeeting: 'TODO',
    sourceUrl: 'https://www.rbi.org.in/',
    checkedOn: '2026-12-04',
    cardLinkNote:
      'Indian credit card APRs are set in each issuer’s MITC / Key Fact Statement and do not automatically reset with the repo rate, though broader funding costs may affect future pricing.',
  },
  us: {
    country: 'us',
    rateName: 'Federal Funds Target Range',
    value: 'TODO',
    lastChange: {
      date: 'TODO',
      bps: null,
      direction: 'TODO',
    },
    nextMeeting: 'TODO',
    sourceUrl: 'TODO',
    checkedOn: 'TODO',
    cardLinkNote:
      'Many US variable-rate credit cards track the Wall Street Journal Prime Rate, which generally moves with changes in the Federal Reserve’s policy rate.',
  },
  uk: {
    country: 'uk',
    rateName: 'Bank of England Bank Rate',
    value: 'TODO',
    lastChange: {
      date: 'TODO',
      bps: null,
      direction: 'TODO',
    },
    nextMeeting: 'TODO',
    sourceUrl: 'TODO',
    checkedOn: 'TODO',
    cardLinkNote:
      'UK credit card interest rates are set individually by card issuers under their credit agreements and are not automatically tied one-for-one to Bank Rate.',
  },
  ca: {
    country: 'ca',
    rateName: 'Bank of Canada Policy Interest Rate',
    value: 'TODO',
    lastChange: {
      date: 'TODO',
      bps: null,
      direction: 'TODO',
    },
    nextMeeting: 'TODO',
    sourceUrl: 'TODO',
    checkedOn: 'TODO',
    cardLinkNote:
      'Most Canadian credit card purchase APRs are fixed in cardholder agreements, though variable-rate products and future issuer offers can reflect changes in prime lending rates.',
  },
  au: {
    country: 'au',
    rateName: 'RBA Cash Rate Target',
    value: 'TODO',
    lastChange: {
      date: 'TODO',
      bps: null,
      direction: 'TODO',
    },
    nextMeeting: 'TODO',
    sourceUrl: 'TODO',
    checkedOn: 'TODO',
    cardLinkNote:
      'Australian credit card purchase rates are set by individual lenders and historically adjust less directly than variable home loan rates when the cash rate moves.',
  },
  ae: {
    country: 'ae',
    rateName: 'CBUAE Base Rate',
    value: 'TODO',
    lastChange: {
      date: 'TODO',
      bps: null,
      direction: 'TODO',
    },
    nextMeeting: 'TODO',
    sourceUrl: 'TODO',
    checkedOn: 'TODO',
    cardLinkNote:
      'UAE credit card finance charges are typically quoted as fixed monthly rates in each bank’s Key Facts Statement rather than automatically indexed to the CBUAE Base Rate.',
  },
};
