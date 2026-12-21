import { chromium } from 'playwright';

const URL = process.argv[2] || 'http://localhost:4182/in';
const browser = await chromium.launch({ channel: 'chrome', headless: true });

function percentile(arr, p) {
  if (!arr.length) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return Math.round(sorted[idx]);
}

const results = {};
try {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 667 } });
  const page = await ctx.newPage();
  const client = await ctx.newCDPSession(page);
  await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  await page.goto(URL, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    window.__inpEvents = [];
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (e.interactionId) {
          window.__inpEvents.push({ name: e.name, duration: e.duration });
        }
      }
    }).observe({ type: 'event', buffered: false, durationThreshold: 16 });
  });

  const textInputs = await page.locator('main input[type="text"]').all();
  const sampleFields = textInputs.slice(0, 6);

  for (let fIdx = 0; fIdx < sampleFields.length; fIdx++) {
    const inp = sampleFields[fIdx];
    const label = (await inp.getAttribute('aria-label')) || `field_${fIdx}`;
    const durations = [];

    for (let i = 0; i < 20; i++) {
      await page.evaluate(() => { window.__inpEvents = []; });
      await inp.click();
      await inp.fill(String(100 + i * 50));
      await page.waitForTimeout(30);
      const evs = await page.evaluate(() => window.__inpEvents || []);
      const maxD = evs.reduce((m, e) => Math.max(m, e.duration), 0);
      durations.push(maxD);
    }

    results[label] = {
      samples: durations.length,
      p50ms: percentile(durations, 50),
      p95ms: percentile(durations, 95),
      maxms: Math.max(...durations),
    };
  }
  await ctx.close();
} finally {
  await browser.close();
}

console.log(JSON.stringify(results, null, 2));
