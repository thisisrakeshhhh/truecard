import fs from 'node:fs';
import path from 'node:path';
import { QA_DIR, ROOT_DIR, updateState, logFinding } from './lib/qa-helper.mjs';

const OUT_DIR = path.join(QA_DIR, 'build-current', 'out');
const COUNTRIES = ['us', 'uk', 'ca', 'au', 'in', 'ae'];
const LEGALS = ['about', 'contact', 'privacy-policy', 'terms', 'disclaimer', 'editorial-policy', 'corrections'];

function stripHtml(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getMainText(html) {
  const m = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
  return stripHtml(m ? m[1] : html);
}

function jaccard3Grams(a, b) {
  const toGrams = (txt) => {
    const words = txt.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean);
    const set = new Set();
    for (let i = 0; i <= words.length - 3; i++) {
      set.add(`${words[i]} ${words[i + 1]} ${words[i + 2]}`);
    }
    return set;
  };
  const s1 = toGrams(a);
  const s2 = toGrams(b);
  if (s1.size === 0 || s2.size === 0) return 0;
  let inter = 0;
  for (const g of s1) if (s2.has(g)) inter++;
  return inter / (s1.size + s2.size - inter);
}

const report = { phase: 'phase7', countrySimilarities: [], legalSimilarities: [], dateChecks: [], numbersExtracted: 0 };

// 1. Country similarity
const countryTexts = {};
for (const c of COUNTRIES) {
  const html = fs.readFileSync(path.join(OUT_DIR, `${c}.html`), 'utf8');
  countryTexts[c] = getMainText(html);

  const lastUpdatedMatches = html.match(/Last updated:\s*[A-Za-z0-9,\s-]+/gi) || [];
  const hasLastReviewed = /Last reviewed:/i.test(html);
  report.dateChecks.push({ page: `/${c}`, lastUpdatedCount: lastUpdatedMatches.length, hasLastReviewed });
  if (hasLastReviewed) {
    logFinding({
      phase: 'phase7',
      severity: 'S2',
      title: 'Hidden Last reviewed text appeared in HTML',
      page: `/${c}`,
      expected: 'absent when null',
      actual: 'present',
    });
  }
}

for (let i = 0; i < COUNTRIES.length; i++) {
  for (let j = i + 1; j < COUNTRIES.length; j++) {
    const sim = jaccard3Grams(countryTexts[COUNTRIES[i]], countryTexts[COUNTRIES[j]]);
    report.countrySimilarities.push({ pair: `${COUNTRIES[i]}-${COUNTRIES[j]}`, jaccard3Gram: Number(sim.toFixed(3)) });
    if (sim > 0.75) {
      logFinding({
        phase: 'phase7',
        severity: 'S3',
        title: `High 3-gram similarity between /${COUNTRIES[i]} and /${COUNTRIES[j]}`,
        page: `/${COUNTRIES[i]} vs /${COUNTRIES[j]}`,
        expected: '<= 0.75',
        actual: String(sim.toFixed(3)),
      });
    }
  }
}

// 2. Legal similarity
const legalTexts = {};
for (const l of LEGALS) {
  const html = fs.readFileSync(path.join(OUT_DIR, `${l}.html`), 'utf8');
  legalTexts[l] = getMainText(html);
}
for (let i = 0; i < LEGALS.length; i++) {
  for (let j = i + 1; j < LEGALS.length; j++) {
    const sim = jaccard3Grams(legalTexts[LEGALS[i]], legalTexts[LEGALS[j]]);
    report.legalSimilarities.push({ pair: `${LEGALS[i]}-${LEGALS[j]}`, jaccard3Gram: Number(sim.toFixed(3)) });
  }
}

// 3. Forbidden phrases across all built HTML
const allHtmlFiles = fs.readdirSync(OUT_DIR).filter((f) => f.endsWith('.html'));
const forbiddenRegex = /\b(TBD|coming soon|\[insert|lorem ipsum|you should get|best credit card|guaranteed approval)\b/i;
for (const f of allHtmlFiles) {
  const txt = stripHtml(fs.readFileSync(path.join(OUT_DIR, f), 'utf8'));
  const m = txt.match(forbiddenRegex);
  if (m) {
    logFinding({
      phase: 'phase7',
      severity: 'S2',
      title: `Forbidden phrase "${m[0]}" in built HTML`,
      page: `/${f}`,
      expected: 'absent',
      actual: m[0],
    });
  }
}

// 4. Extract numbers-to-verify.csv from data/countries/*.ts & data/rates.ts
const csvRows = ['file,line,snippet,status'];
const dataFiles = [
  ...fs.readdirSync(path.join(ROOT_DIR, 'data', 'countries')).filter((f) => f.endsWith('.ts')).map((f) => `data/countries/${f}`),
  'data/rates.ts',
];
for (const rel of dataFiles) {
  const lines = fs.readFileSync(path.join(ROOT_DIR, rel), 'utf8').split(/\r?\n/);
  lines.forEach((line, idx) => {
    if (/(apr|fee|taxPct|forexMarkup|cashAdvance|lateFee|value:|bps:)/i.test(line) && /\d/.test(line)) {
      const clean = line.trim().replace(/"/g, '""');
      csvRows.push(`"${rel}",${idx + 1},"${clean}","NEEDS-HUMAN"`);
      report.numbersExtracted += 1;
    }
  });
}
fs.mkdirSync(path.join(QA_DIR, 'report'), { recursive: true });
fs.writeFileSync(path.join(QA_DIR, 'report', 'numbers-to-verify.csv'), csvRows.join('\n'));

updateState({ group: '7a_seo_content', phase: 'phase7', phaseStatus: 'done', groupStatus: 'PASS', details: { numbersExtracted: report.numbersExtracted } });
console.log(JSON.stringify(report, null, 2));
