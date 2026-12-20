import { ExternalLink } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArticleDisclaimer } from '@/components/learn/ArticleDisclaimer';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  getAllWorldCountries,
  getWorldCountryByCode,
} from '@/lib/world/regulators';
import { SITE_NAME } from '@/lib/brand';
import { buildFaqJsonLd, SITE_URL } from '@/lib/seo';

export function generateStaticParams() {
  const countries = getAllWorldCountries();
  if (countries.length === 0) {
    return [{ code: 'overview' }];
  }
  return countries.map((entry) => ({
    code: entry.data.code.toLowerCase(),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const entry = getWorldCountryByCode(code);
  if (!entry) {
    return {
      title: `World Regulators Directory — ${SITE_NAME}`,
      description:
        'Educational directory of central banks, consumer-credit regulators, and official complaint routes.',
      robots: { index: false, follow: false },
    };
  }

  const slug = entry.data.code.toLowerCase();
  const isPublished = entry.data.status === 'published';

  return {
    title: entry.data.title,
    description: entry.data.description,
    alternates: { canonical: `${SITE_URL}/regulators/${slug}` },
    openGraph: { url: `${SITE_URL}/regulators/${slug}` },
    ...(isPublished ? {} : { robots: { index: false, follow: false } }),
  };
}

export default async function RegulatorCountryPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const entry = getWorldCountryByCode(code);

  if (!entry) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-12">
        <Breadcrumbs
          items={[
            { label: 'World Regulators Hub', href: '/regulators' },
            { label: 'Directory' },
          ]}
        />
        <h1 className="font-display text-3xl font-semibold text-[#16130F] dark:text-white">
          Jurisdiction Profile Not Published Yet
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[#524B43] dark:text-white/75">
          Country regulatory profiles are added to the public directory after
          manual source verification is complete.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/regulators"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#B03A20] px-5 py-2.5 text-sm font-semibold text-white"
          >
            View World Regulators Hub
          </Link>
          <Link
            href="/regulators/glossary"
            className="inline-flex min-h-[44px] items-center rounded-full border border-[#E3DACF] bg-white px-5 py-2.5 text-sm font-semibold text-[#16130F] dark:border-white/15 dark:bg-white/5 dark:text-white"
          >
            Read Regulatory Glossary
          </Link>
        </div>
      </div>
    );
  }

  const { data, claims } = entry;
  const slug = data.code.toLowerCase();
  const claimsMap = new Map(claims.map((c) => [c.id, c]));

  const officialLinksMap = new Map<string, { label: string; url: string }>();
  const addLink = (label: string, url?: string) => {
    if (!url || !url.startsWith('http')) return;
    if (!officialLinksMap.has(url)) {
      officialLinksMap.set(url, { label, url });
    }
  };
  addLink(`${data.centralBank.name} (${data.centralBank.abbreviation})`, data.centralBank.officialUrl);
  addLink(`${data.centralBank.policyRateName} page`, data.centralBank.policyRatePageUrl);
  data.consumerCreditRegulators.forEach((r) => addLink(r.name, r.url));
  data.complaintsBodies.forEach((b) => addLink(b.name, b.url));
  data.keyLaws.forEach((l) => addLink(l.name, l.url));
  data.consumerGuides?.forEach((g) => addLink(g.title, g.url));
  const officialLinks = [...officialLinksMap.values()];

  return (
    <div className="mx-auto max-w-5xl px-6 py-8 sm:py-12">
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: data.title,
            description: data.description,
            url: `${SITE_URL}/regulators/${slug}`,
            dateModified: data.updated,
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'World Regulators Hub',
                item: `${SITE_URL}/regulators`,
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: data.name,
                item: `${SITE_URL}/regulators/${slug}`,
              },
            ],
          },
          ...(data.faqs.length > 0 ? [buildFaqJsonLd(data.faqs)] : []),
        ]}
      />

      <Breadcrumbs
        items={[
          { label: 'World Regulators Hub', href: '/regulators' },
          { label: data.name },
        ]}
      />

      {/* Header */}
      <header className="mb-8 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex min-h-[28px] items-center rounded-lg border border-[#0D9488]/30 bg-[#0D9488]/10 px-2.5 py-0.5 font-mono text-xs font-bold tracking-wider text-[#115E59] dark:border-[#2DD4BF]/30 dark:bg-[#2DD4BF]/15 dark:text-[#2DD4BF]">
            {data.code}
          </span>
          <span className="rounded-full border border-[#E3DACF] bg-white px-3 py-0.5 text-xs font-medium text-[#524B43] dark:border-white/15 dark:bg-white/5 dark:text-white/75">
            {data.region}
          </span>
          <span className="rounded-full border border-[#7C3AED]/25 bg-[#7C3AED]/10 px-3 py-0.5 text-xs font-semibold text-[#6D28D9] dark:border-[#A78BFA]/30 dark:bg-[#A78BFA]/15 dark:text-[#C4B5FD]">
            Tier {data.tier}
          </span>
        </div>

        <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] sm:text-4xl dark:text-white">
          {data.name}: Credit Card &amp; Consumer Credit Regulators
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-[#524B43] sm:text-base dark:text-white/75">
          {data.overview}
        </p>
      </header>

      <div className="space-y-8">
        {/* At a glance */}
        <section
          aria-labelledby="at-a-glance-heading"
          className="rounded-3xl border border-[#E3DACF] bg-white/85 p-6 backdrop-blur-sm dark:border-white/12 dark:bg-white/[0.04]"
        >
          <h2
            id="at-a-glance-heading"
            className="font-display text-xl font-semibold text-[#16130F] dark:text-white"
          >
            At a Glance
          </h2>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#ECE5DC] bg-[#FBF9F6] p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <dt className="text-xs text-[#5C544B] dark:text-white/65">Currency</dt>
              <dd className="mt-1 font-semibold text-[#16130F] dark:text-white">
                {data.currency.name} ({data.currency.code} · {data.currency.symbol})
              </dd>
            </div>
            <div className="rounded-2xl border border-[#ECE5DC] bg-[#FBF9F6] p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <dt className="text-xs text-[#5C544B] dark:text-white/65">
                Central Bank &amp; Policy Rate
              </dt>
              <dd className="mt-1 font-semibold text-[#16130F] dark:text-white">
                {data.centralBank.abbreviation} —{' '}
                <a
                  href={data.centralBank.policyRatePageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#115E59] underline dark:text-[#2DD4BF]"
                >
                  {data.centralBank.policyRateName}
                </a>
              </dd>
            </div>
            <div className="rounded-2xl border border-[#ECE5DC] bg-[#FBF9F6] p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <dt className="text-xs text-[#5C544B] dark:text-white/65">
                Consumer Credit Regulator
              </dt>
              <dd className="mt-1 font-semibold text-[#16130F] dark:text-white">
                {data.consumerCreditRegulators[0]?.name ?? 'See regulators below'}
              </dd>
            </div>
            <div className="rounded-2xl border border-[#ECE5DC] bg-[#FBF9F6] p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <dt className="text-xs text-[#5C544B] dark:text-white/65">
                Primary Complaints Route
              </dt>
              <dd className="mt-1 font-semibold text-[#16130F] dark:text-white">
                {data.complaintsBodies[0]?.name ?? 'See complaints below'}
              </dd>
            </div>
          </dl>
        </section>

        {/* Who does what (three columns) */}
        <section
          aria-labelledby="who-does-what-heading"
          className="rounded-3xl border border-[#E3DACF] bg-white/85 p-6 backdrop-blur-sm dark:border-white/12 dark:bg-white/[0.04]"
        >
          <h2
            id="who-does-what-heading"
            className="font-display text-xl font-semibold text-[#16130F] dark:text-white"
          >
            Who Does What
          </h2>
          <p className="mt-1 text-xs text-[#524B43] dark:text-white/70">
            The central bank sets the policy rate. Card issuers and lenders set
            their own product rates, which may or may not follow it.
          </p>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-[#ECE5DC] bg-[#FBF9F6] p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#115E59] dark:text-[#2DD4BF]">
                1. Sets the Policy Rate
              </h3>
              <p className="mt-2 font-semibold text-[#16130F] dark:text-white">
                {data.centralBank.name} ({data.centralBank.abbreviation})
              </p>
              <p className="mt-1 text-xs text-[#524B43] dark:text-white/75">
                Benchmark: {data.centralBank.policyRateName}. Current figures
                are published on the central bank&apos;s official rate page.
              </p>
              <a
                href={data.centralBank.policyRatePageUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-[#B03A20] hover:underline dark:text-[#E9876C]"
              >
                Official rate page <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="rounded-2xl border border-[#ECE5DC] bg-[#FBF9F6] p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6D28D9] dark:text-[#C4B5FD]">
                2. Supervises Banks &amp; Conduct
              </h3>
              <ul className="mt-2 space-y-2 text-xs">
                {data.consumerCreditRegulators.map((reg) => (
                  <li key={reg.name}>
                    <a
                      href={reg.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#16130F] hover:text-[#B03A20] hover:underline dark:text-white dark:hover:text-[#E9876C]"
                    >
                      {reg.name} <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                    <p className="mt-0.5 text-[#524B43] dark:text-white/70">
                      {reg.role}
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#ECE5DC] bg-[#FBF9F6] p-4 dark:border-white/10 dark:bg-white/[0.03]">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#B03A20] dark:text-[#E9876C]">
                3. Handles Complaints
              </h3>
              <ul className="mt-2 space-y-2 text-xs">
                {data.complaintsBodies.map((body) => (
                  <li key={body.name}>
                    <a
                      href={body.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-[#16130F] hover:text-[#B03A20] hover:underline dark:text-white dark:hover:text-[#E9876C]"
                    >
                      {body.name} <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                    {body.note && (
                      <p className="mt-0.5 text-[#524B43] dark:text-white/70">
                        {body.note}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Main rules in plain language */}
        <section
          aria-labelledby="main-rules-heading"
          className="rounded-3xl border border-[#E3DACF] bg-white/85 p-6 backdrop-blur-sm dark:border-white/12 dark:bg-white/[0.04]"
        >
          <h2
            id="main-rules-heading"
            className="font-display text-xl font-semibold text-[#16130F] dark:text-white"
          >
            Main Rules in Plain Language
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {data.consumerProtections.map((item) => {
              const claim = claimsMap.get(item.claimId);
              return (
                <div
                  key={item.topic}
                  className="flex flex-col justify-between rounded-2xl border border-[#ECE5DC] bg-[#FBF9F6] p-4 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <div>
                    <h3 className="font-display text-base font-semibold text-[#16130F] dark:text-white">
                      {item.topic}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#524B43] dark:text-white/75">
                      {item.summary}
                    </p>
                  </div>
                  {claim?.sourceUrl && (
                    <a
                      href={claim.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex min-h-[44px] items-center gap-1 text-xs font-semibold text-[#115E59] hover:underline dark:text-[#2DD4BF]"
                    >
                      Source: {claim.sourceSection || 'Official document'}{' '}
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  )}
                </div>
              );
            })}
          </div>

          {data.pricingNote && (
            <div className="mt-4 rounded-2xl border border-[#ECE5DC] bg-[#FBF9F6] p-4 text-sm dark:border-white/10 dark:bg-white/[0.03]">
              <strong className="text-[#16130F] dark:text-white">
                How card &amp; loan pricing is set:{' '}
              </strong>
              <span className="text-[#524B43] dark:text-white/75">
                {data.pricingNote.summary}
              </span>
              {claimsMap.get(data.pricingNote.claimId)?.sourceUrl && (
                <a
                  href={claimsMap.get(data.pricingNote.claimId)!.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-[#115E59] hover:underline dark:text-[#2DD4BF]"
                >
                  Source <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          )}
        </section>

        {/* Key Laws */}
        {data.keyLaws.length > 0 && (
          <section
            aria-labelledby="key-laws-heading"
            className="rounded-3xl border border-[#E3DACF] bg-white/85 p-6 backdrop-blur-sm dark:border-white/12 dark:bg-white/[0.04]"
          >
            <h2
              id="key-laws-heading"
              className="font-display text-xl font-semibold text-[#16130F] dark:text-white"
            >
              Key Laws &amp; Disclosure Frameworks
            </h2>
            <ul className="mt-4 space-y-3">
              {data.keyLaws.map((law) => (
                <li
                  key={law.name}
                  className="rounded-2xl border border-[#ECE5DC] bg-[#FBF9F6] p-4 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <a
                    href={law.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#B03A20] hover:underline dark:text-[#E9876C]"
                  >
                    {law.name} <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                  <p className="mt-1 text-sm text-[#524B43] dark:text-white/75">
                    {law.summary}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Where to complain & Official Guides */}
        <section
          aria-labelledby="complaints-heading"
          className="grid gap-6 md:grid-cols-2"
        >
          <div className="rounded-3xl border border-[#E3DACF] bg-white/85 p-6 backdrop-blur-sm dark:border-white/12 dark:bg-white/[0.04]">
            <h2
              id="complaints-heading"
              className="font-display text-xl font-semibold text-[#16130F] dark:text-white"
            >
              Where to Complain
            </h2>
            <p className="mt-1 text-xs text-[#524B43] dark:text-white/70">
              In most jurisdictions, contact your card issuer&apos;s internal
              complaints team first and keep your reference number before
              escalating to an external ombudsman or regulator.
            </p>
            <ul className="mt-4 space-y-3">
              {data.complaintsBodies.map((body) => (
                <li
                  key={body.name}
                  className="rounded-2xl border border-[#ECE5DC] bg-[#FBF9F6] p-4 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <a
                    href={body.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B03A20] hover:underline dark:text-[#E9876C]"
                  >
                    {body.name} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                  {body.note && (
                    <p className="mt-1 text-xs text-[#524B43] dark:text-white/75">
                      {body.note}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-[#E3DACF] bg-white/85 p-6 backdrop-blur-sm dark:border-white/12 dark:bg-white/[0.04]">
            <h2 className="font-display text-xl font-semibold text-[#16130F] dark:text-white">
              Official Links &amp; Consumer Guides
            </h2>
            <ul className="mt-4 space-y-2 text-xs">
              {officialLinks.map((lnk) => (
                <li key={lnk.url}>
                  <a
                    href={lnk.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-1.5 font-medium text-[#115E59] hover:underline dark:text-[#2DD4BF]"
                  >
                    {lnk.label} <ExternalLink className="h-3 w-3 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Related Tools */}
        <section
          aria-labelledby="related-tools-heading"
          className="rounded-3xl border border-[#E3DACF] bg-white/85 p-6 backdrop-blur-sm dark:border-white/12 dark:bg-white/[0.04]"
        >
          <h2
            id="related-tools-heading"
            className="font-display text-xl font-semibold text-[#16130F] dark:text-white"
          >
            Related {SITE_NAME} Tools
          </h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {data.relatedCalculatorPath && (
              <Link
                href={data.relatedCalculatorPath}
                className="inline-flex min-h-[44px] items-center rounded-full bg-[#B03A20] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#96301A]"
              >
                {data.name} True Cost Calculator →
              </Link>
            )}
            <Link
              href="/calculator"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[#E3DACF] bg-white px-5 py-2.5 text-sm font-semibold text-[#16130F] hover:border-[#0D9488] dark:border-white/15 dark:bg-white/5 dark:text-white"
            >
              Global True Cost Calculator
            </Link>
            <Link
              href="/payoff"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[#E3DACF] bg-white px-5 py-2.5 text-sm font-semibold text-[#16130F] hover:border-[#0D9488] dark:border-white/15 dark:bg-white/5 dark:text-white"
            >
              Debt Payoff Planner
            </Link>
            <Link
              href="/regulators/glossary"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[#E3DACF] bg-white px-5 py-2.5 text-sm font-semibold text-[#16130F] hover:border-[#0D9488] dark:border-white/15 dark:bg-white/5 dark:text-white"
            >
              Regulatory Glossary
            </Link>
          </div>
        </section>

        {/* FAQs */}
        {data.faqs.length > 0 && (
          <section
            aria-labelledby="faq-heading"
            className="rounded-3xl border border-[#E3DACF] bg-white/85 p-6 backdrop-blur-sm dark:border-white/12 dark:bg-white/[0.04]"
          >
            <h2
              id="faq-heading"
              className="font-display text-xl font-semibold text-[#16130F] dark:text-white"
            >
              Frequently Asked Questions
            </h2>
            <div className="mt-4 divide-y divide-[#ECE5DC] dark:divide-white/10">
              {data.faqs.map((faq) => (
                <details key={faq.question} className="group py-3">
                  <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-[#16130F] dark:text-white">
                    <span>{faq.question}</span>
                    <span className="text-lg font-normal text-[#5C544B] transition-transform group-open:rotate-45 dark:text-white/60">
                      +
                    </span>
                  </summary>
                  <p className="pb-2 pt-1 text-sm leading-relaxed text-[#524B43] dark:text-white/75">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        {/* Sources list built from claims */}
        <section
          aria-labelledby="sources-heading"
          className="rounded-3xl border border-[#E3DACF] bg-white/85 p-6 backdrop-blur-sm dark:border-white/12 dark:bg-white/[0.04]"
        >
          <h2
            id="sources-heading"
            className="font-display text-xl font-semibold text-[#16130F] dark:text-white"
          >
            Sources &amp; Institutional References ({claims.length})
          </h2>
          <ol className="mt-4 space-y-2.5 text-xs">
            {claims.map((c, idx) => (
              <li
                key={c.id}
                className="rounded-xl border border-[#ECE5DC] bg-[#FBF9F6] p-3.5 dark:border-white/10 dark:bg-white/[0.03]"
              >
                <p className="font-medium text-[#16130F] dark:text-white">
                  {idx + 1}. {c.claim}
                </p>
                <p className="mt-1 text-[#524B43] dark:text-white/70">
                  Section: {c.sourceSection || 'Official page'} · Language:{' '}
                  {c.language.toUpperCase()} ·{' '}
                  {c.sourceUrl ? (
                    <a
                      href={c.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all font-semibold text-[#115E59] underline dark:text-[#2DD4BF]"
                    >
                      {c.sourceUrl}
                    </a>
                  ) : (
                    <span>Source URL pending</span>
                  )}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <ArticleDisclaimer updated={data.updated} />
      </div>
    </div>
  );
}
