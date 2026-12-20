'use client';

import { CreditCard, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { COUNTRY_LIST } from '@/data/countries';
import { SITE_NAME } from '@/lib/brand';
import { ThemeToggle } from './ThemeToggle';

const baseNavLinks = [
  { href: '/calculator', label: 'True Cost' },
  { href: '/payoff', label: 'Payoff' },
  { href: '/flow', label: 'Money Flow' },
  { href: '/about', label: 'Methodology' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar({
  showLearn = false,
  showRegulators = false,
}: {
  showLearn?: boolean;
  showRegulators?: boolean;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navLinks = [
    ...baseNavLinks.slice(0, 3),
    ...(showLearn ? [{ href: '/learn', label: 'Learn' }] : []),
    ...(showRegulators ? [{ href: '/regulators', label: 'Regulators' }] : []),
    ...baseNavLinks.slice(3),
  ];

  return (
    <header className="sticky top-0 z-40 px-3 pt-2.5 sm:px-4 sm:pt-3">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full bg-[#16130F] py-1.5 pl-3 pr-1.5 text-white shadow-lg shadow-black/15 ring-1 ring-white/10 sm:gap-4 sm:bg-[#16130F]/95 sm:py-2 sm:pl-4 sm:pr-2 sm:backdrop-blur">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C2462A] text-white transition-transform group-hover:scale-105">
            <CreditCard className="h-4 w-4" />
          </span>
          <span className="font-display text-base font-semibold tracking-tight text-white">
            {SITE_NAME}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
                  active
                    ? 'bg-white/15 font-medium text-white'
                    : 'text-white/80 hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div className="ml-2 flex items-center gap-0.5 border-l border-white/15 pl-3">
            {COUNTRY_LIST.map((c) => {
              const active = pathname === `/${c.slug}`;
              return (
                <Link
                  key={c.code}
                  href={`/${c.slug}`}
                  title={`${c.name} Credit Card Calculator`}
                  className={`rounded-full px-2 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#B03A20] text-white'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {c.badge}
                </Link>
              );
            })}
          </div>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/calculator"
            className="hidden min-h-[44px] items-center rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#16130F] transition-colors hover:bg-white/90 sm:inline-flex"
          >
            Calculate
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="mx-auto mt-2 max-h-[calc(100dvh-5.5rem)] max-w-6xl overflow-y-auto rounded-3xl bg-[#16130F] p-4 text-white shadow-xl ring-1 ring-white/15 lg:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[44px] items-center rounded-xl px-3 py-2 text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-3 border-t border-white/10 pt-3">
            <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-white/60">
              Country Editions
            </p>
            <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto pb-1">
              {COUNTRY_LIST.map((c) => (
                <Link
                  key={c.code}
                  href={`/${c.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-[44px] shrink-0 snap-start items-center justify-center rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/85 hover:border-[#C2462A] hover:text-white"
                >
                  {c.shortName} ({c.currency.code})
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
