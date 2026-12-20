export const SITE_NAME = 'TrueCard';
export const SITE_TAGLINE = 'Credit Card True Cost & Payoff Calculator';
export const EDITORIAL_AUTHOR = `${SITE_NAME} Editorial`;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  'https://truecard.thisisrakesh21.workers.dev'
).replace(/\/+$/, '');

export const CONTACT_EMAIL =
  process.env.CONTACT_EMAIL ??
  process.env.NEXT_PUBLIC_CONTACT_EMAIL ??
  'thisisrakesh21@gmail.com';
