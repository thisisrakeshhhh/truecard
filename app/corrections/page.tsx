import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { SITE_NAME } from '@/lib/brand';
import { CONTACT_EMAIL, LAST_UPDATED, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: `Corrections & Error Reporting — ${SITE_NAME}`,
  description:
    `Report a factual, formula, or rate error on ${SITE_NAME} and review our corrections log.`,
  alternates: { canonical: `${SITE_URL}/corrections` },
  openGraph: { url: `${SITE_URL}/corrections` },
};

export default function CorrectionsPage() {
  const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `${SITE_NAME} Error Report`,
  )}`;

  return (
    <div className="mx-auto max-w-4xl px-6 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: 'Corrections' }]} />

      <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] dark:text-white">
        Corrections &amp; Report an Error
      </h1>
      <p className="mt-2 text-xs text-[#5C544B] dark:text-white/70">
        Last reviewed: {LAST_UPDATED}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#524B43] dark:text-white/75">
        <Card>
          <h2 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
            Report an Error
          </h2>
          <p className="mt-2">
            If you spot a math issue, an outdated fee or policy rate, or a
            broken source link, email us with the page URL and (if applicable) a
            link to the primary bank or regulator document.
          </p>
          <p className="mt-4">
            <a
              href={mailto}
              className="inline-flex rounded-full bg-[#B03A20] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#96301A]"
            >
              Report an error ({CONTACT_EMAIL})
            </a>
          </p>
        </Card>

        <Card>
          <h2 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
            Recent Corrections Log
          </h2>
          <ul className="mt-3 divide-y divide-[#ECE5DC] text-xs dark:divide-white/10">
            <li className="py-3">
              <strong className="text-[#16130F] dark:text-white">
                2026-12-12:
              </strong>{' '}
              Clarified India and UAE monthly-to-annual interest wording to
              distinguish simple annual APR (e.g. 42%) from monthly-compounded
              effective annual rate (51.1% at 3.5%/mo).
            </li>
            <li className="py-3">
              <strong className="text-[#16130F] dark:text-white">
                2026-12-10:
              </strong>{' '}
              Updated India calculator defaults to apply 18% GST to both fees
              and interest, and replaced “Schumer Box” on the India edition with
              “MITC / Key Fact Statement”.
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
