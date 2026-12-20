import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require('D:/grow/creditcard/node_modules/playwright');

const ROUTES = [
  '/',
  '/calculator',
  '/payoff',
  '/flow',
  '/us',
  '/uk',
  '/ca',
  '/au',
  '/in',
  '/ae',
  '/about',
  '/contact',
  '/privacy-policy',
  '/terms',
  '/disclaimer',
  '/editorial-policy',
  '/corrections',
  '/brain/present-bias',
];

const WIDTHS = [320, 375, 768, 1280];
const THEMES = ['light', 'dark'];

async function captureSet(baseUrl, outDir) {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  let count = 0;

  for (const width of WIDTHS) {
    for (const theme of THEMES) {
      const ctx = await browser.newContext({ viewport: { width, height: 812 } });
      const page = await ctx.newPage();
      await page.addInitScript((t) => {
        localStorage.setItem('truecard-theme-v2', t);
        if (t === 'dark') document.documentElement.classList.add('dark');
        else document.documentElement.classList.remove('dark');
      }, theme);

      for (const route of ROUTES) {
        const slug = route === '/' ? 'home' : route.replace(/^\//, '').replace(/\//g, '_');
        await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(100);
        const dest = path.join(outDir, `${slug}-${width}-${theme}.png`);
        await page.screenshot({ path: dest, fullPage: false });
        count += 1;
      }
      await ctx.close();
    }
  }
  await browser.close();
  return count;
}

const c1 = await captureSet('http://127.0.0.1:4181', 'qa/screenshots/baseline');
const c2 = await captureSet('http://127.0.0.1:4180', 'qa/screenshots/current');
console.log(JSON.stringify({ baselineScreenshots: c1, currentScreenshots: c2 }));
