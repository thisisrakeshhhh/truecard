import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium, devices } from '@playwright/test';

const BASE = process.env.BASE_URL || 'http://localhost:4173';
const SCREENSHOT_DIR = path.resolve('tests/screenshots');
fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

const DEVICE_PROFILES = [
  { name: 'Pixel 5', contextOptions: { ...devices['Pixel 5'], isMobile: true } },
  { name: 'iPhone 12', contextOptions: { ...devices['iPhone 12'], hasTouch: true } },
  {
    name: '320px',
    contextOptions: {
      viewport: { width: 320, height: 568 },
      hasTouch: true,
      isMobile: true,
    },
  },
];

async function runDeviceChecks(browser) {
  const results = [];

  for (const profile of DEVICE_PROFILES) {
    const context = await browser.newContext(profile.contextOptions);
    const page = await context.newPage();

    for (const route of ['/', '/calculator', '/in', '/flow']) {
      await page.goto(`${BASE}${route}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(300);

      // 1. No horizontal scroll
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      assert.ok(
        overflow.scrollWidth <= overflow.innerWidth + 1,
        `${profile.name} ${route}: horizontal overflow ${overflow.scrollWidth} > ${overflow.innerWidth}`,
      );

      // 2. Tap targets >= 44px on header & calculator controls
      const smallTargets = await page.evaluate(() => {
        const els = [...document.querySelectorAll('header button, main button, main [role="tab"]')];
        return els
          .filter((el) => {
            const r = el.getBoundingClientRect();
            const style = window.getComputedStyle(el);
            return r.width > 0 && r.height > 0 && style.visibility !== 'hidden' && r.height < 43.5;
          })
          .map((el) => ({
            text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40),
            h: Math.round(el.getBoundingClientRect().height),
          }));
      });
      assert.equal(
        smallTargets.length,
        0,
        `${profile.name} ${route}: tap targets < 44px: ${JSON.stringify(smallTargets)}`,
      );

      // 3. Inputs have inputMode="decimal", type="text", fontSize >= 16px (excluding range/checkbox)
      const badInputs = await page.evaluate(() => {
        const inputs = [...document.querySelectorAll('main input')].filter(
          (i) => i.type !== 'range' && i.type !== 'checkbox',
        );
        return inputs
          .filter((i) => {
            const fsPx = parseFloat(window.getComputedStyle(i).fontSize);
            const isIso = (i.getAttribute('aria-label') || '').includes('ISO');
            if (isIso) return fsPx < 16;
            return i.type !== 'text' || i.inputMode !== 'decimal' || fsPx < 16;
          })
          .map((i) => ({
            label: i.getAttribute('aria-label') || i.id,
            type: i.type,
            inputMode: i.inputMode,
            fontSize: window.getComputedStyle(i).fontSize,
          }));
      });
      assert.equal(
        badInputs.length,
        0,
        `${profile.name} ${route}: invalid mobile inputs: ${JSON.stringify(badInputs)}`,
      );
    }

    // 4. Bottom bar visible on /calculator and hides when input focused; Details sheet opens; Share works
    await page.goto(`${BASE}/calculator`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(300);
    const bar = page.locator('[data-testid="mobile-results-bar"]');
    await bar.waitFor({ state: 'visible' });

    // Focus first numeric input -> bar must hide so it never covers focused input
    const firstInput = page.locator('main input[inputmode="decimal"]').first();
    await firstInput.focus();
    await page.waitForTimeout(150);
    const barVisibleWhileFocused = await bar.isVisible();
    assert.equal(
      barVisibleWhileFocused,
      false,
      `${profile.name}: mobile-results-bar should hide while input is focused`,
    );

    // Blur input -> bar reappears -> click Details -> dialog opens
    await firstInput.blur();
    await page.waitForTimeout(200);
    await bar.waitFor({ state: 'visible' });
    await bar.getByRole('button', { name: 'Details' }).click();
    await page.getByRole('dialog', { name: 'Full cost breakdown' }).waitFor({ state: 'visible' });

    // Share button works inside sheet (stub navigator.share & clipboard)
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: async () => {},
      });
    });
    await page
      .getByRole('dialog', { name: 'Full cost breakdown' })
      .getByRole('button', { name: /Copy Share Link|Link Copied/i })
      .click();
    await page.getByRole('dialog', { name: 'Full cost breakdown' }).getByRole('button', { name: 'Close breakdown' }).click();

    results.push({ profile: profile.name, status: 'PASS' });
    await context.close();
  }

  return results;
}

async function captureScreenshots(browser) {
  const widths = [320, 375, 412];
  const routes = [
    { name: 'home', path: '/' },
    { name: 'calculator', path: '/calculator' },
    { name: 'in', path: '/in' },
    { name: 'flow', path: '/flow' },
  ];
  const themes = ['light', 'dark'];
  let count = 0;

  for (const theme of themes) {
    for (const width of widths) {
      const context = await browser.newContext({
        viewport: { width, height: 800 },
        hasTouch: true,
        isMobile: true,
      });
      const page = await context.newPage();
      await page.addInitScript((t) => {
        localStorage.setItem('truecard-theme-v2', t);
      }, theme);

      for (const r of routes) {
        await page.goto(`${BASE}${r.path}`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(300);
        const file = path.join(SCREENSHOT_DIR, `${r.name}-${width}-${theme}.png`);
        await page.screenshot({ path: file, fullPage: true });
        count += 1;
      }
      await context.close();
    }
  }
  return count;
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const deviceResults = await runDeviceChecks(browser);
    const screenshotCount = await captureScreenshots(browser);
    console.log(JSON.stringify({ deviceResults, screenshotCount }, null, 2));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
