import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { LAST_UPDATED, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Financial Disclaimer — TrueCard',
  description:
    'Important financial disclaimer for TrueCard credit card cost and debt payoff calculators.',
  alternates: { canonical: `${SITE_URL}/disclaimer` },
  openGraph: { url: `${SITE_URL}/disclaimer` },
};

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ label: 'Financial Disclaimer' }]} />

      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Financial Disclaimer
      </h1>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Last updated: {LAST_UPDATED}
      </p>

      <Card className="mt-8 space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <p>
          TrueCard is an independent educational tool, not a licensed
          financial advisor, credit counselor, tax professional, or lender.
        </p>
        <p>
          Calculator outputs are mathematical approximations based on the inputs
          you provide. Actual credit card interest depends on daily average
          balance compounding, grace period loss rules, minimum fee floors, and
          issuer-specific billing cycles. Always review your official
          cardholder agreement or consult a qualified advisor before making
          borrowing or repayment decisions.
        </p>
      </Card>
    </div>
  );
}
