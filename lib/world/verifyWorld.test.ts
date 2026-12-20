import { describe, expect, it } from 'vitest';
import {
  applyClaimDecision,
  assertLocalOnlyEnv,
  canMarkPublishable,
  updateMatchingCountryText,
} from '../../scripts/verify-world.mjs';

const sampleClaim = {
  id: 'in-1',
  claim: 'Original claim text.',
  sourceUrl: 'https://www.rbi.org.in/Scripts/BS_ViewMasDirections.aspx?id=12300',
  sourceSection: 'Applicability',
  language: 'en',
  verified: false,
  checkedOn: null,
};

describe('verify-world CLI helpers', () => {
  it('refuses to run in CI or production environments', () => {
    expect(() =>
      assertLocalOnlyEnv({ NODE_ENV: 'development', CI: 'true' }),
    ).toThrow(/local-only/i);
    expect(() =>
      assertLocalOnlyEnv({ NODE_ENV: 'development', GITHUB_ACTIONS: 'true' }),
    ).toThrow(/local-only/i);
    expect(() =>
      assertLocalOnlyEnv({ NODE_ENV: 'development', CF_PAGES: '1' }),
    ).toThrow(/local-only/i);
    expect(() =>
      assertLocalOnlyEnv({ NODE_ENV: 'development', VERCEL: '1' }),
    ).toThrow(/local-only/i);
    expect(() => assertLocalOnlyEnv({ NODE_ENV: 'production' })).toThrow(
      /local-only/i,
    );
    expect(() => assertLocalOnlyEnv({ NODE_ENV: 'development' })).not.toThrow();
  });

  it('handles y (supports), n (rejected), e (edit), u (URL), and s (skip)', () => {
    const accepted = applyClaimDecision(sampleClaim, 'y', {
      todayIso: '2026-12-19',
    });
    expect(accepted.verified).toBe(true);
    expect(accepted.checkedOn).toBe('2026-12-19');

    const rejected = applyClaimDecision(accepted, 'n');
    expect(rejected.verified).toBe(false);
    expect(rejected.checkedOn).toBeNull();
    expect(rejected.note).toBe('rejected');

    const edited = applyClaimDecision(sampleClaim, 'e', {
      newText: 'Corrected claim text.',
    });
    expect(edited.claim).toBe('Corrected claim text.');
    expect(edited.verified).toBe(false);
    expect(edited.checkedOn).toBeNull();

    const updatedUrl = applyClaimDecision(sampleClaim, 'u', {
      newUrl: 'https://www.rbi.org.in/Scripts/FAQView.aspx?Id=157',
      newSection: 'Updated FAQ Section',
    });
    expect(updatedUrl.sourceUrl).toBe(
      'https://www.rbi.org.in/Scripts/FAQView.aspx?Id=157',
    );
    expect(updatedUrl.sourceSection).toBe('Updated FAQ Section');
    expect(updatedUrl.verified).toBe(false);

    const skipped = applyClaimDecision(sampleClaim, 's');
    expect(skipped).toEqual(sampleClaim);
  });

  it('updates matching text in country JSON when a claim is edited', () => {
    const country = {
      consumerProtections: [
        { topic: 'Rule', summary: 'Old summary', claimId: 'in-1' },
      ],
      pricingNote: { summary: 'Old pricing', claimId: 'in-1' },
      faqs: [{ question: 'Q?', answer: 'Old answer', claimId: 'in-1' }],
    };

    const { data, updatedCount } = updateMatchingCountryText(
      country,
      'in-1',
      'New verified summary',
    );
    expect(updatedCount).toBe(3);
    expect(data.consumerProtections[0].summary).toBe('New verified summary');
    expect(data.pricingNote.summary).toBe('New verified summary');
    expect(data.faqs[0].answer).toBe('New verified summary');
  });

  it('refuses to mark a country publishable unless every claim is verified and not rejected', () => {
    expect(canMarkPublishable([])).toBe(false);
    expect(
      canMarkPublishable([
        { ...sampleClaim, verified: true, checkedOn: '2026-12-19' },
        { ...sampleClaim, id: 'in-2', verified: false },
      ]),
    ).toBe(false);
    expect(
      canMarkPublishable([
        {
          ...sampleClaim,
          verified: true,
          checkedOn: '2026-12-19',
          note: 'rejected',
        },
      ]),
    ).toBe(false);
    expect(
      canMarkPublishable([
        { ...sampleClaim, verified: true, checkedOn: '2026-12-19' },
      ]),
    ).toBe(true);
  });
});
