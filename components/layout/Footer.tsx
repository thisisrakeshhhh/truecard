import { CreditCard } from 'lucide-react';
import Link from 'next/link';
import { COUNTRY_LIST } from '@/data/countries';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200/70 bg-white/60 backdrop-blur-md dark:border-slate-800/70 dark:bg-slate-950/60">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-violet-600 text-white">
                <CreditCard className="h-4 w-4" />
              </span>
              <span className="text-base font-bold text-slate-900 dark:text-white">
                True<span className="text-teal-500 dark:text-teal-400">Card</span>
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Independent credit card cost &amp; payoff calculators. All math runs locally in your browser—no sign-ups, no data collection, no bank affiliate bias.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-500">
              Last updated: December 9, 2026
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Calculators
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>
                <Link href="/calculator" className="hover:text-teal-500">
                  True Cost Calculator
                </Link>
              </li>
              <li>
                <Link href="/payoff" className="hover:text-teal-500">
                  Credit Card Payoff Calculator
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Country Editions
            </h3>
            <ul className="grid grid-cols-2 gap-2 text-sm text-slate-600 dark:text-slate-300">
              {COUNTRY_LIST.map((c) => (
                <li key={c.code}>
                  <Link href={`/${c.slug}`} className="hover:text-teal-500">
                    {c.shortName} ({c.currency.code})
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Trust &amp; Legal
            </h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>
                <Link href="/about" className="hover:text-teal-500">
                  About &amp; Methodology
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-teal-500">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-teal-500">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-teal-500">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link href="/disclaimer" className="hover:text-teal-500">
                  Financial Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200/70 pt-6 text-center text-xs text-slate-500 dark:border-slate-800/70 dark:text-slate-500">
          © 2026 TrueCard. Educational estimates only — verify exact terms in your cardholder agreement.
        </div>
      </div>
    </footer>
  );
}
