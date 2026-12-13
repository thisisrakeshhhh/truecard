import { describe, expect, it } from 'vitest';
import examplesJson from '@/data/learn/examples.json';
import { buildAllExamples } from '@/scripts/generate-examples';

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
});
