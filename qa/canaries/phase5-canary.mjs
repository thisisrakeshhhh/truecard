import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core/axe.min.js');
const axeSource = fs.readFileSync(axePath, 'utf8');

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  const page = await browser.newPage();
  await page.setContent(`
    <!doctype html><html lang="en"><body>
      <main>
        <button style="background:#eee;color:#fff;border:0">Low contrast</button>
        <img src="x.png" />
      </main>
    </body></html>
  `);
  await page.addScriptTag({ content: axeSource });
  const res = await page.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] }));
  const ids = res.violations.map((v) => v.id);
  assert(ids.includes('color-contrast') || ids.includes('image-alt'), `Expected axe violations, got ${ids}`);
  console.log(`CANARY PASS: Phase 5 axe-core caught ${ids.join(', ')} on deliberately broken HTML.`);
} finally {
  await browser.close();
}
