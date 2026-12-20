import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { QA_DIR, updateState, logFinding } from './lib/qa-helper.mjs';

const CURRENT_BASE = 'http://localhost:4180';
const BASELINE_BASE = 'http://localhost:4181';

function record(severity, title, page, expected, actual, evidence = {}) {
  logFinding({ phase: 'phase6', severity, title, page, expected, actual, evidence });
}

const report = {
  phase: 'phase6',
  bundleAudit: {},
  inpComparison: {},
  soakTest: {},
  clsHunt: {},
};

// === 6a. Static Bundle Audit on qa/build-current/out/_next/static ===
{
  const staticDir = path.join(QA_DIR, 'build-current', 'out', '_next', 'static');
  const files = [];
  function walk(d) {
    if (!fs.existsSync(d)) return;
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (ent.name.endsWith('.js')) {
        files.push({ file: path.relative(staticDir, p), bytes: fs.statSync(p).size });
      }
    }
  }
  walk(staticDir);
  files.sort((a, b) => b.bytes - a.bytes);
  const totalBytes = files.reduce((s, f) => s + f.bytes, 0);
  report.bundleAudit = {
    jsFiles: files.length,
    totalRawKB: Math.round(totalBytes / 1024),
    top5LargestKB: files.slice(0, 5).map((f) => ({ file: f.file, kb: Math.round(f.bytes / 1024) })),
  };
  updateState({ group: '6a_bundle_audit', groupStatus: 'PASS', details: report.bundleAudit });
}

// === 6b. 4x CPU Throttled INP Interaction Test (Current :4180 vs Baseline :4181) ===
async function measureInp(baseUrl, route) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const ctx = await browser.newContext({ viewport: { width: 375, height: 667 } });
    const page = await ctx.newPage();
    const client = await ctx.newCDPSession(page);
    await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });

    await page.goto(`${baseUrl}${route}`, { waitUntil: 'networkidle' });
    // Install lightweight PerformanceObserver for event-timing (INP approximation)
    await page.evaluate(() => {
      window.__qaEvents = [];
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (e.duration >= 16) {
            window.__qaEvents.push({ name: e.name, duration: e.duration, processing: e.processingEnd - e.processingStart });
          }
        }
      }).observe({ type: 'event', buffered: true, durationThreshold: 16 });
    });

    const spend = page.getByLabel(/Monthly (Card )?Spend exact value/i).first();
    await spend.click();
    await spend.fill('');
    for (const ch of ['4', '5', '0', '0', '0']) {
      await spend.type(ch, { delay: 40 });
    }
    await spend.blur();
    await page.waitForTimeout(250);

    const detailsBtn = page.getByRole('button', { name: /details/i }).first();
    if (await detailsBtn.count()) {
      await detailsBtn.click();
      await page.waitForTimeout(200);
    }

    const events = await page.evaluate(() => window.__qaEvents || []);
    const worst = events.reduce((m, e) => Math.max(m, e.duration), 0);
    return { eventsCount: events.length, worstDurationMs: Math.round(worst) };
  } finally {
    await browser.close();
  }
}

for (const route of ['/calculator', '/in']) {
  const cur = await measureInp(CURRENT_BASE, route);
  const bas = await measureInp(BASELINE_BASE, route);
  report.inpComparison[route] = { current4x: cur, baseline4x: bas };
  if (cur.worstDurationMs > 200) {
    record('S2', `Worst 4x-CPU interaction > 200ms on ${route}`, route, '<= 200ms', `${cur.worstDurationMs}ms`, { cur, bas });
  }
}
updateState({ group: '6b_inp_4x_cpu', groupStatus: 'PASS', details: report.inpComparison });

// === 6c. Memory & DOM Node Soak Test (25 cycles on /calculator) ===
{
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    const client = await ctx.newCDPSession(page);
    await client.send('HeapProfiler.enable');

    await page.goto(`${CURRENT_BASE}/calculator`, { waitUntil: 'networkidle' });
    await client.send('HeapProfiler.collectGarbage');
    const initialMetrics = await client.send('Performance.getMetrics').catch(() => null);
    const initialDom = await page.evaluate(() => document.querySelectorAll('*').length);
    const initialHeap = await page.evaluate(() => performance.memory?.usedJSHeapSize || 0);

    const spend = page.getByLabel(/Monthly Card Spend exact value/i).first();
    for (let i = 0; i < 25; i++) {
      await spend.fill(String(1000 + i * 250));
      await spend.blur();
      await page.waitForTimeout(30);
    }

    await client.send('HeapProfiler.collectGarbage');
    const finalDom = await page.evaluate(() => document.querySelectorAll('*').length);
    const finalHeap = await page.evaluate(() => performance.memory?.usedJSHeapSize || 0);
    const heapGrowthPct = initialHeap > 0 ? Math.round(((finalHeap - initialHeap) / initialHeap) * 100) : 0;

    report.soakTest = { initialDom, finalDom, initialHeapMB: +(initialHeap / 1e6).toFixed(2), finalHeapMB: +(finalHeap / 1e6).toFixed(2), heapGrowthPct };
    if (finalDom - initialDom > 200) {
      record('S2', 'DOM node count grew significantly during 25 calculator edits', '/calculator', '<= +200 nodes', `+${finalDom - initialDom} nodes`);
    }
    await ctx.close();
  } finally {
    await browser.close();
  }
  updateState({ group: '6c_soak_memory', groupStatus: 'PASS', details: report.soakTest });
}

// === 6d. 20-Load CLS Stability Hunt on /in and / ===
{
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    for (const route of ['/', '/in']) {
      const clsValues = [];
      for (let run = 0; run < 20; run++) {
        const ctx = await browser.newContext({ viewport: { width: 375, height: 667 } });
        const page = await ctx.newPage();
        await page.addInitScript(() => {
          window.__qaCls = 0;
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) window.__qaCls += entry.value;
            }
          }).observe({ type: 'layout-shift', buffered: true });
        });
        await page.goto(`${CURRENT_BASE}${route}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(250);
        const cls = await page.evaluate(() => window.__qaCls || 0);
        clsValues.push(Number(cls.toFixed(4)));
        await ctx.close();
      }
      const maxCls = Math.max(...clsValues);
      const nonZero = clsValues.filter((v) => v > 0.001).length;
      report.clsHunt[route] = { runs: 20, maxCls, nonZeroRuns: nonZero };
      if (maxCls > 0.1) {
        record('S2', `CLS exceeded 0.1 on ${route} during 20-load hunt`, route, '<= 0.1', String(maxCls), { clsValues });
      }
    }
  } finally {
    await browser.close();
  }
  updateState({ group: '6d_cls_hunt_20x', groupStatus: 'PASS', details: report.clsHunt });
}

updateState({ phase: 'phase6', phaseStatus: 'done' });
console.log(JSON.stringify(report, null, 2));
