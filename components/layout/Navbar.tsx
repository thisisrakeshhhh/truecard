'use client';

import { CreditCard, Globe, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { COUNTRY_LIST } from '@/data/countries';
import { ThemeToggle } from './ThemeToggle';

const navLinks = [
  { href: '/calculator', label: 'True Cost Calculator' },
  { href: '/payoff', label: 'Payoff Calculator' },
  { href: '/about', label: 'Methodology' },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl dark:border-slate-800/70 dark:bg-slate-950/75">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-violet-600 text-white shadow-md shadow-teal-500/20 transition-transform group-hover:scale-105">
            <CreditCard className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            True<span className="text-teal-500 dark:text-teal-400">Card</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-teal-500/10 text-teal-600 dark:bg-teal-400/15 dark:text-teal-300'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-white'
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div className="ml-2 flex items-center gap-1 border-l border-slate-200 pl-3 dark:border-slate-800">
            <Globe className="mr-1 h-3.5 w-3.5 text-slate-400" />
            {COUNTRY_LIST.map((c) => {
              const active = pathname === `/${c.slug}`;
              return (
                <Link
                  key={c.code}
                  href={`/${c.slug}`}
                  title={`${c.name} Credit Card Calculator`}
                  className={`rounded-lg px-2 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-violet-500/15 text-violet-600 dark:text-violet-300'
                      : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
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
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-700 md:hidden dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-200 cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200/70 bg-white/95 px-4 py-4 md:hidden dark:border-slate-800/70 dark:bg-slate-950/95">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <div className="mt-3 border-t border-slate-200 pt-3 dark:border-slate-800">
            <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Country Editions
            </p>
            <div className="grid grid-cols-3 gap-2">
              {COUNTRY_LIST.map((c) => (
                <Link
                  key={c.code}
                  href={`/${c.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-slate-200/80 px-3 py-2 text-center text-xs font-semibold text-slate-700 hover:border-teal-400 dark:border-slate-800 dark:text-slate-200"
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
