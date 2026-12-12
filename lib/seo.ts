export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  'https://truecard.thisisrakesh21.workers.dev'
).replace(/\/+$/, '');

export const LAST_UPDATED = 'December 12, 2026';
export const LAST_UPDATED_ISO = '2026-12-12';
export const CONTACT_EMAIL =
  process.env.CONTACT_EMAIL ??
  process.env.NEXT_PUBLIC_CONTACT_EMAIL ??
  'thisisrakesh21@gmail.com';
export const DISCLAIMER_ONE_LINE =
  'Educational estimates only — not financial, legal, or tax advice. Verify exact terms with your card issuer.';

export function buildWebApplicationJsonLd({
  name,
  description,
  url,
}: {
  name: string;
  description: string;
  url: string;
}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    description,
    url,
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    dateModified: LAST_UPDATED_ISO,
  };
}

export function buildFaqJsonLd(
  faqs: Array<{ question: string; answer: string }>,
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}
