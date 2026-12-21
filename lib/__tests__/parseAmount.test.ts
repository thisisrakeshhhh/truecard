import { describe, expect, it } from 'vitest';
import { parseAmount } from '../parseAmount';

describe('parseAmount', () => {
  const table: Array<{
    input: string;
    ok: boolean;
    value?: number;
    hasNote?: boolean;
  }> = [
    { input: '', ok: true, value: 0 },
    { input: '   ', ok: true, value: 0 },
    { input: '0', ok: true, value: 0 },
    { input: '-500', ok: false },
    { input: '1,234.56', ok: true, value: 1234.56, hasNote: false },
    { input: '1,50,000', ok: true, value: 150000, hasNote: false },
    { input: '1.234,56', ok: true, value: 1234.56, hasNote: true },
    { input: '1,5', ok: true, value: 1.5, hasNote: true },
    { input: 'abc', ok: false },
    { input: '1e5', ok: false },
    { input: '1e99', ok: false },
    { input: '₹5000', ok: true, value: 5000, hasNote: false },
    { input: 'Infinity', ok: false },
    { input: 'NaN', ok: false },
    { input: '5000.', ok: true, value: 5000, hasNote: false },
    { input: '.5', ok: true, value: 0.5, hasNote: false },
    { input: '12..34', ok: false },
    { input: '1 000', ok: true, value: 1000, hasNote: false },
    { input: '１２３４．５', ok: true, value: 1234.5, hasNote: false },
    { input: '１，５', ok: true, value: 1.5, hasNote: true },
  ];

  it.each(table)('parses "$input" -> ok=$ok', ({ input, ok, value, hasNote }) => {
    const res = parseAmount(input);
    expect(res.ok).toBe(ok);
    if (ok) {
      expect(res.value).toBe(value);
      if (hasNote) {
        expect(res.note).toMatch(/^Reading .+ as /);
      } else {
        expect(res.note).toBeNull();
      }
    } else {
      expect(res.error).toBeTruthy();
      expect(res.value).toBeNull();
    }
  });

  it('never returns NaN, Infinity, negative, or -0 across 1,000 seeded fuzz strings', () => {
    const alphabet = '0123456789., -eE$₹abcInfinityNaN１２３，．';
    let seed = 1337;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 1000; i++) {
      const len = Math.floor(rand() * 14);
      let s = '';
      for (let j = 0; j < len; j++) {
        s += alphabet[Math.floor(rand() * alphabet.length)];
      }
      const res = parseAmount(s);
      if (res.ok) {
        expect(res.value).not.toBeNull();
        expect(Number.isFinite(res.value!)).toBe(true);
        expect(res.value!).toBeGreaterThanOrEqual(0);
        expect(Object.is(res.value, -0)).toBe(false);
      } else {
        expect(res.value).toBeNull();
        expect(typeof res.error).toBe('string');
      }
    }
  });
});
