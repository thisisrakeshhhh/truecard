export function formatCurrency(
  amount: number,
  locale = 'en-US',
  currencyCode = 'USD',
  maximumFractionDigits = 0,
): string {
  if (!Number.isFinite(amount)) {
    return '—';
  }
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currencyCode,
    maximumFractionDigits,
  }).format(amount);
}

export function formatNumber(amount: number, maximumFractionDigits = 2): string {
  if (!Number.isFinite(amount)) {
    return '—';
  }
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits,
  }).format(amount);
}
