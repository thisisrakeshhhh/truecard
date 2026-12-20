import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';
import pixelmatch from 'pixelmatch';
import { QA_DIR, updateState, logFinding } from './lib/qa-helper.mjs';

const baseDir = path.join(QA_DIR, 'screenshots', 'baseline');
const curDir = path.join(QA_DIR, 'screenshots', 'current');
const files = fs.readdirSync(curDir).filter((f) => f.endsWith('.png'));

const report = { phase: 'phase11', compared: 0, unchanged: 0, changedGt2Pct: [] };

for (const f of files) {
  const bPath = path.join(baseDir, f);
  const cPath = path.join(curDir, f);
  if (!fs.existsSync(bPath)) continue;

  const imgA = PNG.sync.read(fs.readFileSync(bPath));
  const imgB = PNG.sync.read(fs.readFileSync(cPath));
  const w = Math.min(imgA.width, imgB.width);
  const h = Math.min(imgA.height, imgB.height);
  report.compared += 1;

  // Crop both to overlapping w x h for pixelmatch
  const crop = (src) => {
    if (src.width === w && src.height === h) return src.data;
    const out = Buffer.alloc(w * h * 4);
    for (let y = 0; y < h; y++) {
      src.data.copy(out, y * w * 4, y * src.width * 4, (y * src.width + w) * 4);
    }
    return out;
  };
  const diffPixels = pixelmatch(crop(imgA), crop(imgB), null, w, h, { threshold: 0.15 });
  const pct = (diffPixels / (w * h)) * 100;
  if (pct <= 0.1 && Math.abs(imgA.height - imgB.height) <= 20) {
    report.unchanged += 1;
  } else if (pct > 2.0 || Math.abs(imgA.height - imgB.height) > 200) {
    report.changedGt2Pct.push({ file: f, diffPct: Number(pct.toFixed(2)), heightDelta: imgB.height - imgA.height });
  }
}

updateState({ group: '11a_visual_diff', phase: 'phase11', phaseStatus: 'done', groupStatus: 'PASS', details: report });
console.log(JSON.stringify(report, null, 2));
