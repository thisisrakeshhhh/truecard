export interface ParseAmountResult {
  ok: boolean;
  value: number | null;
  empty?: boolean;
  note: string | null;
  error: string | null;
}

const CURRENCY_PREFIX_RE = /^(?:CA\$|A\$|US\$|AED|CAD|AUD|USD|GBP|INR|[₹$£€¥])\s*/i;
const CURRENCY_SUFFIX_RE = /\s*(?:AED|CAD|AUD|USD|GBP|INR|[₹$£€¥])$/i;

/**
 * Parse a user-entered monetary/percentage string safely.
 * - Normalizes Unicode NFKC (e.g. full-width digits/punctuation).
 * - Rejects negatives, scientific notation (exponents), Infinity, NaN, and malformed text.
 * - Treats unambiguous decimal commas (e.g. "1,5", "1.234,56") as decimal points and
 *   returns a "Reading X as Y" note so users see the interpretation.
 */
export function parseAmount(rawInput: string): ParseAmountResult {
  const nfkc = rawInput.normalize('NFKC').trim();
  const stripped = nfkc
    .replace(CURRENCY_PREFIX_RE, '')
    .replace(CURRENCY_SUFFIX_RE, '')
    .trim();

  if (stripped === '') {
    return { ok: true, value: 0, empty: true, note: null, error: null };
  }

  if (/^(?:[+-]?infinity|nan)$/i.test(stripped)) {
    return {
      ok: false,
      value: null,
      note: null,
      error: 'Infinity and NaN are not valid numbers.',
    };
  }

  if (stripped.startsWith('-')) {
    return {
      ok: false,
      value: null,
      note: null,
      error: 'Negative numbers are not allowed.',
    };
  }

  if (/\d\s*[eE][+-]?\d/.test(stripped) || /^[eE][+-]?\d+$/.test(stripped)) {
    return {
      ok: false,
      value: null,
      note: null,
      error: 'Scientific notation is not supported. Enter a plain number.',
    };
  }

  // Allow optional space-separated thousands only when cleanly grouped (e.g. "1 000" or "1 234.56")
  let normalized = stripped;
  if (/\s/.test(normalized)) {
    if (/^\d{1,3}(?: \d{3})+(?:[.,]\d+)?$/.test(normalized)) {
      normalized = normalized.replace(/ /g, '');
    } else {
      return {
        ok: false,
        value: null,
        note: null,
        error: 'Enter a valid number without stray spaces.',
      };
    }
  }

  const hasComma = normalized.includes(',');
  const hasDot = normalized.includes('.');

  if (hasComma && hasDot) {
    const lastComma = normalized.lastIndexOf(',');
    const lastDot = normalized.lastIndexOf('.');
    if (lastDot > lastComma) {
      // US/UK/IN thousands commas + decimal dot: e.g. 1,234.56 or 1,50,000.50
      if (!/^\d{1,3}(?:,\d{2,3})+\.(?:\d+)?$/.test(normalized) && !/^\d+(?:,\d{3})+\.\d*$/.test(normalized)) {
        return { ok: false, value: null, note: null, error: 'Enter a valid number.' };
      }
      const num = Number(normalized.replace(/,/g, ''));
      if (!Number.isFinite(num)) {
        return { ok: false, value: null, note: null, error: 'Number is too large.' };
      }
      return { ok: true, value: num, note: null, error: null };
    } else {
      // European dot thousands + decimal comma: e.g. 1.234,56
      if (!/^\d{1,3}(?:\.\d{3})+,\d+$/.test(normalized)) {
        return { ok: false, value: null, note: null, error: 'Enter a valid number.' };
      }
      const asDot = normalized.replace(/\./g, '').replace(',', '.');
      const num = Number(asDot);
      if (!Number.isFinite(num)) {
        return { ok: false, value: null, note: null, error: 'Number is too large.' };
      }
      return {
        ok: true,
        value: num,
        note: `Reading ${stripped} as ${asDot}`,
        error: null,
      };
    }
  }

  if (hasComma) {
    // Check US/IN thousands grouping: 1,234 or 1,234,567 or 1,50,000
    const isUsThousands = /^\d{1,3}(?:,\d{3})+$/.test(normalized);
    const isInThousands = /^\d{1,2}(?:,\d{2})+,\d{3}$/.test(normalized);
    if (isUsThousands || isInThousands) {
      const num = Number(normalized.replace(/,/g, ''));
      if (!Number.isFinite(num)) {
        return { ok: false, value: null, note: null, error: 'Number is too large.' };
      }
      return { ok: true, value: num, note: null, error: null };
    }

    // Single comma as decimal: e.g. "1,5" or "12,34" or "1,2345"
    if (/^\d+,\d+$/.test(normalized)) {
      const asDot = normalized.replace(',', '.');
      const num = Number(asDot);
      if (!Number.isFinite(num)) {
        return { ok: false, value: null, note: null, error: 'Number is too large.' };
      }
      return {
        ok: true,
        value: num,
        note: `Reading ${stripped} as ${asDot}`,
        error: null,
      };
    }

    return { ok: false, value: null, note: null, error: 'Enter a valid number.' };
  }

  // Plain digits / optional single dot
  if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) {
    return { ok: false, value: null, note: null, error: 'Enter a valid number.' };
  }

  const num = Number(normalized);
  if (!Number.isFinite(num)) {
    return { ok: false, value: null, note: null, error: 'Number is too large.' };
  }
  return { ok: true, value: num, note: null, error: null };
}
