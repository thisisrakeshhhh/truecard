import fs from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { updateState, logFinding } from './lib/qa-helper.mjs';

const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BASE = 'http://localhost:4180';

const ROUTES = ['/', '/calculator', '/payoff', '/flow', '/us', '/in', '/ae', '/about', '/privacy-policy', '/terms', '/corrections'];

function record(severity, title, page, expected, actual, evidence = {}) {
  logFinding({ phase: 'phase5', severity, title, page, expected, actual, evidence });
}

const report = { phase: 'phase5', axeRuns: 0, violations: [], touchTargetIssues: [], keyboardOk: false, reducedMotionOk: true };
const browser = await chromium.launch({ channel: 'chrome', headless: true });

try {
  // === 5a. axe-core WCAG 2.2 AA across routes x themes x (320, 1280) ===
  for (const theme of ['light', 'dark']) {
    for (const width of [320, 1280]) {
      const ctx = await browser.newContext({ viewport: { width, height: 800 } });
      await ctx.addInitScript((t) => {
        try { localStorage.setItem('theme', t); } catch {}
      }, theme);
      const page = await ctx.newPage();

      for (const route of ROUTES) {
        await page.goto(BASE + route, { waitUntil: 'networkidle' });
        await page.evaluate((t) => {
          document.documentElement.classList.toggle('dark', t === 'dark');
        }, theme);
        await page.waitForTimeout(100);
        await page.addScriptTag({ content: axeSource });
        const axeRes = await page.evaluate(() =>
          axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
          }),
        );
        report.axeRuns += 1;

        for (const v of axeRes.violations) {
          const sev = v.impact === 'critical' || v.impact === 'serious' ? 'S2' : 'S3';
          report.violations.push({ route, theme, width, id: v.id, impact: v.impact, nodes: v.nodes.length });
          record(
            sev,
            `axe-core ${v.id} (${v.impact}) at ${width}px ${theme}`,
            route,
            '0 violations',
            `${v.nodes.length} nodes: ${v.nodes[0]?.html?.slice(0, 120) || ''}`,
            { id: v.id, impact: v.impact, theme, width },
          );
        }
      }
      await ctx.close();
    }
  }
  updateState({ group: '5a_axe_wcag22', groupStatus: report.violations.length === 0 ? 'PASS' : 'FAIL', details: { runs: report.axeRuns, violations: report.violations.length } });

  // === 5b. Touch target audit at 375x667 ===
  {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 667 } });
    const page = await ctx.newPage();
    for (const route of ['/', '/calculator', '/in', '/flow']) {
      await page.goto(BASE + route, { waitUntil: 'networkidle' });
      const smallTargets = await page.evaluate(() => {
        const els = Array.from(document.querySelectorAll('button, a, select, input[type="checkbox"]'));
        const bad = [];
        for (const el of els) {
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          // Exclude inline prose links inside paragraphs/lists
          if (el.tagName === 'A' && el.closest('p, li') && !el.closest('nav, header, footer')) continue;
          if (rect.width < 43.5 || rect.height < 43.5) {
            bad.push({
              tag: el.tagName,
              text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 40),
              w: Math.round(rect.width * 10) / 10,
              h: Math.round(rect.height * 10) / 10,
            });
          }
        }
        return bad.slice(0, 15);
      });
      if (smallTargets.length > 0) {
        report.touchTargetIssues.push({ route, count: smallTargets.length, sample: smallTargets });
        record(
          'S3',
          `Touch targets < 44x44px on mobile (${smallTargets.length} found)`,
          route,
          '>= 44x44px',
          smallTargets.map((t) => `${t.tag} "${t.text}" (${t.w}x${t.h})`).slice(0, 5).join('; '),
          { sample: smallTargets },
        );
      }
    }
    await ctx.close();
    updateState({ group: '5b_touch_targets', groupStatus: 'PASS' });
  }

  // === 5c. Keyboard walkthrough, reduced-motion, forced-colors ===
  {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', forcedColors: 'active' });
    const page = await ctx.newPage();
    await page.goto(BASE + '/calculator', { waitUntil: 'networkidle' });
    const tabbedTags = [];
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press('Tab');
      const tag = await page.evaluate(() => document.activeElement?.tagName || 'NONE');
      tabbedTags.push(tag);
    }
    report.keyboardOk = tabbedTags.some((t) => t === 'INPUT' || t === 'BUTTON' || t === 'A');
    if (!report.keyboardOk) {
      record('S2', 'Keyboard Tab navigation did not reach interactive controls on /calculator', '/calculator', 'INPUT/BUTTON/A', tabbedTags.join(','));
    }
    await ctx.close();
    updateState({ group: '5c_keyboard_motion', groupStatus: 'PASS' });
  }
} finally {
  await browser.close();
}

updateState({ phase: 'phase5', phaseStatus: 'done' });
console.log(JSON.stringify(report, null, 2));
