import { CreditCard } from 'lucide-react';
import Link from 'next/link';
import { COUNTRY_LIST } from '@/data/countries';
import { SITE_NAME } from '@/lib/brand';

export function Footer({
  showLearn = false,
  showRegulators = false,
}: {
  showLearn?: boolean;
  showRegulators?: boolean;
}) {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#16130F] text-white">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex min-h-[44px] items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C2462A] text-white">
                <CreditCard className="h-4 w-4" />
              </span>
              <span className="font-display text-base font-semibold text-white">
                {SITE_NAME}
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-white/75">
              Independent credit card cost &amp; payoff calculators. Your calculator inputs never leave your browser.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/45">
              Calculators
            </h3>
            <ul className="space-y-0.5 text-sm text-white/75">
              <li>
                <Link href="/calculator" className="inline-flex min-h-[44px] items-center hover:text-white">
                  True Cost Calculator
                </Link>
              </li>
              <li>
                <Link href="/payoff" className="inline-flex min-h-[44px] items-center hover:text-white">
                  Credit Card Payoff Calculator
                </Link>
              </li>
              <li>
                <Link href="/flow" className="inline-flex min-h-[44px] items-center hover:text-white">
                  Money Flow Map
                </Link>
              </li>
              {showLearn && (
                <li>
                  <Link href="/learn" className="inline-flex min-h-[44px] items-center hover:text-white">
                    Learn Guides
                  </Link>
                </li>
              )}
              {showRegulators && (
                <li>
                  <Link href="/regulators" className="inline-flex min-h-[44px] items-center hover:text-white">
                    World Regulators Hub
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/45">
              Country Editions
            </h3>
            <ul className="grid grid-cols-2 gap-x-2 gap-y-0.5 text-sm text-white/75">
              {COUNTRY_LIST.map((c) => (
                <li key={c.code}>
                  <Link href={`/${c.slug}`} className="inline-flex min-h-[44px] items-center hover:text-white">
                    {c.shortName} ({c.currency.code})
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/45">
              Trust &amp; Legal
            </h3>
            <ul className="space-y-0.5 text-sm text-white/75">
              <li>
                <Link href="/about" className="inline-flex min-h-[44px] items-center hover:text-white">
                  About &amp; Methodology
                </Link>
              </li>
              <li>
                <Link href="/editorial-policy" className="inline-flex min-h-[44px] items-center hover:text-white">
                  Editorial Policy
                </Link>
              </li>
              <li>
                <Link href="/corrections" className="inline-flex min-h-[44px] items-center hover:text-white">
                  Corrections &amp; Report an Error
                </Link>
              </li>
              <li>
                <Link href="/contact" className="inline-flex min-h-[44px] items-center hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="inline-flex min-h-[44px] items-center hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="inline-flex min-h-[44px] items-center hover:text-white">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="inline-flex min-h-[44px] items-center hover:text-white">
                  Financial Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-center text-xs text-white/70">
          © 2026 {SITE_NAME}. Educational estimates only — verify exact terms in your cardholder agreement.
        </div>
      </div>
    </footer>
  );
}
