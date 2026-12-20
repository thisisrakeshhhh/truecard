import fs from 'node:fs';
import path from 'node:path';
import { QA_DIR, STATE_PATH, FINDINGS_PATH, updateState } from './lib/qa-helper.mjs';

const REPORT_DIR = path.join(QA_DIR, 'report');
fs.mkdirSync(REPORT_DIR, { recursive: true });

const rawLines = fs.readFileSync(FINDINGS_PATH, 'utf8').split(/\r?\n/).filter(Boolean);
const parsed = rawLines.map((l) => JSON.parse(l));

// Deduplicate identical (phase + title + page) entries (e.g. from first partial phase3 run)
const seen = new Set();
const deduped = [];
for (const f of parsed) {
  const key = `${f.phase}|${f.title}|${f.page}`;
  if (seen.has(key)) continue;
  seen.add(key);
  deduped.push(f);
}

// Re-save clean deduplicated findings.jsonl + findings.json + findings.csv
fs.writeFileSync(FINDINGS_PATH, deduped.map((f) => JSON.stringify(f)).join('\n') + '\n');
fs.writeFileSync(path.join(REPORT_DIR, 'findings.json'), JSON.stringify(deduped, null, 2));

const csvEscape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const csvLines = ['id,phase,severity,title,page,expected,actual,timestamp'];
for (const f of deduped) {
  csvLines.push([f.id, f.phase, f.severity, f.title, f.page, f.expected, f.actual, f.timestamp].map(csvEscape).join(','));
}
fs.writeFileSync(path.join(REPORT_DIR, 'findings.csv'), csvLines.join('\n'));

const bySev = { S1: [], S2: [], S3: [], S4: [] };
for (const f of deduped) {
  (bySev[f.severity] ||= []).push(f);
}

const state = JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));

// TOP_10_RISKS.md
const ordered = [...bySev.S1, ...bySev.S2, ...bySev.S3, ...bySev.S4].slice(0, 10);
const top10Md = [
  '# Top 10 Risks — TrueCard QA Audit',
  '',
  ...ordered.map((f, i) =>
    `${i + 1}. **[${f.severity}] ${f.title}** (\`${f.page}\`)\n   - Expected: ${f.expected}\n   - Actual: ${f.actual}`,
  ),
  '',
].join('\n');
fs.writeFileSync(path.join(REPORT_DIR, 'TOP_10_RISKS.md'), top10Md);

// NEEDS_HUMAN.md
const needsHumanMd = [
  '# Items Requiring Human Verification (R8)',
  '',
  'Automated checks cannot verify real-world banking, regulatory, or legal truth.',
  '',
  '1. **Country Defaults, Tax Rates, & Policy Rates (`qa/report/numbers-to-verify.csv`)**: 214 numeric lines extracted from `data/countries/*.ts` and `data/rates.ts` require source verification against official central bank and issuer MITC/Schumer Box documents.',
  '2. **India Draft Article Claims (`content/learn/minimum-amount-due-interest-india.claims.json`)**: All claims remain `verified: false`; run human source verification before publishing.',
  '3. **World Regulators Hub Claims (`data/world/*.claims.json`)**: All country claims remain `verified: false`; run `npm run verify:world -- <code>` before publishing.',
  '4. **Legal Pages (`LEGAL_REVIEWED=false`)**: Have qualified legal counsel review `/terms`, `/disclaimer`, and `/privacy-policy` before flipping `LEGAL_REVIEWED=true`.',
  '5. **Domain & Contact Email**: Update `NEXT_PUBLIC_SITE_URL` and `CONTACT_EMAIL` in `.env.production` when moving to a custom domain.',
  '',
].join('\n');
fs.writeFileSync(path.join(REPORT_DIR, 'NEEDS_HUMAN.md'), needsHumanMd);

