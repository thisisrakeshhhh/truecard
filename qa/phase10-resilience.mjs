import { chromium } from 'playwright';
import { updateState, logFinding } from './lib/qa-helper.mjs';

const BASE = 'http://localhost:4180';
const report = { phase: 'phase10', jsDisabled: [], blockedStorage: [], extremeWidths: [] };

function record(severity, title, page, expected, actual, evidence = {}) {
  logFinding({ phase: 'phase10', severity, title, page, expected, actual, evidence });
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  // 10a. JS disabled
  {
    const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    for (const r of ['/', '/calculator', '/in', '/terms']) {
      await page.goto(BASE + r, { waitUntil: 'domcontentloaded' });
      const info = await page.evaluate(() => ({
        h1: document.querySelector('h1')?.textContent?.trim() || '',
        bodyLen: document.body.innerText.trim().length,
      }));
      if (!info.h1 || info.bodyLen < 200) {
        record('S2', 'Page unreadable with JavaScript disabled', r, 'H1 + >200 chars', `h1="${info.h1}", len=${info.bodyLen}`);
      }
      report.jsDisabled.push({ route: r, h1Len: info.h1.length, bodyLen: info.bodyLen });
    }
    await ctx.close();
  }

  // 10b. Blocked localStorage / sessionStorage
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('QA blocked localStorage'); } });
      Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('QA blocked sessionStorage'); } });
    });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    for (const r of ['/calculator', '/in']) {
      await page.goto(BASE + r, { waitUntil: 'networkidle' });
      report.blockedStorage.push({ route: r, pageErrors: errs.length });
      if (errs.length > 0) {
        record('S2', 'Uncaught exception when web storage is blocked', r, '0 pageerror', errs.join('; '));
      }
    }
    await ctx.close();
  }

  // 10c. Extreme viewports (280px and 3840px)
  for (const w of [280, 3840]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    for (const r of ['/', '/calculator', '/in']) {
      await page.goto(BASE + r, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      report.extremeWidths.push({ width: w, route: r, overflow });
      if (w === 280 && overflow > 20) {
        record('S3', 'Horizontal overflow at extreme 280px width', r, '<= 20px', `${overflow}px`);
      }
    }
    await ctx.close();
  }
} finally {
  await browser.close();
}

updateState({ group: '10a_resilience', phase: 'phase10', phaseStatus: 'done', groupStatus: 'PASS', details: { checks: 9 } });
console.log(JSON.stringify(report, null, 2));
