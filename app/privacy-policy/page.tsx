import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { Card } from '@/components/ui/Card';
import { SITE_NAME } from '@/lib/brand';
import { LAST_UPDATED, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: `Privacy Policy — ${SITE_NAME}`,
  description:
    `${SITE_NAME} runs all credit card calculations locally in your browser. Read how we handle privacy, URL sharing, and advertising cookies.`,
  alternates: { canonical: `${SITE_URL}/privacy-policy` },
  openGraph: { url: `${SITE_URL}/privacy-policy` },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />

      <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        Last updated: {LAST_UPDATED}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        <Card>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            1. Zero Server-Side Financial Data Collection
          </h2>
          <p className="mt-2">
            All credit card fee, balance, APR, and payoff calculations on{' '}
            {SITE_NAME} run 100% locally inside your web browser. We do not
            require registration, and we do not collect, store, or transmit your
            financial inputs to any backend server.
          </p>
        </Card>

        <Card>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            2. Local Theme Preference &amp; Share Links
          </h2>
          <p className="mt-2">
            {SITE_NAME} stores your light/dark mode preference in your browser’s{' '}
            <code className="rounded bg-slate-200/70 px-1 py-0.5 text-xs dark:bg-slate-800">
              localStorage
            </code>
            . When you click “Copy Share Link,” your calculator inputs are
            encoded into the URL query string solely so you can bookmark or
            share that scenario.
          </p>
        </Card>

        <Card>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            3. Advertising &amp; Consent
          </h2>
          {process.env.NEXT_PUBLIC_ADS_ENABLED === 'true' ? (
            <p className="mt-2">
              Advertising is currently enabled. Third-party vendors, including
              Google AdSense, may use cookies or similar identifiers to serve
              ads based on visits to this or other websites, subject to your
              consent choices. You can manage ad personalization via Google’s
              Ads Settings. Your calculator inputs never leave your browser.
            </p>
          ) : (
            <p className="mt-2">
              Advertising is currently disabled (<code>ADS_ENABLED=false</code>),
              so {SITE_NAME} does not serve ad scripts or set advertising cookies.
              If advertising is enabled in the future, a consent banner will
              appear before advertising cookies are used. Your calculator inputs
              never leave your browser.
            </p>
          )}
        </Card>

        <Card>
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            4. Regional Privacy Rights (India DPDP Act &amp; EU/UK GDPR)
          </h2>
          <p className="mt-2">
            Because {SITE_NAME} performs calculations strictly in your browser and
            does not require accounts or collect personal profiles, we do not
            store personal data on our servers. If you email us directly or if
            advertising cookies are later enabled, applicable rights under
            India’s Digital Personal Data Protection (DPDP) Act and the EU/UK
            GDPR (such as access, correction, erasure, or withdrawal of consent)
            apply. Contact us anytime to request deletion of email
            correspondence.
          </p>
        </Card>
      </div>
    </div>
  );
}
