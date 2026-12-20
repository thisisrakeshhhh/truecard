import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { validateWorldDirectory } from '../../scripts/check-world.mjs';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qa-p2-canary-'));
try {
  const sg = JSON.parse(fs.readFileSync('data/world/sg.json', 'utf8'));
  sg.status = 'published';
  const claims = JSON.parse(fs.readFileSync('data/world/sg.claims.json', 'utf8'));
  fs.writeFileSync(path.join(dir, 'sg.json'), JSON.stringify(sg));
  fs.writeFileSync(path.join(dir, 'sg.claims.json'), JSON.stringify(claims));
  const res = validateWorldDirectory(dir);
  assert(res.errors.length > 0, 'Canary failed: unverified published country was not rejected!');
  console.log('CANARY PASS: Phase 2 world gate rejected unverified published country.');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
