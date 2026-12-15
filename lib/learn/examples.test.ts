import { describe, expect, it } from 'vitest';
import examplesJson from '@/data/learn/examples.json';
import {
  buildAllExamples,
  computeDailyInterestIllustration,
  computeMonth2MinDueIllustration,
} from '@/scripts/generate-examples';

describe('learn examples.json integrity', () => {
  it('matches recomputed /lib/calc and monthlyRate engine outputs exactly', () => {
    const recomputed = buildAllExamples();
    expect(Object.keys(examplesJson).sort()).toEqual(
      Object.keys(recomputed).sort(),
    );
    for (const key of Object.keys(recomputed)) {
      expect(examplesJson[key as keyof typeof examplesJson]).toEqual(
        recomputed[key],
      );
    }
  });

  it('recomputes the India minimum-amount-due daily interest illustration with exact paise rounding', () => {
    const result = computeDailyInterestIllustration({
      carriedBalance: 15000,
      purchaseAmount: 10000,
      purchaseDay: 5,
      cycleDays: 30,
      monthlyRatePct: 3.5,
      gstPct: 18,
    });

    expect(result.simpleAnnualRatePct).toBe(42);
    expect(result.purchaseDays).toBe(26);
    expect(result.dailyRatePct).toBe(0.1151);
    expect(result.carriedInterest).toBe(517.81);
    expect(result.purchaseInterest).toBe(299.18);
    expect(result.totalInterest).toBe(816.99);
    expect(result.gstAmount).toBe(147.06);
    expect(result.totalWithGst).toBe(964.05);

    const savedRaw = examplesJson['minimum-amount-due-interest-india'].raw;
    expect(savedRaw.carriedInterest).toBe(517.81);
    expect(savedRaw.purchaseInterest).toBe(299.18);
    expect(savedRaw.totalInterest).toBe(816.99);
    expect(savedRaw.gstAmount).toBe(147.06);
    expect(savedRaw.totalWithGst).toBe(964.05);

    // Month 2 after published-method minimum due (100% interest + 100% GST + 2% principal)
    const month2 = computeMonth2MinDueIllustration({
      month1: result,
      principalPct: 2,
    });

    expect(month2.outstandingPrincipal).toBe(25000);
    expect(month2.principalPaid).toBe(500);
    expect(month2.minimumDue).toBe(1464.05);
    expect(month2.principalSharePct).toBe(34.15);
    expect(month2.remainingPrincipal).toBe(24500);
    expect(month2.month2Interest).toBe(845.75);
    expect(month2.month2Gst).toBe(152.24);
    expect(month2.month2TotalWithGst).toBe(997.99);
    expect(month2.twoMonthInterestAndGst).toBe(1962.04);

    const savedMonth2Raw = examplesJson['minimum-amount-due-month-2-india'].raw;
    expect(savedMonth2Raw.outstandingPrincipal).toBe(25000);
    expect(savedMonth2Raw.principalPaid).toBe(500);
    expect(savedMonth2Raw.minimumDue).toBe(1464.05);
    expect(savedMonth2Raw.principalSharePct).toBe(34.15);
    expect(savedMonth2Raw.remainingPrincipal).toBe(24500);
    expect(savedMonth2Raw.month2Interest).toBe(845.75);
    expect(savedMonth2Raw.month2Gst).toBe(152.24);
    expect(savedMonth2Raw.month2TotalWithGst).toBe(997.99);
    expect(savedMonth2Raw.twoMonthInterestAndGst).toBe(1962.04);
  });
});
