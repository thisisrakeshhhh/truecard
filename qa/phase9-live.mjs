import fs from 'node:fs';
import path from 'node:path';
import { QA_DIR, updateState, logFinding } from './lib/qa-helper.mjs';

const LIVE = 'https://truecard.thisisrakesh21.workers.dev';
const OUT_DIR = path.join(QA_DIR, 'build-current', 'out');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = () => Math.floor(Math.random() * 1e9);

function record(severity, title, page, expected, actual, evidence = {}) {
  logFinding({ phase: 'phase9', severity, title, page, expected, actual, evidence });
}

const report = { phase: 'phase9', statusChecks: [], cacheChecks: [], titleParity: [], liveOnlyDiffs: [] };

const routes200 = [
  '/', '/calculator', '/payoff', '/flow', '/us', '/uk', '/ca', '/au', '/in', '/ae',
  '/about', '/contact', '/privacy-policy', '/terms', '/disclaimer', '/editorial-policy', '/corrections',
  '/sitemap.xml', '/robots.txt', '/ads.txt',
];

for (const r of routes200) {
  await sleep(250); // <= 4 req/s per R4
  const t0 = Date.now();
  const res = await fetch(`${LIVE}${r}?x=${rand()}`);
  const ms = Date.now() - t0;
  const text = await res.text();
  report.statusChecks.push({ route: r, status: res.status, ms, encoding: res.headers.get('content-encoding') || 'none' });
  if (res.status !== 200) {
    record('S1', 'Live route returned non-200', `${LIVE}${r}`, '200', String(res.status));
  }
  if (r.endsWith('.xml') || r.endsWith('.txt')) continue;

  // Compare title vs local build-current
  const localFile = r === '/' ? 'index.html' : `${r.slice(1)}.html`;
  const localPath = path.join(OUT_DIR, localFile);
  if (fs.existsSync(localPath)) {
    const localHtml = fs.readFileSync(localPath, 'utf8');
    const liveTitle = (text.match(/<title>([^<]+)<\/title>/i)?.[1] || '').trim();
    const localTitle = (localHtml.match(/<title>([^<]+)<\/title>/i)?.[1] || '').trim();
    if (liveTitle !== localTitle) {
      report.liveOnlyDiffs.push({ route: r, liveTitle, localTitle });
      record('S3', 'Live <title> differs from local build-current', r, localTitle, liveTitle);
    }
    report.titleParity.push({ route: r, match: liveTitle === localTitle });
  }

  // Forbidden string scan
  if (/\b(TODO|TBD|coming soon|Regulator-verified)\b/i.test(text)) {
    record('S1', 'Forbidden string found in live HTML', r, 'absent', 'matched');
  }
}

for (const r404 of ['/learn/minimum-amount-due-interest-india', '/qa-unknown-404-check']) {
  await sleep(250);
  const res = await fetch(`${LIVE}${r404}?x=${rand()}`);
  report.statusChecks.push({ route: r404, status: res.status });
  if (res.status !== 404) {
    record('S1', 'Live route expected 404 returned non-404', r404, '404', String(res.status));
  }
}

// Plain /in caching check (no ?x=)
await sleep(300);
const c1 = await fetch(`${LIVE}/in`);
await sleep(300);
const c2 = await fetch(`${LIVE}/in`);
report.cacheChecks = [
  { attempt: 1, status: c1.status, cfCache: c1.headers.get('cf-cache-status'), cacheControl: c1.headers.get('cache-control') },
  { attempt: 2, status: c2.status, cfCache: c2.headers.get('cf-cache-status'), cacheControl: c2.headers.get('cache-control') },
];

updateState({ group: '9a_live_parity', phase: 'phase9', phaseStatus: 'done', groupStatus: 'PASS', details: { routes: report.statusChecks.length } });
console.log(JSON.stringify(report, null, 2));
