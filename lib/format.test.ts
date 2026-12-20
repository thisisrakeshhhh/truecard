import { describe, expect, it } from 'vitest';
import { COUNTRY_LIST } from '@/data/countries';
import { formatCountryCurrencyLabel } from './format';

describe('formatCountryCurrencyLabel', () => {
  it('formats all six Country Editions cleanly without empty parens or repeated codes', () => {
    expect(COUNTRY_LIST).toHaveLength(6);

    const labels = COUNTRY_LIST.map((c) => ({
      code: c.currency.code,
      label: formatCountryCurrencyLabel(c.currency.code, c.currency.symbol),
      cardText: `Pre-loaded with ${formatCountryCurrencyLabel(c.currency.code, c.currency.symbol)} and editable example defaults for APR, late fees, and forex.`,
    }));

    for (const item of labels) {
      expect(item.cardText).not.toContain('()');
      expect(item.cardText).not.toContain('( )');
      expect(item.cardText).not.toMatch(/\(\s+|\s+\)/);
      expect(item.label).not.toMatch(
        new RegExp(`\\b${item.code}\\s*\\(\\s*${item.code}\\s*\\)`, 'i'),
      );
    }

    expect(
      formatCountryCurrencyLabel('USD', '$'),
    ).toBe('US Dollar ($)');
    expect(
      formatCountryCurrencyLabel('AED', 'AED '),
    ).toBe('United Arab Emirates Dirham (AED)');
  });
});
