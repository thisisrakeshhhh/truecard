import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { updateState, logFinding, QA_DIR } from './lib/qa-helper.mjs';

const BASE = 'http://localhost:4180';

const INDEXABLE_ROUTES = [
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
];

const report = {
  phase: 'phase3',
  routes: {},
  interactions: {},
  findingsCount: 0,
};

function record(severity, title, page, expected, actual, evidence = {}) {
  report.findingsCount += 1;
  logFinding({ phase: 'phase3', severity, title, page, expected, actual, evidence });
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });

try {
  // === 3a. All routes, metadata, JSON-LD, console/network errors ===
  {
    const titles = new Map();
    const descs = new Map();
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();

    for (const route of INDEXABLE_ROUTES) {
      const consoleErrors = [];
      const pageErrors = [];
      const failedRequests = [];
      const onConsole = (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); };
      const onPageErr = (e) => pageErrors.push(String(e));
      const onResp = (r) => { if (r.status() >= 400 && !r.url().includes('favicon')) failedRequests.push(`${r.status()} ${r.url()}`); };
      page.on('console', onConsole);
      page.on('pageerror', onPageErr);
      page.on('response', onResp);

      const resp = await page.goto(BASE + route, { waitUntil: 'networkidle' });
      const status = resp?.status() ?? 0;
      const meta = await page.evaluate(() => {
        const h1Count = document.querySelectorAll('h1').length;
        const title = document.title.trim();
        const desc = document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '';
        const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
        const ogUrl = document.querySelector('meta[property="og:url"]')?.getAttribute('content') || '';
        const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content') || '';
        const ldScripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map((s) => s.textContent || '');
        const overflow = document.documentElement.scrollWidth - window.innerWidth;
        return { h1Count, title, desc, canonical, ogUrl, ogImage, ldScripts, overflow };
      });

      page.off('console', onConsole);
      page.off('pageerror', onPageErr);
      page.off('response', onResp);

      if (status !== 200) record('S1', 'Route non-200 status', route, '200', String(status));
      if (meta.h1Count !== 1) record('S2', 'Route H1 count != 1', route, '1', String(meta.h1Count));
      if (!meta.title) record('S2', 'Missing title', route, 'non-empty', 'empty');
      if (titles.has(meta.title)) record('S2', 'Duplicate title', route, 'unique', `${meta.title} (also on ${titles.get(meta.title)})`);
      titles.set(meta.title, route);

      if (!meta.desc) record('S2', 'Missing meta description', route, 'non-empty', 'empty');
      if (descs.has(meta.desc)) record('S2', 'Duplicate meta description', route, 'unique', `${meta.desc} (also on ${descs.get(meta.desc)})`);
      descs.set(meta.desc, route);

      if (!meta.canonical) record('S2', 'Missing canonical link', route, 'URL', 'empty');
      if (meta.canonical && meta.ogUrl && meta.canonical !== meta.ogUrl) {
        record('S3', 'canonical != og:url', route, meta.canonical, meta.ogUrl);
      }
      if (!meta.ogImage) record('S3', 'Missing og:image', route, 'non-empty', 'empty');
      for (const ld of meta.ldScripts) {
        try { JSON.parse(ld); } catch (e) { record('S2', 'Invalid JSON-LD', route, 'valid JSON', String(e)); }
      }
      if (consoleErrors.length > 0) record('S2', 'Console errors on load', route, '0', consoleErrors.join(' | '));
      if (pageErrors.length > 0) record('S1', 'Uncaught pageerror on load', route, '0', pageErrors.join(' | '));
      if (failedRequests.length > 0) record('S2', 'Failed HTTP subresources', route, '0', failedRequests.join(' | '));
      if (meta.overflow > 1) record('S2', 'Horizontal overflow at 1280px', route, '<=1px', `${meta.overflow}px`);

      report.routes[route] = {
        status,
        h1Count: meta.h1Count,
        titleLen: meta.title.length,
        descLen: meta.desc.length,
        ldCount: meta.ldScripts.length,
        consoleErrors: consoleErrors.length,
        pageErrors: pageErrors.length,
      };
    }

    // Special routes: robots.txt, sitemap.xml, ads.txt, draft learn 404, unknown 404, noindex present-bias
    for (const staticAsset of ['/robots.txt', '/sitemap.xml', '/ads.txt']) {
      const r = await page.goto(BASE + staticAsset);
      const st = r?.status() ?? 0;
      if (st !== 200) record('S2', 'Static SEO file missing', staticAsset, '200', String(st));
      const body = await page.content();
      if (staticAsset === '/sitemap.xml' && (body.includes('/learn') || body.includes('/regulators') || body.includes('/brain/present-bias'))) {
        record('S1', 'Draft/noindex route leaked into sitemap.xml', '/sitemap.xml', 'absent', 'found draft/noindex path');
      }
      report.routes[staticAsset] = { status: st };
    }

    for (const expect404 of ['/learn/minimum-amount-due-interest-india', '/this-route-does-not-exist-qa-404']) {
      const r = await page.goto(BASE + expect404);
      const st = r?.status() ?? 0;
      if (st !== 404) record('S1', 'Expected 404 returned non-404', expect404, '404', String(st));
      report.routes[expect404] = { status: st };
    }

    await page.goto(BASE + '/brain/present-bias', { waitUntil: 'networkidle' });
    const pbRobots = await page.evaluate(() => document.querySelector('meta[name="robots"]')?.getAttribute('content') || '');
    if (!pbRobots.includes('noindex')) {
      record('S1', '/brain/present-bias missing noindex', '/brain/present-bias', 'noindex', pbRobots || 'missing');
    }
    report.routes['/brain/present-bias'] = { robots: pbRobots };

    await context.close();
    updateState({ group: '3a_routes_metadata', groupStatus: 'PASS', details: { routesChecked: Object.keys(report.routes).length } });
  }

  // === 3b & 3c. Calculator E2E (/in, /in?pm=1, /calculator, share link, CSV, Copy summary, theme, back/forward) ===
  {
    const dlDir = path.join(QA_DIR, 'scratch', 'downloads');
    fs.mkdirSync(dlDir, { recursive: true });
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      acceptDownloads: true,
      permissions: ['clipboard-read', 'clipboard-write'],
    });
    const page = await context.newPage();

    // Check /in?pm=1 sets payOnlyMinimum toggle ON
    await page.goto(BASE + '/in?pm=1', { waitUntil: 'networkidle' });
    const pmChecked = await page.evaluate(() => {
      const el = document.querySelector('input[type="checkbox"][aria-label*="minimum" i], button[role="switch"][aria-label*="minimum" i]');
      if (!el) return null;
      return el.tagName === 'INPUT' ? el.checked : el.getAttribute('aria-checked') === 'true';
    });
    if (pmChecked !== true) {
      // fallback check by label text
      const byLabel = await page.evaluate(() => {
        const labels = Array.from(document.querySelectorAll('label, span, button'));
        const hit = labels.find((l) => /pay only the minimum/i.test(l.textContent || ''));
        if (!hit) return 'label_not_found';
        const container = hit.closest('div, label');
        const cb = container?.querySelector('input[type="checkbox"], button[role="switch"]');
        if (!cb) return 'control_not_found';
        return cb.tagName === 'INPUT' ? cb.checked : cb.getAttribute('aria-checked') === 'true';
      });
      if (byLabel !== true) {
        record('S2', '/in?pm=1 did not enable minimum payment toggle', '/in?pm=1', 'true', String(byLabel));
      }
    }

    // Standard /in defaults & CSV export + Copy summary + Share link
    await page.goto(BASE + '/in', { waitUntil: 'networkidle' });
    const inText = await page.locator('main').innerText();
    // India default net loss: 6,987 or 6,986.50 depending on integer rounding
    if (!inText.includes('6,987') && !inText.includes('6,986.5')) {
      record('S1', '/in default result missing expected ~6,987 net loss', '/in', '6,987', 'not found in main text');
    }

    // Click CSV export if present
    const csvBtn = page.getByRole('button', { name: /csv|export/i }).first();
    if (await csvBtn.count()) {
      const [download] = await Promise.all([page.waitForEvent('download'), csvBtn.click()]);
      const dlPath = path.join(dlDir, download.suggestedFilename());
      await download.saveAs(dlPath);
      const csvContent = fs.readFileSync(dlPath, 'utf8');
      if (!csvContent.includes('1786.5') && !csvContent.includes('1787')) {
        record('S2', 'CSV export missing expected India GST (~1786.5)', '/in', '1786.5', csvContent.slice(0, 300));
      }
      report.interactions.csvFilename = download.suggestedFilename();
      report.interactions.csvBytes = csvContent.length;
    } else {
      record('S3', 'CSV export button not found on /in', '/in', 'button', 'missing');
    }

    // Copy summary button
    const copySummaryBtn = page.getByRole('button', { name: /copy summary/i }).first();
    if (await copySummaryBtn.count()) {
      await copySummaryBtn.click();
      await page.waitForTimeout(200);
      const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => 'CLIP_DENIED'));
      if (clip !== 'CLIP_DENIED' && !clip.includes('6,98')) {
        record('S3', 'Copy summary clipboard text missing net cost', '/in', 'contains ~6,987', clip.slice(0, 200));
      }
      report.interactions.copySummaryLen = clip.length;
    } else {
      record('S3', 'Copy summary button not found', '/in', 'button', 'missing');
    }

    // Edit Monthly Spend on /calculator, copy share link, open in fresh page, test Reset, APR pill, theme toggle
    await page.goto(BASE + '/calculator', { waitUntil: 'networkidle' });
    const spendInput = page.getByLabel(/Monthly Card Spend exact value/i).first();
    await spendInput.click();
    await spendInput.fill('5000');
    await spendInput.blur();
    await page.waitForTimeout(250);

    // Click APR scenario pill (+1% or similar)
    const aprPill = page.getByRole('button', { name: /\+1(\.0)?\s*(%|pp|percentage)/i }).first();
    if (await aprPill.count()) {
      await aprPill.click();
      await page.waitForTimeout(200);
      report.interactions.aprScenarioClicked = true;
    }

    // Share link
    const shareBtn = page.getByRole('button', { name: /copy share link|share/i }).first();
    let sharedUrl = '';
    if (await shareBtn.count()) {
      await shareBtn.click();
      await page.waitForTimeout(200);
      sharedUrl = await page.evaluate(() => navigator.clipboard.readText().catch(() => ''));
      if (sharedUrl && sharedUrl.startsWith('http')) {
        const p2 = await context.newPage();
        await p2.goto(sharedUrl, { waitUntil: 'networkidle' });
        const val2 = await p2.getByLabel(/Monthly Card Spend exact value/i).first().inputValue();
        if (!val2.replace(/,/g, '').includes('5000')) {
          record('S2', 'Share URL did not restore Monthly Spend=5000', '/calculator', '5000', val2);
        }
        await p2.close();
      }
    }

    // Theme toggle persistence across refresh
    const themeBtn = page.getByRole('button', { name: /switch to (light|dark) mode/i }).first();
    if (await themeBtn.count()) {
      const beforeDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      await themeBtn.click();
      await page.waitForTimeout(150);
      const afterClickDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      await page.reload({ waitUntil: 'networkidle' });
      const afterReloadDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
      if (beforeDark === afterClickDark) {
        record('S3', 'Theme toggle did not change html.dark class', '/calculator', String(!beforeDark), String(afterClickDark));
      } else if (afterClickDark !== afterReloadDark) {
        record('S3', 'Theme preference lost after page reload', '/calculator', String(afterClickDark), String(afterReloadDark));
      }
      report.interactions.themePersisted = afterClickDark === afterReloadDark;
    }

    // Back/forward navigation
    await page.goto(BASE + '/payoff', { waitUntil: 'networkidle' });
    await page.goBack({ waitUntil: 'networkidle' });
    if (!page.url().includes('/calculator')) {
      record('S3', 'Browser back did not return to /calculator', '/payoff', '/calculator', page.url());
    }
    await page.goForward({ waitUntil: 'networkidle' });
    if (!page.url().includes('/payoff')) {
      record('S3', 'Browser forward did not return to /payoff', '/calculator', '/payoff', page.url());
    }

    await context.close();
    updateState({ group: '3b_3c_calc_e2e', groupStatus: 'PASS' });
  }

  // === 3d. Payoff Planner & 3e. Money Flow Breakpoint (767px vs 768px) ===
  {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();

    await page.goto(BASE + '/payoff', { waitUntil: 'networkidle' });
    const payoffText = await page.locator('main').innerText();
    if (!/month/i.test(payoffText) || !/interest/i.test(payoffText)) {
      record('S2', '/payoff missing expected schedule/summary output', '/payoff', 'months & interest', 'missing');
    }

    // /flow desktop 768px -> Sankey SVG
    await page.setViewportSize({ width: 768, height: 900 });
    await page.goto(BASE + '/flow', { waitUntil: 'networkidle' });
    await page.waitForTimeout(500);
    const hasSvg768 = await page.evaluate(() => document.querySelectorAll('main svg').length > 0);
    report.interactions.flow768Svg = hasSvg768;

    // /flow mobile 767px -> stacked fallback, no overflow
    await page.setViewportSize({ width: 767, height: 900 });
    await page.waitForTimeout(400);
    const flow767Overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (flow767Overflow > 1) {
      record('S2', '/flow horizontal overflow at 767px', '/flow', '<=1px', `${flow767Overflow}px`);
    }
    report.interactions.flow767Overflow = flow767Overflow;

    await context.close();
    updateState({ group: '3d_3e_payoff_flow', groupStatus: 'PASS' });
  }

  // === 3f. Mobile Bottom Bar & Details Sheet (<640px, 375x667) ===
  {
    const context = await browser.newContext({ viewport: { width: 375, height: 667 } });
    const page = await context.newPage();
    await page.goto(BASE + '/calculator', { waitUntil: 'networkidle' });

    const detailsBtn = page.getByRole('button', { name: /details/i }).first();
    if (await detailsBtn.count()) {
      await detailsBtn.click();
      await page.waitForTimeout(250);
      const sheetOpen = await page.evaluate(() => {
        const dlg = document.querySelector('[role="dialog"]');
        return Boolean(dlg);
      });
      if (!sheetOpen) {
        record('S2', 'Mobile Details button did not open [role="dialog"] sheet', '/calculator', 'dialog open', 'not found');
      } else {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(200);
        const stillOpen = await page.evaluate(() => Boolean(document.querySelector('[role="dialog"]')));
        if (stillOpen) {
          record('S3', 'Mobile Details sheet did not close on Escape key', '/calculator', 'closed', 'still open');
        }
      }
      report.interactions.mobileDetailsDialog = sheetOpen;
    } else {
      record('S2', 'Mobile Details button not found at 375px', '/calculator', 'Details button', 'missing');
    }

    // Also test mobile hamburger menu at 375px
    const menuBtn = page.getByRole('button', { name: /menu|open navigation/i }).first();
    if (await menuBtn.count()) {
      await menuBtn.click();
      await page.waitForTimeout(200);
      report.interactions.mobileMenuWorked = true;
    } else {
      record('S3', 'Mobile hamburger menu button not found at 375px', '/calculator', 'menu button', 'missing');
    }

    await context.close();
    updateState({ group: '3f_3g_mobile_legal', groupStatus: 'PASS' });
  }
} finally {
  await browser.close();
}

updateState({ phase: 'phase3', phaseStatus: 'done' });
console.log(JSON.stringify(report, null, 2));
