import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { SITE_NAME } from '@/lib/brand';
import { LAST_UPDATED, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: `Editorial Policy — ${SITE_NAME}`,
  description:
    `How ${SITE_NAME} researches, checks, and updates credit card fee calculators, central bank policy rate references, and educational guides.`,
  alternates: { canonical: `${SITE_URL}/editorial-policy` },
  openGraph: { url: `${SITE_URL}/editorial-policy` },
};

export default function EditorialPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: 'Editorial Policy' }]} />

      <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] dark:text-white">
        Editorial Policy
      </h1>
      <p className="mt-2 text-xs text-[#5C544B] dark:text-white/70">
        Last reviewed: {LAST_UPDATED}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#524B43] dark:text-white/75">
        <Card>
          <h2 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
            Who Writes &amp; Maintains {SITE_NAME}
          </h2>
          <p className="mt-2">
            {SITE_NAME} is published as an independent educational resource focused
            on credit card fees, interest math, and payoff scenarios. We are not
            a bank, lender, broker, credit bureau, or regulator, and we have no
            affiliation with any bank or financial regulator.
          </p>
        </Card>

        <Card>
          <h2 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
            Scope: Education Only (No Investment Advice)
          </h2>
          <p className="mt-2">
            Our content is limited to general education on credit card costs,
            interest calculations, and repayment mechanics. We do not provide
            personalized financial, legal, tax, or investment advice, and we do
            not recommend specific credit cards, stocks, mutual funds, or
            regulated products (including under SEBI in India or the FCA in the
            UK).
          </p>
        </Card>

        <Card>
          <h2 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
            Fact-Checking &amp; Update Cadence
          </h2>
          <ul className="mt-2 list-disc space-y-2 pl-5">
            <li>
              Every calculator formula is covered by automated unit tests before
              publication.
            </li>
            <li>
              Where a specific primary document URL has not been confirmed, we
              label figures as typical market ranges or mark them pending review
              rather than claiming official status.
            </li>
            <li>
              Central bank policy rate references display a{' '}
              <strong>Checked on</strong> date and hide stale numbers older than
              45 days.
            </li>
            <li>
              Errors reported by readers are reviewed and logged on our{' '}
              <Link
                href="/corrections"
                className="font-semibold text-[#B03A20] hover:underline dark:text-[#E9876C]"
              >
                Corrections page
              </Link>
              .
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
