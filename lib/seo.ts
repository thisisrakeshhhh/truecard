import { CONTACT_EMAIL, SITE_URL } from './brand';

export { CONTACT_EMAIL, SITE_URL };

export const LAST_UPDATED = 'December 12, 2026';
export const LAST_UPDATED_ISO = '2026-12-12';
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
