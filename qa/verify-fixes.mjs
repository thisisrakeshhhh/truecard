import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const BASE = 'http://localhost:4180';
const browser = await chromium.launch({ channel: 'chrome', headless: true });

try {
  // 1. Playwright test typing parseAmount matrix rows into numeric fields across /calculator, /payoff, /flow
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();

    const rows = [
      { raw: '1,5', expectNote: /Reading 1,5 as 1\.5/, expectErr: false },
      { raw: '1.234,56', expectNote: /Reading 1\.234,56 as 1234\.56/, expectErr: false },
      { raw: '１，５', expectNote: /Reading 1,5 as 1\.5/, expectErr: false },
      { raw: '-500', expectErr: true },
      { raw: '1e5', expectErr: true },
      { raw: 'Infinity', expectErr: true },
      { raw: 'NaN', expectErr: true },
      { raw: 'abc', expectErr: true },
      { raw: '12..34', expectErr: true },
      { raw: '1,234.56', expectErr: false, expectNote: null },
      { raw: '₹5000', expectErr: false, expectNote: null },
    ];

    for (const target of [
      { url: '/calculator', label: /Monthly Card Spend exact value/i },
      { url: '/payoff', label: /Current Balance/i },
      { url: '/flow', label: /Monthly Spend/i },
    ]) {
      await page.goto(BASE + target.url, { waitUntil: 'networkidle' });
      const inp = page.getByLabel(target.label).first();
      for (const r of rows) {
        await inp.click();
        await inp.fill(r.raw);
        const invalid = await inp.getAttribute('aria-invalid');
        if (r.expectErr) {
          assert.equal(invalid, 'true', `${target.url} should flag aria-invalid for "${r.raw}"`);
        } else {
          assert.equal(invalid, 'false', `${target.url} should accept "${r.raw}"`);
          if (r.expectNote) {
            const body = await page.locator('main').innerText();
            assert(r.expectNote.test(body), `${target.url} missing note for "${r.raw}"`);
          }
        }
      }
    }
    await ctx.close();
  }

  // 2. Blocked storage across /calculator, /in, /flow, /payoff + theme toggle
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await ctx.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
      Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('blocked'); } });
    });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(String(e)));

    for (const r of ['/calculator', '/in', '/flow', '/payoff']) {
      await page.goto(BASE + r, { waitUntil: 'networkidle' });
      const themeBtn = page.getByRole('button', { name: /switch to (light|dark) mode/i }).first();
      if (await themeBtn.count()) {
        await themeBtn.click();
        await page.waitForTimeout(50);
      }
    }
    assert.equal(errs.length, 0, `Expected 0 pageerrors with blocked storage, got: ${errs.join('; ')}`);
    await ctx.close();
  }

  console.log('PASS: parseAmount Playwright matrix + blocked-storage theme toggle passed across all routes.');
} finally {
  await browser.close();
}
