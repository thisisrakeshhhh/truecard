import assert from 'node:assert/strict';
import { oracleTrueCost } from '../oracle/oracle.mjs';

// Negative control (CANARY): prove the oracle assertion fails when fed wrong math
const badEngineOutput = { totalYearlyCost: 999999, netCostAfterRewards: -999999 };
const expected = oracleTrueCost({
  monthlySpend: 35000,
  annualFee: 1000,
  joiningFee: 1000,
  apr: 42,
  carriedBalance: 15000,
  lateFeeAmount: 750,
  lateCountPerYear: 1,
  foreignSpendPerYear: 25000,
  forexMarkupPct: 3.5,
  cashAdvanceAmount: 0,
  cashAdvanceFeePct: 2.5,
  taxPct: 18,
  taxAppliesToInterest: true,
  payOnlyMinimum: false,
  rewardsPct: 1.5,
  rewardsValueFactor: 0.75,
});

let failedAsExpected = false;
try {
  assert(Math.abs(badEngineOutput.totalYearlyCost - expected.totalYearlyCost) <= 0.01);
} catch {
  failedAsExpected = true;
}
assert.equal(failedAsExpected, true, 'Canary failed to catch bad calculation!');
console.log('CANARY PASS: Phase 1 oracle check rejected deliberately wrong output.');
