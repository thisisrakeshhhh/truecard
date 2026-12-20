import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { SITE_NAME } from '@/lib/brand';
import { LAST_UPDATED, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: `Terms of Use — ${SITE_NAME}`,
  description:
    `Terms of use governing access to ${SITE_NAME}’s free credit card true cost and payoff calculators.`,
  alternates: { canonical: `${SITE_URL}/terms` },
  openGraph: { url: `${SITE_URL}/terms` },
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-8 sm:py-12">
      <Breadcrumbs items={[{ label: 'Terms of Use' }]} />

      <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] dark:text-white">
        Terms of Use
      </h1>
      <p className="mt-2 text-xs text-[#5C544B] dark:text-white/70">
        Last reviewed: {LAST_UPDATED}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#524B43] dark:text-white/75">
        <Card>
          <h2 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
            1. Educational Use &amp; No Affiliation
          </h2>
          <p className="mt-2">
            By accessing {SITE_NAME}, you agree to use our calculators and guides
            for personal, educational purposes only. {SITE_NAME} is not a lender,
            bank, or broker and is not affiliated with any bank, card issuer, or
            regulator. Content is not financial, legal, or tax advice.
          </p>
        </Card>

        <Card>
          <h2 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
            2. Accuracy &amp; Limitation of Liability
          </h2>
          <p className="mt-2">
            While we monitor typical market ranges, credit card fees and
            regulatory rules change frequently and figures may be outdated. To
            the fullest extent permitted by applicable law, {SITE_NAME} and its
            operators provide the site “as is” without warranties of any kind
            and shall not be liable for any direct, indirect, incidental, or
            consequential loss arising from your use of, or reliance on, any
            calculator output or article.
          </p>
        </Card>

        <Card>
          <h2 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
            3. Governing Law
          </h2>
          {process.env.LEGAL_REVIEWED === 'true' ? (
            <p className="mt-2">
              These Terms are governed by the applicable laws of our operating
              jurisdiction, without regard to conflict-of-law principles.
            </p>
          ) : (
            <p className="mt-2">Governing law: see our disclaimer.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
