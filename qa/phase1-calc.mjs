import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as fc from 'fast-check';
import {
  oracleDailyIndiaExample,
  oracleMonthlyToAnnual,
  oraclePayoff,
  oracleTrueCost,
} from './oracle/oracle.mjs';
import { calculateTrueCost } from '../lib/calc/trueCost.ts';
import { calculatePayoff } from '../lib/calc/payoff.ts';
import { buildMoneyFlowData } from '../lib/flow/buildFlowData.ts';
import {
  calculateAprScenario,
  isRateDisplayable,
} from '../lib/rates/rateContext.ts';
import {
  effectiveAnnualRateFromMonthly,
  simpleAnnualRateFromMonthly,
} from '../lib/rates/monthlyRate.ts';
import {
  computeDailyInterestIllustration,
  computeMonth2MinDueIllustration,
} from '../scripts/generate-examples.ts';

const findings = [];
function logFinding(severity, title, expected, actual, extra = {}) {
  const f = {
    id: `P1-${findings.length + 1}`,
    phase: 'phase1',
    severity,
    title,
    page: '/lib/calc',
    expected,
    actual,
    ...extra,
    timestamp: new Date().toISOString(),
  };
  findings.push(f);
  fs.appendFileSync('qa/findings.jsonl', `${JSON.stringify(f)}\n`);
}

function near(a, b, tol = 0.005) {
  return Math.abs(a - b) <= tol;
}

const results = { groups: {} };

// === 1a. Hard-coded Oracles ===
{
  const inBase = {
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
  };
  const r1 = calculateTrueCost(inBase);
  assert(near(r1.yearlyInterest, 6300), `IN interest: ${r1.yearlyInterest}`);
  assert(near(r1.yearlyFees.annualFee + r1.yearlyFees.joiningFee, 2000));
  assert(near(r1.yearlyFees.lateFees, 750));
  assert(near(r1.yearlyFees.forexMarkup, 875));
  assert(near(r1.tax, 1786.5), `IN tax: ${r1.tax}`);
  assert(near(r1.totalYearlyCost, 11711.5), `IN gross: ${r1.totalYearlyCost}`);
  assert(near(r1.rewardsValue, 4725));
  assert(near(r1.netCostAfterRewards, 6986.5), `IN net: ${r1.netCostAfterRewards}`);

  const r2 = calculateTrueCost({ ...inBase, taxAppliesToInterest: false });
  assert(near(r2.tax, 652.5), `IN fees-only tax: ${r2.tax}`);
  assert(near(r2.totalYearlyCost, 10577.5));
  assert(near(r2.netCostAfterRewards, 5852.5));

  const r3 = calculateTrueCost({ ...inBase, cashAdvanceAmount: 20000 });
  assert(near(r3.yearlyFees.cashAdvanceFees, 500));
  assert(near(r3.tax - r1.tax, 90));

  const usDefaults = {
    monthlySpend: 2200,
    annualFee: 95,
    joiningFee: 0,
    apr: 22.8,
    carriedBalance: 1800,
    lateFeeAmount: 32,
    lateCountPerYear: 1,
    foreignSpendPerYear: 1200,
    forexMarkupPct: 3,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 5,
    taxPct: 0,
    taxAppliesToInterest: false,
    payOnlyMinimum: false,
    rewardsPct: 1.5,
    rewardsValueFactor: 1,
  };
  const rUs = calculateTrueCost(usDefaults);
  assert(near(rUs.totalYearlyCost, 573.4), `US gross: ${rUs.totalYearlyCost}`);
  assert(near(rUs.rewardsValue, 396));
  assert(near(rUs.netCostAfterRewards, 177.4), `US net: ${rUs.netCostAfterRewards}`);

  // Payoff
  const p1 = calculatePayoff({ balance: 5000, apr: 20, payment: 200 });
  assert.equal(p1.months, 33);
  assert(near(p1.totalInterest, 1522, 5));

  const p2 = calculatePayoff({ balance: 6500, apr: 22.8, payment: 220 });
  assert.equal(p2.months, 44);
  assert(near(p2.totalInterest, 3132, 10));

  const p3 = calculatePayoff({ balance: 5000, apr: 20, payment: 80 });
  assert.equal(p3.isPayoffPossible, false);
  const p4 = calculatePayoff({ balance: 5000, apr: 20, payment: 83.33 });
  assert.equal(p4.isPayoffPossible, false);

  const p5 = calculatePayoff({ balance: 1200, apr: 0, payment: 100 });
  assert.equal(p5.months, 12);
  assert.equal(p5.totalInterest, 0);

  const p6 = calculatePayoff({ balance: 500, apr: 20, payment: 600 });
  assert.equal(p6.months, 1);

  // Monthly -> annual
  assert(near(simpleAnnualRateFromMonthly(3.5), 42, 0.01));
  assert(near(effectiveAnnualRateFromMonthly(3.5), 51.1, 0.1));
  assert(near(simpleAnnualRateFromMonthly(2.0), 24, 0.01));
  assert(near(effectiveAnnualRateFromMonthly(2.0), 26.82, 0.1));

  // Daily interest + Month 2
  const dOracle = oracleDailyIndiaExample();
  const m1 = computeDailyInterestIllustration({
    carriedBalance: 15000,
    purchaseAmount: 10000,
    purchaseDay: 5,
    cycleDays: 30,
    monthlyRatePct: 3.5,
    gstPct: 18,
  });
  const m2 = computeMonth2MinDueIllustration({ month1: m1, principalPct: 2 });
  assert(near(m1.carriedInterest, dOracle.m1CarriedInt, 0.005));
  assert(near(m1.purchaseInterest, dOracle.m1PurchInt, 0.005));
  assert(near(m1.totalInterest, dOracle.m1Int, 0.005));
  assert(near(m1.gstAmount, dOracle.m1Gst, 0.005));
  assert(near(m1.totalWithGst, dOracle.m1Total, 0.005));

  assert(near(m2.minimumDue, dOracle.minDue, 0.005));
  assert(near(m2.remainingPrincipal, dOracle.remainingPrincipal, 0.005));
  assert(near(m2.month2Interest, dOracle.m2Int, 0.005));
  assert(near(m2.month2Gst, dOracle.m2Gst, 0.005));
  assert(near(m2.month2TotalWithGst, dOracle.m2Total, 0.005));
  assert(near(m2.principalSharePct, dOracle.principalSharePct, 0.005));
  assert(near(m2.twoMonthInterestAndGst, dOracle.twoMonthTotal, 0.005));

  results.groups['1a_oracles'] = { status: 'PASS', checks: 28 };
}

