import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { isBareHomepageUrl, validateWorldDirectory } from '../../scripts/check-world.mjs';

const tempDirs: string[] = [];

function makeTempWorldDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'truecard-world-gate-'));
  tempDirs.push(dir);
  return dir;
}

function writeCountry(
  dir: string,
  code: string,
  overrides: Record<string, unknown> = {},
  claimsOverrides?: Array<Record<string, unknown>>,
) {
  const baseData = {
    code: code.toUpperCase(),
    name: 'Testland',
    region: 'Europe',
    tier: 1,
    status: 'published',
    updated: '2026-12-19',
    title: 'Testland Credit Card Regulators & Rules',
    description:
      'Central bank, consumer credit regulator, and official complaint routes for credit cards and loans in Testland.',
    overview: 'Neutral educational overview of Testland institutions.',
    currency: { code: 'TST', name: 'Test Dollar', symbol: 'T$' },
    centralBank: {
      name: 'Central Bank of Testland',
      abbreviation: 'CBT',
      officialUrl: 'https://www.cbt.gov.example/about/mandate',
      policyRateName: 'Policy rate',
      policyRatePageUrl: 'https://www.cbt.gov.example/monetary-policy/rates',
    },
    consumerCreditRegulators: [
      {
        name: 'Testland Financial Conduct Authority',
        role: 'Consumer credit and card conduct supervision',
        url: 'https://www.tfca.gov.example/consumers/credit-cards',
      },
    ],
    complaintsBodies: [
      {
        name: 'Testland Financial Ombudsman',
        url: 'https://www.tfo.gov.example/submit-complaint',
      },
    ],
    keyLaws: [
      {
        name: 'Consumer Credit Act',
        url: 'https://www.legislation.gov.example/cca-2020',
        summary: 'Requires pre-contract cost disclosure.',
      },
    ],
    consumerProtections: [
      {
        topic: 'Cost disclosure',
        summary: 'Lenders provide a summary sheet before signing.',
        claimId: 'c1',
      },
    ],
    pricingNote: null,
    relatedCalculatorPath: null,
    faqs: [],
    ...overrides,
  };

  const claims = claimsOverrides ?? [
    {
      id: 'c1',
      claim: 'Testland Financial Conduct Authority supervises credit cards.',
      sourceUrl: 'https://www.tfca.gov.example/consumers/credit-cards',
      sourceSection: 'Credit card supervision',
      language: 'en',
      verified: true,
      checkedOn: '2026-12-19',
    },
  ];

  fs.writeFileSync(
    path.join(dir, `${code.toLowerCase()}.json`),
    JSON.stringify(baseData, null, 2),
  );
  fs.writeFileSync(
    path.join(dir, `${code.toLowerCase()}.claims.json`),
    JSON.stringify(claims, null, 2),
  );
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('check-world gate', () => {
  it('detects bare homepage URLs correctly', () => {
    expect(isBareHomepageUrl('https://www.rbi.org.in')).toBe(true);
    expect(isBareHomepageUrl('https://www.rbi.org.in/')).toBe(true);
    expect(isBareHomepageUrl('https://www.ecb.europa.eu/en/')).toBe(true);
    expect(isBareHomepageUrl('https://www.rbi.org.in/index.html')).toBe(true);
    expect(
      isBareHomepageUrl('https://www.consumerfinance.gov/consumer-tools/credit-cards/'),
    ).toBe(false);
    expect(
      isBareHomepageUrl('https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12300'),
    ).toBe(false);
  });

  it('passes a valid published country and skips drafts when checkAll=false', () => {
    const dir = makeTempWorldDir();
    writeCountry(dir, 'ts');
    writeCountry(
      dir,
      'dr',
      { status: 'draft', title: 'Draft Country' },
      [
        {
          id: 'c1',
          claim: 'Unverified draft claim',
          sourceUrl: '',
          sourceSection: '',
          language: 'en',
          verified: false,
          checkedOn: null,
        },
      ],
    );

    const res = validateWorldDirectory(dir);
    expect(res.checkedCount).toBe(1);
    expect(res.errors).toEqual([]);
  });

  it('fails if any published claim has verified !== true', () => {
    const dir = makeTempWorldDir();
    writeCountry(dir, 'ts', {}, [
      {
        id: 'c1',
        claim: 'Unverified claim',
        sourceUrl: 'https://www.tfca.gov.example/consumers/credit-cards',
        sourceSection: 'Supervision',
        language: 'en',
        verified: false,
        checkedOn: null,
      },
    ]);

    const res = validateWorldDirectory(dir);
    expect(res.errors.some((e) => e.includes('verified !== true'))).toBe(true);
  });

  it('fails if any claim has an empty sourceUrl', () => {
    const dir = makeTempWorldDir();
    writeCountry(dir, 'ts', {}, [
      {
        id: 'c1',
        claim: 'Missing URL',
        sourceUrl: '',
        sourceSection: 'Supervision',
        language: 'en',
        verified: true,
        checkedOn: '2026-12-19',
      },
    ]);

    const res = validateWorldDirectory(dir);
    expect(res.errors.some((e) => e.includes('empty sourceUrl'))).toBe(true);
  });

  it('fails if any claim uses a bare homepage as sourceUrl', () => {
    const dir = makeTempWorldDir();
    writeCountry(dir, 'ts', {}, [
      {
        id: 'c1',
        claim: 'Homepage URL only',
        sourceUrl: 'https://www.tfca.gov.example/',
        sourceSection: 'Home',
        language: 'en',
        verified: true,
        checkedOn: '2026-12-19',
      },
    ]);

    const res = validateWorldDirectory(dir);
    expect(res.errors.some((e) => e.includes('bare homepage URL'))).toBe(true);
  });

  it('fails if a published country has fewer than 3 official links', () => {
    const dir = makeTempWorldDir();
    writeCountry(dir, 'ts', {
      centralBank: {
        name: 'CBT',
        abbreviation: 'CBT',
        officialUrl: 'https://www.cbt.gov.example/about',
        policyRateName: 'Rate',
        policyRatePageUrl: '',
      },
      consumerCreditRegulators: [],
      keyLaws: [],
      complaintsBodies: [
        {
          name: 'Ombudsman',
          url: 'https://www.tfo.gov.example/complain',
        },
      ],
    });

    const res = validateWorldDirectory(dir);
    expect(res.errors.some((e) => e.includes('official link(s)'))).toBe(true);
  });

  it('fails if complaintsBodies is missing or has no valid URL', () => {
    const dir = makeTempWorldDir();
    writeCountry(dir, 'ts', { complaintsBodies: [] });

    const res = validateWorldDirectory(dir);
    expect(res.errors.some((e) => e.includes('missing complaints route'))).toBe(
      true,
    );
  });

  it('fails on banned strings and flag emojis', () => {
    const dir = makeTempWorldDir();
    writeCountry(dir, 'ts', {
      overview: 'Overview TODO with flag 🇮🇳',
    });

    const res = validateWorldDirectory(dir);
    expect(res.errors.some((e) => e.includes('banned string'))).toBe(true);
  });

  it('fails on duplicate titles or duplicate codes', () => {
    const dir = makeTempWorldDir();
    writeCountry(dir, 'aa', {
      code: 'AA',
      title: 'Shared Regulators Title',
    });
    writeCountry(dir, 'bb', {
      code: 'AA',
      title: 'Shared Regulators Title',
    });

    const res = validateWorldDirectory(dir);
    expect(res.errors.some((e) => e.includes('duplicate title'))).toBe(true);
    expect(res.errors.some((e) => e.includes('duplicate code/slug'))).toBe(
      true,
    );
  });

  it('fails when title > 60 chars or description > 155 chars', () => {
    const dir = makeTempWorldDir();
    writeCountry(dir, 'ts', {
      title: 'A'.repeat(61),
      description: 'B'.repeat(156),
    });

    const res = validateWorldDirectory(dir);
    expect(res.errors.some((e) => e.includes('title length'))).toBe(true);
    expect(res.errors.some((e) => e.includes('description length'))).toBe(true);
  });

  it('fails if an FAQ answer is missing a claimId reference', () => {
    const dir = makeTempWorldDir();
    writeCountry(dir, 'ts', {
      faqs: [
        {
          question: 'Does the central bank set my card rate?',
          answer: 'No, issuers set their own card rates.',
        },
      ],
    });

    const res = validateWorldDirectory(dir);
    expect(res.errors.some((e) => e.includes('missing a claimId reference'))).toBe(
      true,
    );
  });

  it('fails if an FAQ references an unknown claimId', () => {
    const dir = makeTempWorldDir();
    writeCountry(dir, 'ts', {
      faqs: [
        {
          question: 'Does the central bank set my card rate?',
          answer: 'No, issuers set their own card rates.',
          claimId: 'does-not-exist',
        },
      ],
    });

    const res = validateWorldDirectory(dir);
    expect(res.errors.some((e) => e.includes('unknown claimId'))).toBe(true);
  });

  it('passes if every FAQ references a valid claimId or claimIds', () => {
    const dir = makeTempWorldDir();
    writeCountry(dir, 'ts', {
      faqs: [
        {
          question: 'Who supervises credit cards?',
          answer: 'The conduct authority supervises credit cards.',
          claimId: 'c1',
        },
        {
          question: 'Another question?',
          answer: 'Backed by claim c1.',
          claimIds: ['c1'],
        },
      ],
    });

    const res = validateWorldDirectory(dir);
    expect(res.errors).toEqual([]);
  });
});
