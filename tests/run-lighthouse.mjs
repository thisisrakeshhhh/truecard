import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://truecard.thisisrakesh21.workers.dev';
const PAGES = [
  { name: 'home', route: '/' },
  { name: 'calc', route: '/calculator' },
  { name: 'in', route: '/in' },
];

function median(nums) {
  const s = [...nums].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

const summary = {};

for (const page of PAGES) {
  const runs = [];
  for (let i = 1; i <= 3; i++) {
    const outPath = path.resolve(`tests/lh-${page.name}-${i}.json`);
    const url = `${BASE}${page.route}?x=${Math.floor(Math.random() * 1e9)}`;
    const res = spawnSync(
      'npx',
      [
        '--yes',
        'lighthouse',
        url,
        '--only-categories=performance,accessibility,seo',
        '--form-factor=mobile',
        '--output=json',
        `--output-path=${outPath}`,
        '--chrome-flags=--headless=new --no-sandbox',
        '--quiet',
      ],
      { shell: true, encoding: 'utf8' },
    );
    if (res.status !== 0 && !fs.existsSync(outPath)) {
      console.error(`Failed ${page.route} run ${i}:`, res.stderr);
      continue;
    }
    const d = JSON.parse(fs.readFileSync(outPath, 'utf8'));
    runs.push({
      perf: Math.round((d.categories.performance?.score ?? 0) * 100),
      a11y: Math.round((d.categories.accessibility?.score ?? 0) * 100),
      seo: Math.round((d.categories.seo?.score ?? 0) * 100),
      lcpMs: Math.round(d.audits['largest-contentful-paint']?.numericValue ?? 0),
      cls: Number((d.audits['cumulative-layout-shift']?.numericValue ?? 0).toFixed(4)),
    });
  }
  summary[page.route] = {
    runs,
    median: {
      perf: median(runs.map((r) => r.perf)),
      a11y: median(runs.map((r) => r.a11y)),
      seo: median(runs.map((r) => r.seo)),
      lcpMs: median(runs.map((r) => r.lcpMs)),
      cls: median(runs.map((r) => r.cls)),
    },
  };
}

console.log(JSON.stringify(summary, null, 2));
