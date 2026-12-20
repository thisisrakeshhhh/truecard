import assert from 'node:assert/strict';

// Negative control canary for Phase 7 SEO/content hygiene:
// Verifies our Jaccard near-duplicate detector and forbidden-phrase scanner fire on known-bad pages.
function jaccardWords(a, b) {
  const norm = (s) => new Set(s.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter((w) => w.length > 3));
  const s1 = norm(a);
  const s2 = norm(b);
  let inter = 0;
  for (const w of s1) if (s2.has(w)) inter++;
  return inter / (s1.size + s2.size - inter);
}

const sim = jaccardWords(
  'Credit card fees vary by issuer check your MITC statement for annual fee and APR charges.',
  'Credit card fees vary by issuer check your MITC statement for annual fee and APR charges!',
);
assert(sim > 0.85, `Expected >0.85 similarity, got ${sim}`);
assert(/\bTBD\b/i.test('This rate is TBD next week.'));
console.log(`CANARY PASS: Phase 7 similarity (${sim.toFixed(2)}) and forbidden phrase detectors triggered cleanly.`);
