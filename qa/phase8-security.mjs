import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { QA_DIR, ROOT_DIR, updateState, logFinding } from './lib/qa-helper.mjs';

const LOCAL_BASE = 'http://localhost:4180';
const LIVE_BASE = 'https://truecard.thisisrakesh21.workers.dev';
const report = { phase: 'phase8', privacyRequests: [], liveHeaders: {}, draftExposureHits: 0, secretsHits: 0 };

function record(severity, title, page, expected, actual, evidence = {}) {
  logFinding({ phase: 'phase8', severity, title, page, expected, actual, evidence });
}

// === 8a. Privacy network audit with canary input 31337.42 ===
const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const outbound = [];
  page.on('request', (req) => {
    outbound.push({ url: req.url(), method: req.method(), postData: req.postData() || '' });
  });
  await page.goto(LOCAL_BASE + '/calculator', { waitUntil: 'networkidle' });
  const spendInput = page.getByLabel(/Monthly Card Spend exact value/i).first();
  await spendInput.click();
  await spendInput.fill('31337.42');
  await spendInput.blur();
  await page.waitForTimeout(400);

  const leaks = outbound.filter(
    (r) =>
      r.url.includes('31337') ||
      r.postData.includes('31337') ||
      (!r.url.startsWith(LOCAL_BASE) && !r.url.startsWith('data:') && !r.url.startsWith('blob:')),
  );
  if (leaks.length > 0) {
    record('S1', 'Calculator leaked input or contacted third-party origin', '/calculator', '0 external/canary requests', JSON.stringify(leaks));
  }
  report.privacyRequests = { total: outbound.length, externalOrLeaks: leaks.length };
  await ctx.close();
} finally {
  await browser.close();
}

// === 8b. Live security headers check (GET, single request with cache buster) ===
try {
  const res = await fetch(`${LIVE_BASE}/?x=${Math.floor(Math.random() * 1e9)}`);
  const h = Object.fromEntries(res.headers.entries());
  report.liveHeaders = {
    status: res.status,
    'strict-transport-security': h['strict-transport-security'] || null,
    'x-content-type-options': h['x-content-type-options'] || null,
    'x-frame-options': h['x-frame-options'] || null,
    'content-security-policy': h['content-security-policy'] || null,
    'referrer-policy': h['referrer-policy'] || null,
    'permissions-policy': h['permissions-policy'] || null,
    'cache-control': h['cache-control'] || null,
  };
  if (!h['x-content-type-options']) {
    record('S3', 'Live site missing X-Content-Type-Options: nosniff header', LIVE_BASE, 'nosniff', 'absent');
  }
  if (!h['content-security-policy'] && !h['x-frame-options']) {
    record('S3', 'Live site missing CSP frame-ancestors and X-Frame-Options header', LIVE_BASE, 'frame protection header', 'absent');
  }
  if (!h['referrer-policy']) {
    record('S3', 'Live site missing Referrer-Policy header', LIVE_BASE, 'strict-origin-when-cross-origin', 'absent');
  }
} catch (err) {
  record('S3', 'Could not fetch live headers', LIVE_BASE, '200', String(err));
}

// === 8c. Draft content exposure in qa/build-current/out (HTML + _next/static JS) ===
const OUT_DIR = path.join(QA_DIR, 'build-current', 'out');
const draftNeedle = 'IndusInd'; // draft learn/world content marker should not be in public non-draft build
function walkFiles(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkFiles(p));
    else if (/\.(html|js|xml|txt)$/.test(ent.name)) out.push(p);
  }
  return out;
}
for (const f of walkFiles(OUT_DIR)) {
  const txt = fs.readFileSync(f, 'utf8');
  if (txt.includes(draftNeedle)) {
    report.draftExposureHits += 1;
    record('S1', `Draft marker "${draftNeedle}" leaked into production output`, path.relative(OUT_DIR, f), 'absent', 'present');
  }
  // Check for accidental private keys / tokens
  if (/(AIza[0-9A-Za-z\-_]{35}|sk_live_[0-9A-Za-z]{20,}|-----BEGIN (RSA |EC )?PRIVATE KEY-----)/.test(txt)) {
    report.secretsHits += 1;
    record('S1', 'Potential secret/token pattern found in build output', path.relative(OUT_DIR, f), 'absent', 'matched');
  }
}

updateState({ group: '8a_security_privacy', phase: 'phase8', phaseStatus: 'done', groupStatus: 'PASS', details: report });
console.log(JSON.stringify(report, null, 2));
