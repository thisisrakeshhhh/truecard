// Independent fixed-point decimal oracle using BigInt (scale 10^8 for intermediate exactness,
// plus half-up rounding to 2 decimal places). Zero code shared with /lib/calc.

const SCALE = 100_000_000n;

export function toScaled(n) {
  if (!Number.isFinite(n)) return 0n;
  const s = n.toFixed(8);
  const neg = s.startsWith('-');
  const clean = neg ? s.slice(1) : s;
  const [intPart, fracPart = ''] = clean.split('.');
  const padded = (fracPart + '00000000').slice(0, 8);
  const v = BigInt(intPart) * SCALE + BigInt(padded);
  return neg ? -v : v;
}

export function fromScaled(v) {
  return Number(v) / Number(SCALE);
}

export function roundHalfUp(num, decimals = 2) {
  if (!Number.isFinite(num)) return 0;
  const factor = 10 ** decimals;
  const scaled = Math.round((Math.abs(num) + 1e-12) * factor);
  const res = (num < 0 ? -scaled : scaled) / factor;
  return Object.is(res, -0) ? 0 : res;
}

export function oracleTrueCost(inp) {
  const clamp = (v) => (Number.isFinite(v) && v > 0 ? v : 0);
  const ms = clamp(inp.monthlySpend);
  const af = clamp(inp.annualFee);
  const jf = clamp(inp.joiningFee);
  const apr = clamp(inp.apr);
  const cb = clamp(inp.carriedBalance);
  const lf = clamp(inp.lateFeeAmount);
  const lc = clamp(inp.lateCountPerYear);
  const fs = clamp(inp.foreignSpendPerYear);
  const fx = clamp(inp.forexMarkupPct);
  const ca = clamp(inp.cashAdvanceAmount);
  const caf = clamp(inp.cashAdvanceFeePct);
  const tx = clamp(inp.taxPct);
  const rw = clamp(inp.rewardsPct);
  const rvf = clamp(inp.rewardsValueFactor);

  // Scaled BigInt math
  const sYearlySpend = toScaled(ms) * 12n;
  const sApr = toScaled(apr);
  const sRevInt = (toScaled(cb) * sApr) / (100n * SCALE);
  const sNewInt = inp.payOnlyMinimum
    ? ((toScaled(ms) / 2n) * sApr) / (100n * SCALE)
    : 0n;
  const sYearlyInt = sRevInt + sNewInt;

  const sLate = (toScaled(lf) * toScaled(lc)) / SCALE;
  const sForex = (toScaled(fs) * toScaled(fx)) / (100n * SCALE);
  const sCashAdv = (toScaled(ca) * toScaled(caf)) / (100n * SCALE);
  const sFees = toScaled(af) + toScaled(jf) + sLate + sForex + sCashAdv;

  const sTaxBase = inp.taxAppliesToInterest ? sFees + sYearlyInt : sFees;
  const sTax = (sTaxBase * toScaled(tx)) / (100n * SCALE);
  const sGross = sYearlyInt + sFees + sTax;
  const sRewards =
    (((sYearlySpend * toScaled(rw)) / (100n * SCALE)) * toScaled(rvf)) / SCALE;
  const sNet = sGross - sRewards;

  return {
    yearlySpend: fromScaled(sYearlySpend),
    revolvingInterest: fromScaled(sRevInt),
    newPurchaseInterest: fromScaled(sNewInt),
    yearlyInterest: fromScaled(sYearlyInt),
    lateFees: fromScaled(sLate),
    forexMarkup: fromScaled(sForex),
    cashAdvanceFees: fromScaled(sCashAdv),
    feesTotal: fromScaled(sFees),
    tax: fromScaled(sTax),
    totalYearlyCost: fromScaled(sGross),
    rewardsValue: fromScaled(sRewards),
    netCostAfterRewards: fromScaled(sNet),
  };
}

export function oraclePayoff(balance, apr, monthlyPayment) {
  if (balance <= 0) {
    return { neverPaysOff: false, months: 0, totalInterest: 0, totalPaid: 0 };
  }
  if (monthlyPayment <= 0) {
    return { neverPaysOff: true, months: 0, totalInterest: 0, totalPaid: 0 };
  }
  const monthlyRate = apr / 100 / 12;
  const firstInterest = roundHalfUp(balance * monthlyRate, 2);
  if (monthlyPayment <= firstInterest && apr > 0) {
    return { neverPaysOff: true, months: 0, totalInterest: 0, totalPaid: 0 };
  }

  let bal = balance;
  let totalInterest = 0;
  let totalPaid = 0;
  let months = 0;
  while (bal > 0.005 && months < 600) {
    months += 1;
    const interest = roundHalfUp(bal * monthlyRate, 2);
    let payment = monthlyPayment;
    if (bal + interest <= payment) {
      payment = roundHalfUp(bal + interest, 2);
    }
    const principal = roundHalfUp(payment - interest, 2);
    bal = roundHalfUp(Math.max(0, bal - principal), 2);
    totalInterest = roundHalfUp(totalInterest + interest, 2);
    totalPaid = roundHalfUp(totalPaid + payment, 2);
  }
  return {
    neverPaysOff: bal > 0.005,
    months,
    totalInterest,
    totalPaid,
  };
}

export function oracleMonthlyToAnnual(monthlyPct) {
  const simple = monthlyPct * 12;
  const effective = ((1 + monthlyPct / 100) ** 12 - 1) * 100;
  return { simple, effective };
}

export function oracleDailyIndiaExample() {
  const dailyRate = (3.5 * 12) / 100 / 365;
  const m1CarriedInt = roundHalfUp(15000 * dailyRate * 30, 2);
  const m1PurchInt = roundHalfUp(10000 * dailyRate * 26, 2);
  const m1Int = roundHalfUp(m1CarriedInt + m1PurchInt, 2);
  const m1Gst = roundHalfUp(m1Int * 0.18, 2);
  const m1Total = roundHalfUp(m1Int + m1Gst, 2);

  const principal = 25000;
  const minPrincipalPct = roundHalfUp(principal * 0.02, 2);
  const minDue = roundHalfUp(m1Int + m1Gst + minPrincipalPct, 2);
  const remainingPrincipal = roundHalfUp(principal - minPrincipalPct, 2);
  const m2Int = roundHalfUp(remainingPrincipal * dailyRate * 30, 2);
  const m2Gst = roundHalfUp(m2Int * 0.18, 2);
  const m2Total = roundHalfUp(m2Int + m2Gst, 2);
  const principalSharePct = roundHalfUp((minPrincipalPct / minDue) * 100, 2);
  const twoMonthTotal = roundHalfUp(m1Total + m2Total, 2);

  return {
    m1CarriedInt,
    m1PurchInt,
    m1Int,
    m1Gst,
    m1Total,
    minDue,
    remainingPrincipal,
    m2Int,
    m2Gst,
    m2Total,
    principalSharePct,
    twoMonthTotal,
  };
}
