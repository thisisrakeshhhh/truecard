'use client';

import { ArrowUpDown, Search, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import type { WorldCountryData, WorldRegion } from '@/lib/world/types';

const REGIONS: Array<'All' | WorldRegion> = [
  'All',
  'Asia',
  'Europe',
  'Americas',
  'Middle East',
  'Africa',
  'Oceania',
];

type SortField = 'name' | 'centralBank' | 'regulator' | 'complaints' | 'currency';

export function RegulatorsHubClient({
  countries,
}: {
  countries: WorldCountryData[];
}) {
  const [query, setQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<'All' | WorldRegion>('All');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortAsc, setSortAsc] = useState(true);
  const [compareA, setCompareA] = useState<string>(countries[0]?.code ?? '');
  const [compareB, setCompareB] = useState<string>(
    countries[1]?.code ?? countries[0]?.code ?? '',
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return countries.filter((c) => {
      if (selectedRegion !== 'All' && c.region !== selectedRegion) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        c.name,
        c.code,
        c.region,
        c.currency.code,
        c.currency.name,
        c.centralBank.name,
        c.centralBank.abbreviation,
        ...c.consumerCreditRegulators.map((r) => r.name),
        ...c.complaintsBodies.map((b) => b.name),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [countries, query, selectedRegion]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      const getVal = (item: WorldCountryData): string => {
        switch (sortField) {
          case 'centralBank':
            return item.centralBank.name;
          case 'regulator':
            return item.consumerCreditRegulators[0]?.name ?? '';
          case 'complaints':
            return item.complaintsBodies[0]?.name ?? '';
          case 'currency':
            return item.currency.code;
          default:
            return item.name;
        }
      };
      const cmp = getVal(a).localeCompare(getVal(b));
      return sortAsc ? cmp : -cmp;
    });
    return copy;
  }, [filtered, sortField, sortAsc]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const countryA = useMemo(
    () => countries.find((c) => c.code === compareA) ?? countries[0] ?? null,
    [countries, compareA],
  );
  const countryB = useMemo(
    () => countries.find((c) => c.code === compareB) ?? countries[1] ?? countries[0] ?? null,
    [countries, compareB],
  );

  if (countries.length === 0) {
    return (
      <div className="rounded-3xl border border-[#E3DACF] bg-white/80 p-8 text-center backdrop-blur-sm dark:border-white/12 dark:bg-white/[0.04]">
        <ShieldCheck className="mx-auto h-10 w-10 text-[#0D9488] dark:text-[#2DD4BF]" />
        <h2 className="mt-4 font-display text-xl font-semibold text-[#16130F] dark:text-white">
          Country Regulatory Profiles Are Under Review
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-[#524B43] dark:text-white/75">
          Every central bank, consumer-credit regulator, and complaint route
          must pass manual verification against official documents before
          publication. While profiles are reviewed, you can read the{' '}
          <Link
            href="/regulators/glossary"
            className="font-semibold text-[#B03A20] underline dark:text-[#E9876C]"
          >
            regulatory glossary
          </Link>{' '}
          or use our{' '}
          <Link
            href="/calculator"
            className="font-semibold text-[#B03A20] underline dark:text-[#E9876C]"
          >
            True Cost calculator
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      {/* Search + Region Filter Bar */}
      <div className="space-y-4 rounded-3xl border border-[#E3DACF] bg-white/85 p-4 backdrop-blur-sm sm:p-5 dark:border-white/12 dark:bg-white/[0.04]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C544B] dark:text-white/60" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search country, ISO code, central bank, regulator, or currency…"
            aria-label="Search countries and regulators"
            className="min-h-[44px] w-full rounded-2xl border border-[#E3DACF] bg-[#FBF9F6] py-2.5 pl-10 pr-4 text-base text-[#16130F] placeholder:text-[#6B635A] focus:border-[#0D9488] focus:outline-none focus:ring-2 focus:ring-[#0D9488]/20 dark:border-white/15 dark:bg-white/[0.05] dark:text-white dark:placeholder:text-white/50"
          />
        </div>

        <div
          className="-mx-1 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-1"
          role="group"
          aria-label="Filter by region"
        >
          {REGIONS.map((region) => {
            const active = selectedRegion === region;
            return (
              <button
                key={region}
                type="button"
                onClick={() => setSelectedRegion(region)}
                className={`min-h-[44px] shrink-0 snap-start rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#16130F] text-white dark:bg-[#0F766E] dark:text-white'
                    : 'border border-[#E3DACF] bg-[#FBF9F6] text-[#3E3730] hover:border-[#0D9488] dark:border-white/15 dark:bg-white/[0.05] dark:text-white/80 dark:hover:border-[#2DD4BF]'
                }`}
              >
                {region}
              </button>
            );
          })}
        </div>
      </div>

      {/* Country Cards Grid */}
      <section aria-label="Country regulator directory">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-[#16130F] dark:text-white">
            Jurisdictions ({filtered.length})
          </h2>
          <Link
            href="/regulators/glossary"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#E3DACF] bg-white px-4 py-2 text-xs font-semibold text-[#16130F] hover:border-[#0D9488] dark:border-white/15 dark:bg-white/5 dark:text-white"
          >
            25-Term Glossary →
          </Link>
        </div>

        {filtered.length === 0 ? (
          <p className="rounded-2xl border border-[#E3DACF] bg-white/80 p-6 text-sm text-[#524B43] dark:border-white/12 dark:bg-white/[0.04] dark:text-white/75">
            No jurisdictions match &ldquo;{query}&rdquo;. Try clearing your
            search or selecting &ldquo;All&rdquo; regions.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((country) => (
              <Link
                key={country.code}
                href={`/regulators/${country.code.toLowerCase()}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#E3DACF] bg-white/85 p-5 backdrop-blur-sm transition-colors hover:border-[#0D9488] dark:border-white/12 dark:bg-white/[0.04] dark:hover:border-[#2DD4BF]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex min-h-[28px] items-center rounded-lg border border-[#0D9488]/30 bg-[#0D9488]/10 px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider text-[#115E59] dark:border-[#2DD4BF]/30 dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]">
                      {country.code}
                    </span>
                    <span className="inline-flex items-center rounded-full border border-[#7C3AED]/25 bg-[#7C3AED]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#6D28D9] dark:border-[#A78BFA]/30 dark:bg-[#A78BFA]/15 dark:text-[#C4B5FD]">
                      Tier {country.tier}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-semibold text-[#16130F] group-hover:text-[#0F766E] dark:text-white dark:group-hover:text-[#2DD4BF]">
                    {country.name}
                  </h3>
                  <p className="mt-1 text-xs text-[#524B43] dark:text-white/75">
                    {country.centralBank.name} ({country.centralBank.abbreviation})
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#ECE5DC] pt-3 text-xs dark:border-white/10">
                  <span className="font-medium text-[#5C544B] dark:text-white/70">
                    {country.currency.code} ({country.currency.symbol})
                  </span>
                  <span className="font-semibold text-[#B03A20] dark:text-[#E9876C]">
                    View rules →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Comparison Table (sticky first column, sortable) */}
      <section aria-label="Regulatory comparison table" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-[#16130F] dark:text-white">
            Side-by-Side Directory
          </h2>
          <p className="text-xs text-[#5C544B] sm:hidden dark:text-white/65">
            Swipe horizontally to view all columns →
          </p>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-[#E3DACF] bg-white/90 dark:border-white/12 dark:bg-white/[0.04]">
          <table className="min-w-[760px] w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-[#E3DACF] bg-[#FBF9F6] dark:border-white/12 dark:bg-[#1E1A15]">
                <th className="sticky left-0 z-10 bg-[#FBF9F6] px-4 py-3 font-semibold text-[#16130F] dark:bg-[#1E1A15] dark:text-white">
                  <button
                    type="button"
                    onClick={() => toggleSort('name')}
                    className="inline-flex min-h-[44px] items-center gap-1.5 cursor-pointer"
                  >
                    Country
                    <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                  </button>
                </th>
                <th className="px-4 py-3 font-semibold text-[#16130F] dark:text-white">
                  <button
                    type="button"
                    onClick={() => toggleSort('centralBank')}
                    className="inline-flex min-h-[44px] items-center gap-1.5 cursor-pointer"
                  >
                    Central Bank
                    <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                  </button>
                </th>
                <th className="px-4 py-3 font-semibold text-[#16130F] dark:text-white">
                  <button
                    type="button"
                    onClick={() => toggleSort('regulator')}
                    className="inline-flex min-h-[44px] items-center gap-1.5 cursor-pointer"
                  >
                    Main Consumer-Credit Regulator
                    <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                  </button>
                </th>
                <th className="px-4 py-3 font-semibold text-[#16130F] dark:text-white">
                  <button
                    type="button"
                    onClick={() => toggleSort('complaints')}
                    className="inline-flex min-h-[44px] items-center gap-1.5 cursor-pointer"
                  >
                    Complaints Body
                    <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                  </button>
                </th>
                <th className="px-4 py-3 font-semibold text-[#16130F] dark:text-white">
                  <button
                    type="button"
                    onClick={() => toggleSort('currency')}
                    className="inline-flex min-h-[44px] items-center gap-1.5 cursor-pointer"
                  >
                    Currency
                    <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE5DC] dark:divide-white/10">
              {sorted.map((c) => (
                <tr
                  key={c.code}
                  className="hover:bg-[#FBF9F6]/80 dark:hover:bg-white/[0.03]"
                >
                  <td className="sticky left-0 z-10 bg-white px-4 py-3 font-semibold text-[#16130F] dark:bg-[#16130F] dark:text-white">
                    <Link
                      href={`/regulators/${c.code.toLowerCase()}`}
                      className="inline-flex min-h-[44px] items-center gap-2 hover:text-[#0F766E] dark:hover:text-[#2DD4BF]"
                    >
                      <span className="rounded bg-[#0D9488]/10 px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#115E59] dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]">
                        {c.code}
                      </span>
                      {c.name}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-[#3E3730] dark:text-white/80">
                    {c.centralBank.name} ({c.centralBank.abbreviation})
                  </td>
                  <td className="px-4 py-3 text-[#3E3730] dark:text-white/80">
                    {c.consumerCreditRegulators[0]?.name ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-[#3E3730] dark:text-white/80">
                    {c.complaintsBodies[0]?.name ?? '—'}
                  </td>
                  <td className="px-4 py-3 font-mono text-[#524B43] dark:text-white/75">
                    {c.currency.code}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Compare Two Countries Widget */}
      {countries.length >= 2 && countryA && countryB && (
        <section
          aria-label="Compare two countries"
          className="space-y-4 rounded-3xl border border-[#E3DACF] bg-white/85 p-5 backdrop-blur-sm sm:p-6 dark:border-white/12 dark:bg-white/[0.04]"
        >
          <h2 className="font-display text-xl font-semibold text-[#16130F] dark:text-white">
            Compare Two Jurisdictions
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="compare-country-a"
                className="mb-1.5 block text-xs font-semibold text-[#5C544B] dark:text-white/70"
              >
                First jurisdiction
              </label>
              <select
                id="compare-country-a"
                value={countryA.code}
                onChange={(e) => setCompareA(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#E3DACF] bg-[#FBF9F6] px-3.5 py-2 text-sm font-medium text-[#16130F] dark:border-white/15 dark:bg-[#1E1A15] dark:text-white"
              >
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="compare-country-b"
                className="mb-1.5 block text-xs font-semibold text-[#5C544B] dark:text-white/70"
              >
                Second jurisdiction
              </label>
              <select
                id="compare-country-b"
                value={countryB.code}
                onChange={(e) => setCompareB(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#E3DACF] bg-[#FBF9F6] px-3.5 py-2 text-sm font-medium text-[#16130F] dark:border-white/15 dark:bg-[#1E1A15] dark:text-white"
              >
                {countries.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {[countryA, countryB].map((item, idx) => (
              <div
                key={`${item.code}-${idx}`}
                className="space-y-3 rounded-2xl border border-[#ECE5DC] bg-[#FBF9F6] p-4 dark:border-white/10 dark:bg-white/[0.03]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-base font-semibold text-[#16130F] dark:text-white">
                    {item.code} · {item.name}
                  </span>
                  <span className="text-xs font-medium text-[#5C544B] dark:text-white/70">
                    {item.currency.code} ({item.currency.symbol})
                  </span>
                </div>
                <dl className="space-y-2 text-xs">
                  <div>
                    <dt className="text-[#5C544B] dark:text-white/65">
                      Central bank &amp; policy rate
                    </dt>
                    <dd className="font-medium text-[#16130F] dark:text-white">
                      {item.centralBank.name} ({item.centralBank.policyRateName})
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#5C544B] dark:text-white/65">
                      Consumer-credit regulator
                    </dt>
                    <dd className="font-medium text-[#16130F] dark:text-white">
                      {item.consumerCreditRegulators
                        .map((r) => r.name)
                        .join('; ')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#5C544B] dark:text-white/65">
                      Complaints route
                    </dt>
                    <dd className="font-medium text-[#16130F] dark:text-white">
                      {item.complaintsBodies.map((b) => b.name).join('; ')}
                    </dd>
                  </div>
                </dl>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
