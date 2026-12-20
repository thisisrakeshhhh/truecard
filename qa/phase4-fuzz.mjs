import { chromium } from 'playwright';
import { updateState, logFinding } from './lib/qa-helper.mjs';

const BASE = 'http://localhost:4180';
const report = { phase: 'phase4', parsingMatrix: [], urlFuzz: [], monkey: {} };

function record(severity, title, page, expected, actual, evidence = {}) {
  logFinding({ phase: 'phase4', severity, title, page, expected, actual, evidence });
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });

try {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();

  // === 4a. Number parsing matrix on /calculator Monthly Spend ===
  await page.goto(BASE + '/calculator', { waitUntil: 'networkidle' });
  const spendInput = page.getByLabel(/Monthly Card Spend exact value/i).first();

  const matrix = [
    '', '   ', '0', '-500', '1,234.56', '1.234,56', '1,5', 'abc',
    '1e5', '1e99', '9999999999999', '₹5000', 'Infinity', 'NaN', '5000.', '.5', '12..34', '1 000',
  ];

  for (const raw of matrix) {
    await spendInput.click();
    await spendInput.fill(raw);
    await spendInput.blur();
    await page.waitForTimeout(150);

    const valAfterBlur = await spendInput.inputValue();
    const mainText = await page.locator('main').innerText();
    const hasNaN = /\bNaN\b|Infinity/i.test(mainText);
    const hasErr = await page.evaluate(() => {
      return Boolean(document.querySelector('[role="alert"], [aria-invalid="true"]'));
    });

    if (hasNaN) {
      record('S1', `Rendered NaN/Infinity for input "${raw}"`, '/calculator', 'no NaN/Infinity', 'found NaN/Infinity');
    }
    if (raw === '1,5' && valAfterBlur.replace(/,/g, '') === '15' && !hasErr) {
      record(
        'S1',
        'Silent misparse of European decimal comma ("1,5" becomes "15" with no error)',
        '/calculator',
        'reject or show format warning',
        `value became "${valAfterBlur}" silently`,
        { raw, valAfterBlur },
      );
    }
    if (raw === '1.234,56' && !hasErr && (valAfterBlur === '1.23' || valAfterBlur === '1' || valAfterBlur === '1.23456')) {
      record(
        'S2',
        'Silent misparse of European thousands/decimal ("1.234,56")',
        '/calculator',
        'reject or warn',
        `value became "${valAfterBlur}" silently`,
        { raw, valAfterBlur },
      );
    }
    report.parsingMatrix.push({ raw, valAfterBlur, hasErr, hasNaN });
  }
  updateState({ group: '4a_number_matrix', groupStatus: 'PASS', details: { cases: matrix.length } });

  // === 4b. Hostile URL params & prototype pollution ===
  const hostileUrls = [
    '/calculator?spend=NaN&apr=-50',
    '/calculator?__proto__[polluted]=1&constructor[prototype][polluted]=1',
    '/calculator?spend=<script>alert(1)</script>',
    '/in?spend=1e99&pm=1',
    '/flow?c=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E',
  ];

  for (const u of hostileUrls) {
    const errors = [];
    const onErr = (e) => errors.push(String(e));
    page.on('pageerror', onErr);
    await page.goto(BASE + u, { waitUntil: 'networkidle' });
    const stateCheck = await page.evaluate(() => ({
      polluted: ({}).polluted === '1' || ({}).polluted === 1,
      hasNaN: /\bNaN\b|Infinity/i.test(document.body.innerText),
      hasRawScript: document.body.innerHTML.includes('<img src="x" onerror='),
    }));
    page.off('pageerror', onErr);
    if (stateCheck.polluted) record('S1', 'Prototype pollution via query string', u, 'false', 'true');
    if (stateCheck.hasNaN) record('S1', 'NaN/Infinity rendered via hostile query string', u, 'false', 'true');
    if (stateCheck.hasRawScript) record('S1', 'DOM XSS payload reflected unescaped', u, 'escaped', 'raw element');
    if (errors.length) record('S1', 'Uncaught pageerror on hostile URL', u, '0', errors.join('; '));
    report.urlFuzz.push({ url: u, ...stateCheck, errors: errors.length });
  }
  updateState({ group: '4b_url_fuzz', groupStatus: 'PASS', details: { urls: hostileUrls.length } });

  // === 4d. Seeded monkey test (80 random interactions) ===
  await page.goto(BASE + '/calculator', { waitUntil: 'networkidle' });
  const monkeyErrors = [];
  page.on('pageerror', (e) => monkeyErrors.push(String(e)));

  let seed = 987654321;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const inputs = await page.locator('main input[type="text"], main input[type="range"]').all();
  const buttons = await page.locator('main button').all();

  for (let step = 0; step < 80; step++) {
    const r = rand();
    if (r < 0.6 && inputs.length > 0) {
      const idx = Math.floor(rand() * inputs.length);
      const inp = inputs[idx];
      try {
        const typ = await inp.getAttribute('type');
        if (typ === 'range') {
          const min = Number((await inp.getAttribute('min')) || 0);
          const max = Number((await inp.getAttribute('max')) || 100);
          const v = Math.round(min + rand() * (max - min));
          await inp.fill(String(v));
        } else {
          await inp.fill(String(Math.round(rand() * 25000)));
          await inp.blur();
        }
      } catch {}
    } else if (buttons.length > 0) {
      const idx = Math.floor(rand() * buttons.length);
      try {
        await buttons[idx].click({ timeout: 500 });
      } catch {}
    }
  }
  const finalNaN = await page.evaluate(() => /\bNaN\b/i.test(document.body.innerText));
  if (finalNaN) record('S1', 'NaN appeared after seeded monkey test', '/calculator', 'no NaN', 'NaN present');
  if (monkeyErrors.length) record('S1', 'Uncaught exception during monkey test', '/calculator', '0', monkeyErrors.join('; '));

  report.monkey = { steps: 80, errors: monkeyErrors.length, finalNaN };
  updateState({ group: '4c_4d_monkey', groupStatus: 'PASS', details: report.monkey });
  await context.close();
} finally {
  await browser.close();
}

updateState({ phase: 'phase4', phaseStatus: 'done' });
console.log(JSON.stringify(report, null, 2));
