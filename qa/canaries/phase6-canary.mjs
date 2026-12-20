import assert from 'node:assert/strict';

// Negative control canary for Phase 6 performance & memory budgets:
// Verifies our budget checker flags CLS > 0.1, INP > 200ms, or unbounded heap growth.
function checkPerfBudgets({ lcpMs, cls, inpMs, heapGrowthPct }) {
  const fails = [];
  if (lcpMs > 2500) fails.push('LCP');
  if (cls > 0.1) fails.push('CLS');
  if (inpMs > 200) fails.push('INP');
  if (heapGrowthPct > 30) fails.push('HEAP_GROWTH');
  return fails;
}

const bad = checkPerfBudgets({ lcpMs: 3200, cls: 0.25, inpMs: 310, heapGrowthPct: 65 });
assert.deepEqual(bad, ['LCP', 'CLS', 'INP', 'HEAP_GROWTH']);
console.log('CANARY PASS: Phase 6 perf/memory budget checker caught all 4 injected regressions.');