// === 1b. 10,000 Seeded Random Oracle Comparisons ===
{
  let seed = 20261220;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  let mismatches = 0;
  for (let i = 0; i < 10000; i++) {
    const extreme = i % 10 === 0;
    const scale = extreme ? 1000000 : 100000;
    const inp = {
      monthlySpend: Math.round(rand() * scale * 100) / 100,
      annualFee: Math.round(rand() * 20000 * 100) / 100,
      joiningFee: Math.round(rand() * 10000 * 100) / 100,
      apr: Math.round(rand() * (extreme ? 120 : 60) * 100) / 100,
      carriedBalance: Math.round(rand() * scale * 100) / 100,
      lateFeeAmount: Math.round(rand() * 5000 * 100) / 100,
      lateCountPerYear: Math.floor(rand() * 12),
      foreignSpendPerYear: Math.round(rand() * scale * 100) / 100,
      forexMarkupPct: Math.round(rand() * 10 * 100) / 100,
      cashAdvanceAmount: Math.round(rand() * 50000 * 100) / 100,
      cashAdvanceFeePct: Math.round(rand() * 10 * 100) / 100,
      taxPct: Math.round(rand() * 30 * 100) / 100,
      taxAppliesToInterest: rand() > 0.5,
      payOnlyMinimum: rand() > 0.5,
      rewardsPct: Math.round(rand() * 10 * 100) / 100,
      rewardsValueFactor: Math.round((0.1 + rand() * 1.9) * 100) / 100,
    };
    const appRes = calculateTrueCost(inp);
    const oraRes = oracleTrueCost(inp);
    if (
      Math.abs(appRes.totalYearlyCost - oraRes.totalYearlyCost) > 0.05 ||
      Math.abs(appRes.netCostAfterRewards - oraRes.netCostAfterRewards) > 0.05 ||
      Math.abs(appRes.tax - oraRes.tax) > 0.05
    ) {
      mismatches += 1;
      if (mismatches <= 5) {
        logFinding(
          'S1',
          `Oracle mismatch on random trueCost case #${i}`,
          `${oraRes.totalYearlyCost} / ${oraRes.netCostAfterRewards}`,
          `${appRes.totalYearlyCost} / ${appRes.netCostAfterRewards}`,
          { input: inp },
        );
      }
    }
  }
  results.groups['1b_10k_oracle'] = {
    status: mismatches === 0 ? 'PASS' : 'FAIL',
    cases: 10000,
    mismatches,
  };
}

