import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { SITE_NAME } from '@/lib/brand';
import { LAST_UPDATED, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: `Financial Disclaimer — ${SITE_NAME}`,
  description:
    `Important financial disclaimer for ${SITE_NAME} credit card cost and debt payoff calculators.`,
  alternates: { canonical: `${SITE_URL}/disclaimer` },
  openGraph: { url: `${SITE_URL}/disclaimer` },
};

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: 'Financial Disclaimer' }]} />

      <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] dark:text-white">
        Financial Disclaimer
      </h1>
      <p className="mt-2 text-xs text-[#5C544B] dark:text-white/70">
        Last reviewed: {LAST_UPDATED}
      </p>

      <Card className="mt-8 space-y-4 text-sm leading-relaxed text-[#524B43] dark:text-white/75">
        <p>
          <strong>Educational purpose only:</strong> {SITE_NAME} is an independent
          educational resource designed to illustrate credit card fee and
          interest math. Nothing on this site constitutes financial, legal, tax,
          or investment advice.
        </p>
        <p>
          <strong>Not a lender, bank, or broker:</strong> {SITE_NAME} does not
          issue credit cards, offer loans, broker financial products, or act as
          a licensed financial advisor. We have <strong>no affiliation</strong>{' '}
          with any bank, card network, credit bureau, or government regulator.
        </p>
        <p>
          <strong>Figures may be outdated or approximate:</strong> Calculator
          outputs and market ranges are mathematical estimates based on the
          inputs you enter. Actual card charges depend on daily average balance
          compounding, grace period loss rules, minimum fee floors, and your
          issuer’s specific terms (e.g. MITC / Key Fact Statement, Summary Box,
          or cardholder agreement). Always verify exact terms directly with your
          issuer before making borrowing or repayment decisions.
        </p>
        <p>
          Spotted an inaccuracy? Please visit our{' '}
          <Link
            href="/corrections"
            className="font-semibold text-[#B03A20] hover:underline dark:text-[#E9876C]"
          >
            Corrections &amp; Report an Error page
          </Link>
          .
        </p>
      </Card>
    </div>
  );
}
