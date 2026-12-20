import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { CONTACT_EMAIL, SITE_NAME } from '@/lib/brand';
import { LAST_UPDATED, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: `Contact ${SITE_NAME}`,
  description:
    `Get in touch with the ${SITE_NAME} editorial team to report outdated bank fee ranges, suggest a country edition, or ask a question.`,
  alternates: { canonical: `${SITE_URL}/contact` },
  openGraph: { url: `${SITE_URL}/contact` },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ label: 'Contact' }]} />

      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Contact {SITE_NAME}
      </h1>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Last updated: {LAST_UPDATED}
      </p>

      <Card className="mt-8 space-y-4">
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Notice a regulator fee cap change, an outdated APR benchmark, or a
          calculation edge case? We review and update our country datasets
          regularly.
        </p>
        <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-sm dark:border-slate-800 dark:bg-slate-950/50">
          <p className="font-semibold text-slate-900 dark:text-white">
            Editorial &amp; Data Corrections
          </p>
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            Email:{' '}
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-semibold text-[#C2462A] hover:underline dark:text-[#E9876C]"
            >
              {CONTACT_EMAIL}
            </a>
          </p>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Please include a link to the official bank Key Facts Statement or
            central bank notice when requesting a benchmark update.
          </p>
        </div>
      </Card>
    </div>
  );
}