// === 1c. fast-check Property Tests (5,000 cases each) ===
{
  const arbInput = fc.record({
    monthlySpend: fc.double({ min: 0, max: 200000, noNaN: true, noDefaultInfinity: true }),
    annualFee: fc.double({ min: 0, max: 50000, noNaN: true, noDefaultInfinity: true }),
    joiningFee: fc.double({ min: 0, max: 20000, noNaN: true, noDefaultInfinity: true }),
    apr: fc.double({ min: 0, max: 99, noNaN: true, noDefaultInfinity: true }),
    carriedBalance: fc.double({ min: 0, max: 500000, noNaN: true, noDefaultInfinity: true }),
    lateFeeAmount: fc.double({ min: 0, max: 5000, noNaN: true, noDefaultInfinity: true }),
    lateCountPerYear: fc.integer({ min: 0, max: 12 }),
    foreignSpendPerYear: fc.double({ min: 0, max: 200000, noNaN: true, noDefaultInfinity: true }),
    forexMarkupPct: fc.double({ min: 0, max: 10, noNaN: true, noDefaultInfinity: true }),
    cashAdvanceAmount: fc.double({ min: 0, max: 100000, noNaN: true, noDefaultInfinity: true }),
    cashAdvanceFeePct: fc.double({ min: 0, max: 10, noNaN: true, noDefaultInfinity: true }),
    taxPct: fc.double({ min: 0, max: 30, noNaN: true, noDefaultInfinity: true }),
    taxAppliesToInterest: fc.boolean(),
    payOnlyMinimum: fc.boolean(),
    rewardsPct: fc.double({ min: 0, max: 15, noNaN: true, noDefaultInfinity: true }),
    rewardsValueFactor: fc.double({ min: 0, max: 2, noNaN: true, noDefaultInfinity: true }),
  });

  fc.assert(
    fc.property(arbInput, (inp) => {
      const r = calculateTrueCost(inp);
      const sumGross =
        r.yearlyInterest +
        r.yearlyFees.annualFee +
        r.yearlyFees.joiningFee +
        r.yearlyFees.lateFees +
        r.yearlyFees.forexMarkup +
        r.yearlyFees.cashAdvanceFees +
        r.tax;
      assert(Math.abs(r.totalYearlyCost - sumGross) <= 0.05);
      assert(Math.abs(r.netCostAfterRewards - (r.totalYearlyCost - r.rewardsValue)) <= 0.05);
      const flow = buildMoneyFlowData(inp);
      assert(Math.abs(flow.grossCost - r.totalYearlyCost) <= 0.05);
      assert(Math.abs(flow.netCost - r.netCostAfterRewards) <= 0.05);
      for (const v of [
        r.yearlyInterest,
        r.tax,
        r.rewardsValue,
        r.totalYearlyCost,
        r.netCostAfterRewards,
      ]) {
        assert(Number.isFinite(v) && !Number.isNaN(v) && !Object.is(v, -0));
      }
      if (r.netCostAfterRewards <= 0) {
        assert.equal(r.verdict.label, 'Net gain');
      }
    }),
    { numRuns: 5000, seed: 42 },
  );

  fc.assert(
    fc.property(
      fc.double({ min: 100, max: 50000, noNaN: true, noDefaultInfinity: true }),
      fc.double({ min: 0, max: 60, noNaN: true, noDefaultInfinity: true }),
      fc.double({ min: 50, max: 5000, noNaN: true, noDefaultInfinity: true }),
      (balance, apr, payment) => {
        const sim = calculatePayoff({ balance, apr, payment });
        if (sim.isPayoffPossible && sim.schedule.length > 0) {
          assert(Math.abs(sim.totalPaid - (balance + sim.totalInterest)) <= 0.05);
          assert.equal(sim.schedule[sim.schedule.length - 1].endingBalance, 0);
          const schedInt = sim.schedule.reduce((s, r) => s + r.interest, 0);
          assert(Math.abs(schedInt - sim.totalInterest) <= 0.05);
          for (const row of sim.schedule) {
            assert(row.endingBalance >= 0);
          }
        }
      },
    ),
    { numRuns: 5000, seed: 43 },
  );

  results.groups['1c_fast_check_5k'] = { status: 'PASS', runsPerSuite: 5000 };
}

// === 1d. Rate scenarios & stale guard ===
{
  const base = {
    monthlySpend: 2000,
    annualFee: 0,
    joiningFee: 0,
    apr: 20,
    carriedBalance: 10000,
    lateFeeAmount: 0,
    lateCountPerYear: 0,
    foreignSpendPerYear: 0,
    forexMarkupPct: 0,
    cashAdvanceAmount: 0,
    cashAdvanceFeePct: 0,
    taxPct: 0,
    taxAppliesToInterest: false,
    payOnlyMinimum: false,
    rewardsPct: 0,
    rewardsValueFactor: 1,
  };
  for (const delta of [0.25, 0.5, 1, 2]) {
    const sc = calculateAprScenario(base, delta);
    const expectedChange = 10000 * (delta / 100);
    assert(near(sc.yearlyInterestChange, expectedChange, 0.01));
  }
  assert.equal(
    isRateDisplayable(
      { value: 'TODO', checkedOn: '2026-12-20' },
      new Date('2026-12-20T00:00:00Z'),
    ),
    false,
  );
  assert.equal(
    isRateDisplayable(
      { value: '6.00%', checkedOn: '2026-01-01' },
      new Date('2026-12-20T00:00:00Z'),
    ),
    false,
  );
  assert.equal(
    isRateDisplayable(
      { value: '6.00%', checkedOn: '2026-12-04' },
      new Date('2026-12-20T00:00:00Z'),
    ),
    true,
  );
  results.groups['1d_rate_context'] = { status: 'PASS' };
}

console.log(JSON.stringify(results, null, 2));
