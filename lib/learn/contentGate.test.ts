import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { validateLearnDirectory } from '@/scripts/check-content.mjs';

const tempDirs: string[] = [];

function makeTempLearnDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'truecard-gate-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const d = tempDirs.pop()!;
    fs.rmSync(d, { recursive: true, force: true });
  }
});

const VALID_MDX = `---
title: "Valid Short Credit Card Guide"
description: "A concise, verified guide explaining how credit card fees work."
slug: "valid-guide"
category: "Credit Card Traps"
country: "global"
status: "published"
updated: "2026-12-13"
relatedSlugs: []
calculator: "calculator"
readingMinutes: 5
faqs:
  - question: "Q1?"
    answer: "A1."
  - question: "Q2?"
    answer: "A2."
  - question: "Q3?"
    answer: "A3."
  - question: "Q4?"
    answer: "A4."
---

Short answer paragraph.

## First Section

See [True Cost Calculator](/calculator), [Payoff](/payoff), and [Money Flow](/flow).

<CalculatorCTA target="calculator" />
`;

describe('check-content.mjs gate', () => {
  it('passes a valid published article with verified claims', () => {
    const dir = makeTempLearnDir();
    fs.writeFileSync(path.join(dir, 'valid-guide.mdx'), VALID_MDX);
    fs.writeFileSync(
      path.join(dir, 'valid-guide.claims.json'),
      JSON.stringify([
        {
          claim: 'Sample verified claim',
          sourceUrl: 'https://www.consumerfinance.gov/',
          sourceSection: 'Overview',
          verified: true,
          checkedOn: '2026-12-13',
        },
      ]),
    );
    const res = validateLearnDirectory(dir);
    expect(res.checkedCount).toBe(1);
    expect(res.errors).toEqual([]);
  });

  it('catches unverified claims, <4 FAQs, missing calc link, <3 internal links, long title, extra H1, and banned strings', () => {
    const dir = makeTempLearnDir();
    const badMdx = `---
title: "This Title Is Intentionally Way Too Long To Pass The Sixty Character SEO Limit"
description: "Short description."
slug: "bad-guide"
category: "Credit Card Traps"
country: "global"
status: "published"
updated: "2026-12-13"
relatedSlugs: []
calculator: "none"
readingMinutes: 5
faqs:
  - question: "Only one?"
    answer: "Yes."
---

# Extra H1

TBD placeholder text with no links.
`;
    fs.writeFileSync(path.join(dir, 'bad-guide.mdx'), badMdx);
    fs.writeFileSync(
      path.join(dir, 'bad-guide.claims.json'),
      JSON.stringify([
        {
          claim: 'Unverified',
          sourceUrl: 'https://example.org',
          sourceSection: 'Sec 1',
          verified: false,
          checkedOn: null,
        },
      ]),
    );
    const res = validateLearnDirectory(dir);
    expect(res.checkedCount).toBe(1);
    expect(res.errors.length).toBeGreaterThanOrEqual(6);
  });

  it('fails a published article whose claim has an empty sourceUrl', () => {
    const dir = makeTempLearnDir();
    fs.writeFileSync(path.join(dir, 'valid-guide.mdx'), VALID_MDX);
    fs.writeFileSync(
      path.join(dir, 'valid-guide.claims.json'),
      JSON.stringify([
        {
          claim: 'Verified flag set but missing sourceUrl',
          sourceUrl: '',
          sourceSection: '',
          verified: true,
          checkedOn: '2026-12-13',
        },
      ]),
    );
    const res = validateLearnDirectory(dir);
    expect(res.checkedCount).toBe(1);
    expect(res.errors).toEqual([
      'valid-guide.mdx: 1 claim(s) have an empty sourceUrl',
    ]);
  });
});
