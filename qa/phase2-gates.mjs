import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { validateOutDirectory } from '../scripts/check-no-todo.mjs';
import { validateLearnDirectory } from '../scripts/check-content.mjs';
import { validateWorldDirectory } from '../scripts/check-world.mjs';

const findings = [];
function logFinding(severity, title, expected, actual, page = 'scripts/*') {
  const f = {
    id: `P2-${findings.length + 1}`,
    phase: 'phase2',
    severity,
    title,
    page,
    expected,
    actual,
    timestamp: new Date().toISOString(),
  };
  findings.push(f);
  fs.appendFileSync('qa/findings.jsonl', `${JSON.stringify(f)}\n`);
}

const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-phase2-'));
const validEnv = {
  NODE_ENV: 'test',
  DEPLOY_TARGET: 'local',
  NEXT_PUBLIC_SITE_URL: 'https://truecard.thisisrakesh21.workers.dev',
  CONTACT_EMAIL: 'editor@truecard.org',
};

const results = { checkNoTodo: [], checkContent: [], checkWorld: [], creativeBypasses: [] };

try {
  // === 1. check-no-todo mutations ===
  const outMutDir = path.join(tmpRoot, 'out');
  fs.mkdirSync(outMutDir);
  const todoCases = [
    { name: 'TODO', html: '<html><body><p>TODO fix this</p></body></html>', shouldFail: true },
    { name: 'TBD', html: '<html><body><p>TBD rate</p></body></html>', shouldFail: true },
    { name: 'coming_soon', html: '<html><body><p>Coming soon</p></body></html>', shouldFail: true },
    { name: '{{', html: '<html><body><p>{{SITE_NAME}}</p></body></html>', shouldFail: true },
    { name: '>undefined<', html: '<html><body><span>undefined</span></body></html>', shouldFail: true },
    { name: '>null<', html: '<html><body><span>null</span></body></html>', shouldFail: true },
    { name: 'NaN', html: '<html><body><p>Cost: NaN</p></body></html>', shouldFail: true },
    { name: 'empty_mailto', html: '<html><body><a href="mailto:?subject=x">Mail</a></body></html>', shouldFail: true },
  ];
  for (const tc of todoCases) {
    fs.writeFileSync(path.join(outMutDir, 'index.html'), tc.html);
    const res = validateOutDirectory(outMutDir, validEnv);
    const failed = res.errors.length > 0;
    results.checkNoTodo.push({ case: tc.name, failed });
    if (tc.shouldFail && !failed) {
      logFinding(
        'S1',
        `Gate bypass in check-no-todo: "${tc.name}" was NOT caught`,
        'Build gate failure',
        'Gate passed (0 errors)',
        'scripts/check-no-todo.mjs',
      );
    }
  }

  // Placeholder env under DEPLOY_TARGET=production
  fs.writeFileSync(path.join(outMutDir, 'index.html'), '<html><body><p>Clean</p></body></html>');
  const prodPlaceholder = validateOutDirectory(outMutDir, {
    NODE_ENV: 'production',
    DEPLOY_TARGET: 'production',
    NEXT_PUBLIC_SITE_URL: 'https://example.com',
    CONTACT_EMAIL: 'hi@example.com',
  });
  results.checkNoTodo.push({ case: 'prod_placeholder_env', failed: prodPlaceholder.errors.length > 0 });
  assert(prodPlaceholder.errors.length > 0);

  // Creative bypasses on check-no-todo
  const creativeTodo = [
    { name: 'unicode_T0DO', html: '<html><body><p>T0DO</p></body></html>' },
    { name: 'html_entity_TODO', html: '<html><body><p>&#84;ODO</p></body></html>' },
    { name: 'attr_TODO', html: '<html><body><div data-note="TODO">Clean</div></body></html>' },
  ];
  for (const ct of creativeTodo) {
    fs.writeFileSync(path.join(outMutDir, 'index.html'), ct.html);
    const res = validateOutDirectory(outMutDir, validEnv);
    results.creativeBypasses.push({ gate: 'check-no-todo', case: ct.name, caught: res.errors.length > 0 });
  }

  // === 2. check-content mutations ===
  const learnDir = path.join(tmpRoot, 'learn');
  fs.mkdirSync(learnDir);
  const validMdx = `---
title: "Valid Guide Title Under Sixty Chars"
description: "Valid description under 155 characters explaining credit card interest math clearly."
slug: "valid-guide"
category: "Credit Card Traps"
country: "global"
status: "published"
updated: "2026-12-19"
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
<CalculatorCTA href="/calculator" />
[Payoff](/payoff) [Flow](/flow) [About](/about)
`;
  const validClaims = [{ claim: 'Fact', sourceUrl: 'https://www.rbi.org.in/Scripts/FAQView.aspx?Id=157', sourceSection: 'FAQ', verified: true, checkedOn: '2026-12-19' }];
  fs.writeFileSync(path.join(learnDir, 'valid-guide.mdx'), validMdx);
  fs.writeFileSync(path.join(learnDir, 'valid-guide.claims.json'), JSON.stringify(validClaims));
  assert.equal(validateLearnDirectory(learnDir).errors.length, 0);

  const contentMutations = [
    { name: 'unverified_claim', mutate: () => fs.writeFileSync(path.join(learnDir, 'valid-guide.claims.json'), JSON.stringify([{ ...validClaims[0], verified: false }])) },
    { name: 'empty_sourceUrl', mutate: () => fs.writeFileSync(path.join(learnDir, 'valid-guide.claims.json'), JSON.stringify([{ ...validClaims[0], sourceUrl: '' }])) },
    { name: 'verified_string_true', mutate: () => fs.writeFileSync(path.join(learnDir, 'valid-guide.claims.json'), JSON.stringify([{ ...validClaims[0], verified: 'true' }])) },
    { name: 'fewer_than_4_faqs', mutate: () => fs.writeFileSync(path.join(learnDir, 'valid-guide.mdx'), validMdx.replace(/  - question: "Q4\?"\r?\n    answer: "A4\."/, '')) },
    { name: 'no_calc_link', mutate: () => fs.writeFileSync(path.join(learnDir, 'valid-guide.mdx'), validMdx.replace('<CalculatorCTA href="/calculator" />', '').replace('[Payoff](/payoff) [Flow](/flow)', '[Contact](/contact) [Terms](/terms)')) },
    { name: 'title_gt_60', mutate: () => fs.writeFileSync(path.join(learnDir, 'valid-guide.mdx'), validMdx.replace('Valid Guide Title Under Sixty Chars', 'A'.repeat(61))) },
    { name: 'desc_gt_155', mutate: () => fs.writeFileSync(path.join(learnDir, 'valid-guide.mdx'), validMdx.replace(/Valid description[^"]+/, 'B'.repeat(156))) },
    { name: 'two_h1s', mutate: () => fs.writeFileSync(path.join(learnDir, 'valid-guide.mdx'), `${validMdx}\n# Extra H1\n# Second H1\n`) },
    { name: 'banned_word_TBD', mutate: () => fs.writeFileSync(path.join(learnDir, 'valid-guide.mdx'), `${validMdx}\nTBD\n`) },
  ];
  for (const cm of contentMutations) {
    fs.writeFileSync(path.join(learnDir, 'valid-guide.mdx'), validMdx);
    fs.writeFileSync(path.join(learnDir, 'valid-guide.claims.json'), JSON.stringify(validClaims));
    cm.mutate();
    const res = validateLearnDirectory(learnDir);
    const caught = res.errors.length > 0;
    results.checkContent.push({ case: cm.name, caught });
    if (!caught) {
      logFinding('S1', `Gate bypass in check-content: "${cm.name}" was NOT caught`, 'Error', '0 errors', 'scripts/check-content.mjs');
    }
  }

  // === 3. check-world mutations & creative bypasses ===
  const worldDir = path.join(tmpRoot, 'world');
  fs.mkdirSync(worldDir);
  const baseWorld = JSON.parse(fs.readFileSync('data/world/sg.json', 'utf8'));
  baseWorld.status = 'published';
  const baseWorldClaims = JSON.parse(fs.readFileSync('data/world/sg.claims.json', 'utf8')).map((c) => ({ ...c, verified: true, checkedOn: '2026-12-20' }));
  const writeSg = (d = baseWorld, cl = baseWorldClaims) => {
    fs.writeFileSync(path.join(worldDir, 'sg.json'), JSON.stringify(d, null, 2));
    fs.writeFileSync(path.join(worldDir, 'sg.claims.json'), JSON.stringify(cl, null, 2));
  };
  writeSg();
  assert.equal(validateWorldDirectory(worldDir).errors.length, 0);

  const worldMutations = [
    { name: 'unverified_claim', d: baseWorld, cl: [{ ...baseWorldClaims[0], verified: false }, ...baseWorldClaims.slice(1)] },
    { name: 'verified_string_true', d: baseWorld, cl: [{ ...baseWorldClaims[0], verified: 'true' }, ...baseWorldClaims.slice(1)] },
    { name: 'bare_homepage_source', d: baseWorld, cl: [{ ...baseWorldClaims[0], sourceUrl: 'https://www.mas.gov.sg/' }, ...baseWorldClaims.slice(1)] },
    { name: 'sourceUrl_hash', d: baseWorld, cl: [{ ...baseWorldClaims[0], sourceUrl: '#' }, ...baseWorldClaims.slice(1)] },
    { name: 'sourceUrl_http_empty_host', d: baseWorld, cl: [{ ...baseWorldClaims[0], sourceUrl: 'http://' }, ...baseWorldClaims.slice(1)] },
    { name: 'lt_3_official_links', d: { ...baseWorld, centralBank: { ...baseWorld.centralBank, officialUrl: '', policyRatePageUrl: '' }, consumerCreditRegulators: [], keyLaws: [], consumerGuides: [] }, cl: baseWorldClaims },
    { name: 'no_complaints_route', d: { ...baseWorld, complaintsBodies: [] }, cl: baseWorldClaims },
    { name: 'faq_without_claimId', d: { ...baseWorld, faqs: [{ question: 'Q?', answer: 'A.' }] }, cl: baseWorldClaims },
  ];
  for (const wm of worldMutations) {
    writeSg(wm.d, wm.cl);
    const res = validateWorldDirectory(worldDir);
    const caught = res.errors.length > 0;
    results.checkWorld.push({ case: wm.name, caught });
    if (!caught) {
      logFinding('S1', `Gate bypass in check-world: "${wm.name}" was NOT caught`, 'Error', '0 errors', 'scripts/check-world.mjs');
    }
  }
} finally {
  fs.rmSync(tmpRoot, { recursive: true, force: true });
}

console.log(JSON.stringify({ results, findingsCount: findings.length }, null, 2));
