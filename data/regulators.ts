import type { CountryCode } from './countries';

export interface RegulatorRef {
  name: string;
  /** Official regulator URL, or 'TODO' if not yet manually confirmed. */
  officialUrl: string;
}

export interface CountryRegulators {
  country: CountryCode;
  worldHubCode: string;
  policyRateSetter: RegulatorRef;
  policyRateName: string;
  consumerCreditRegulator: RegulatorRef;
  complaintsBody: RegulatorRef;
}

export const REGULATORS: Record<CountryCode, CountryRegulators> = {
  us: {
    country: 'us',
    worldHubCode: 'us',
    policyRateSetter: {
      name: 'Federal Reserve (FOMC)',
      officialUrl: 'TODO',
    },
    policyRateName: 'Federal funds rate',
    consumerCreditRegulator: {
      name: 'Consumer Financial Protection Bureau (CFPB), OCC, and FDIC',
      officialUrl: 'https://www.consumerfinance.gov/consumer-tools/credit-cards/',
    },
    complaintsBody: {
      name: 'CFPB Complaint Portal',
      officialUrl: 'TODO',
    },
  },
  uk: {
    country: 'uk',
    worldHubCode: 'gb',
    policyRateSetter: {
      name: 'Bank of England',
      officialUrl: 'https://www.bankofengland.co.uk/statistics/effective-interest-rates',
    },
    policyRateName: 'Bank Rate',
    consumerCreditRegulator: {
      name: 'Financial Conduct Authority (FCA)',
      officialUrl: 'https://www.fca.org.uk/consumers/credit-cards',
    },
    complaintsBody: {
      name: 'Financial Ombudsman Service',
      officialUrl: 'TODO',
    },
  },
  ca: {
    country: 'ca',
    worldHubCode: 'ca',
    policyRateSetter: {
      name: 'Bank of Canada',
      officialUrl: 'TODO',
    },
    policyRateName: 'Overnight rate',
    consumerCreditRegulator: {
      name: 'Financial Consumer Agency of Canada (FCAC)',
      officialUrl:
        'https://www.canada.ca/en/financial-consumer-agency/services/credit-cards.html',
    },
    complaintsBody: {
      name: 'Your bank, then its ombudsman, then FCAC',
      officialUrl: 'TODO',
    },
  },
  au: {
    country: 'au',
    worldHubCode: 'au',
    policyRateSetter: {
      name: 'Reserve Bank of Australia (RBA)',
      officialUrl: 'https://www.rba.gov.au/statistics/tables/',
    },
    policyRateName: 'Cash rate',
    consumerCreditRegulator: {
      name: 'ASIC (consumer credit)',
      officialUrl: 'https://moneysmart.gov.au/credit-cards',
    },
    complaintsBody: {
      name: 'Australian Financial Complaints Authority (AFCA)',
      officialUrl: 'TODO',
    },
  },
  in: {
    country: 'in',
    worldHubCode: 'in',
    policyRateSetter: {
      name: 'Reserve Bank of India (RBI)',
      officialUrl: 'TODO',
    },
    policyRateName: 'Repo rate',
    consumerCreditRegulator: {
      name: 'RBI (card issuance and conduct rules); GST by CBIC',
      officialUrl: 'TODO',
    },
    complaintsBody: {
      name: 'RBI Integrated Ombudsman',
      officialUrl: 'TODO',
    },
  },
  ae: {
    country: 'ae',
    worldHubCode: 'ae',
    policyRateSetter: {
      name: 'Central Bank of the UAE (CBUAE)',
      officialUrl: 'TODO',
    },
    policyRateName: 'Base rate',
    consumerCreditRegulator: {
      name: 'CBUAE; VAT by the Federal Tax Authority',
      officialUrl: 'TODO',
    },
    complaintsBody: {
      name: 'CBUAE complaints process',
      officialUrl: 'TODO',
    },
  },
};
