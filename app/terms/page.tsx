import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { LAST_UPDATED, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Terms of Use — TrueCard',
  description:
    'Terms of use governing access to TrueCard’s free credit card true cost and payoff calculators.',
  alternates: { canonical: `${SITE_URL}/terms` },
  openGraph: { url: `${SITE_URL}/terms` },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ label: 'Terms of Use' }]} />

      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Terms of Use
      </h1>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Last updated: {LAST_UPDATED}
      </p>

      <Card className="mt-8 space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <p>
          By accessing TrueCard, you agree to use our calculators and country
          guides for personal, non-commercial educational purposes only.
        </p>
        <p>
          While we monitor typical market ranges from public sources, credit
          card terms change frequently. TrueCard makes no warranties regarding the completeness or accuracy of third-party bank terms and
          is not liable for financial decisions made using these estimates.
        </p>
      </Card>
    </div>
  );
}
