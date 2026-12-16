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