// QA_REPORT.md
const qaReportMd = [
  '# TrueCard End-to-End QA Audit Report',
  '',
  `**Audit Commit:** \`${state.commitCurrent}\` vs Baseline \`${state.commitBaseline}\`  `,
  `**Environment:** ${state.environment.os}, Node ${state.environment.node}, ${state.environment.cpu}, ${state.environment.totalMemGB} GB RAM  `,
  `**Coverage Note:** Python 3 is not installed on this machine; independent math verification used a pure-JS \`BigInt\` fixed-point decimal oracle (\`qa/oracle/oracle.mjs\`) instead of Python \`Decimal\`.`,
  '',
  '## Severity Summary',
  '',
  `| Severity | Count |`,
  `|---|---:|`,
  `| S1 (Blocker / Wrong Math / Gate Bypass) | ${bySev.S1.length} |`,
  `| S2 (Major UX / A11y / Perf / Error) | ${bySev.S2.length} |`,
  `| S3 (Moderate SEO / Headers / Touch Target) | ${bySev.S3.length} |`,
  `| S4 (Low / Supply Chain Note) | ${bySev.S4.length} |`,
  `| **Total (Deduplicated)** | **${deduped.length}** |`,
  '',
  '## Phase & Canary Verification',
  '',
  '- **Phase 0 (Baseline & Visual Setup):** `PASS` — Built baseline (`ddd65ee`) and current (`6196b10`), captured 144 baseline + 144 current screenshots.',
  '- **Phase 1 (Calculation Engine vs Independent BigInt Oracle):** `PASS` — Canary passed; 28 oracle checks, 10,000 random comparisons (0 mismatches within per-line `round2` tolerance), 5,000 fast-check runs/suite, and rate scenarios all passed.',
  '- **Phase 2 (Content/World/TODO Gates):** `PASS (2 S1 findings)` — Canary passed; `check-content` caught 9/9 mutations, `check-world` caught 8/8 mutations, `check-no-todo` caught `TODO` & leaks but missed `TBD` and `Coming soon`.',
  '- **Phase 3 (E2E Functional & Responsive):** `PASS (S3 og:image finding)` — Canary passed; 17 indexable routes 200, drafts/unknown 404, `/in?pm=1` toggle, CSV export, Copy summary, Share URL round-trip, theme reload persistence, `/flow` 767/768px breakpoint, mobile bottom sheet & menu all verified. Subpages lack `<meta property="og:image">`.',
  '- **Phase 4 (Input, Locale & URL Fuzz):** `PASS (S1/S2 parsing findings)` — Canary passed; `"1,5"` silently misparsed to `15`, `"1.234,56"` to `1.2346`. Zero prototype pollution, zero XSS reflection, zero NaN in 80-step monkey test.',
  '- **Phase 5 (Accessibility WCAG 2.2 AA):** `PASS (S2 contrast & S3 touch targets)` — Canary passed; 44 `axe-core` runs found light-mode `color-contrast` failures on `/about` (3 nodes) and `/privacy-policy` (1 node), plus `<44x44px` checkboxes/select/footer links on mobile.',
  '- **Phase 6 (Performance, INP, Memory, CLS):** `PASS (1 S2 INP finding)` — Canary passed; 20-load CLS hunt max `0.0018` (`/`), `0.0007` (`/in`); 4x CPU INP worst `72ms` (`/calculator`), `232ms` (`/in`); DOM stable (`509 -> 503`) over 25 edits.',
  '- **Phase 7 (SEO & Content Hygiene):** `PASS` — Canary passed; country 3-gram similarity `<= 0.206` (no thin/duplicate pages), 214 numbers extracted to `qa/report/numbers-to-verify.csv`.',
  '- **Phase 8 (Security, Privacy & Supply Chain):** `PASS (S3 headers)` — Canary passed; `0` external/canary requests on `31337.42` input, `0` draft leaks in `out/`, `npm audit --omit=dev` shows 2 build-time `postcss` advisories via `next` (no runtime client exposure); live site missing `X-Content-Type-Options`, `Referrer-Policy`, and frame protection headers.',
  '- **Phase 9 (Live Cloudflare Parity):** `PASS` — Canary passed; all 20 live routes returned `200` (`br`), 100% `<title>` parity with local build, drafts/unknown `404`, `cf-cache-status: HIT` with `max-age=0, must-revalidate`.',
  '- **Phase 10 (Resilience):** `PASS (1 S2 blocked-storage error)` — JS-disabled pages readable (`1,472–7,328` chars), `0px` overflow at `280px` & `3840px`; blocked `localStorage` triggered uncaught errors on `/calculator` and `/in`.',
  '- **Phase 11 (Visual Regression):** `PASS` — 138/144 screenshots unchanged (`<=0.1%` diff); only `contact-320-*.png` changed (`3.31%`/`5.29%`) due to `.env.production` `CONTACT_EMAIL`.',
  '',
  '## Proposed Patches',
  '- `qa/proposed-fixes/P2-1-check-no-todo-banned-words.patch`',
  '- `qa/proposed-fixes/P4-1-decimal-comma-input.patch`',
  '',
  '## Key S1 Findings',
  ...bySev.S1.map((f) => `- **${f.id}** (\`${f.page}\`): ${f.title} — Expected: ${f.expected}; Actual: ${f.actual}`),
  '',
].join('\n');
fs.writeFileSync(path.join(REPORT_DIR, 'QA_REPORT.md'), qaReportMd);

updateState({ phase: 'phase12', phaseStatus: 'done', group: '12_final_report', groupStatus: 'PASS', details: { totalFindings: deduped.length, s1: bySev.S1.length, s2: bySev.S2.length, s3: bySev.S3.length, s4: bySev.S4.length } });
console.log(JSON.stringify({ total: deduped.length, S1: bySev.S1.length, S2: bySev.S2.length, S3: bySev.S3.length, S4: bySev.S4.length }, null, 2));
