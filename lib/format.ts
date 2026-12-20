const currencyFormatters = new Map<string, Intl.NumberFormat>();
const numberFormatters = new Map<number, Intl.NumberFormat>();

export function formatCurrency(
  amount: number,
  locale = 'en-US',
  currencyCode = 'USD',
  maximumFractionDigits = 0,
): string {
  if (!Number.isFinite(amount)) {
    return '—';
  }
  const key = `${locale}|${currencyCode}|${maximumFractionDigits}`;
  let formatter = currencyFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currencyCode,
      maximumFractionDigits,
    });
    currencyFormatters.set(key, formatter);
  }
  return formatter.format(amount);
}

const currencyDisplayNames =
  typeof Intl !== 'undefined' && typeof Intl.DisplayNames === 'function'
    ? new Intl.DisplayNames(['en'], { type: 'currency' })
    : null;

export function formatCountryCurrencyLabel(
  currencyCode: string,
  symbol?: string,
): string {
  const code = currencyCode.trim().toUpperCase();
  const displayName = currencyDisplayNames?.of(code) ?? code;
  const trimmedSymbol = (symbol ?? '').trim();

  if (!trimmedSymbol || trimmedSymbol.toUpperCase() === code) {
    return `${displayName} (${code})`;
  }
  return `${displayName} (${trimmedSymbol})`;
}

export function formatNumber(amount: number, maximumFractionDigits = 2): string {
  if (!Number.isFinite(amount)) {
    return '—';
  }
  let formatter = numberFormatters.get(maximumFractionDigits);
  if (!formatter) {
    formatter = new Intl.NumberFormat('en-US', {
      maximumFractionDigits,
    });
    numberFormatters.set(maximumFractionDigits, formatter);
  }
  return formatter.format(amount);
}
