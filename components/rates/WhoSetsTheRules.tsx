import { ExternalLink } from 'lucide-react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import type { CountryCode } from '@/data/countries';
import { REGULATORS, type RegulatorRef } from '@/data/regulators';
import { getWorldCountryByCode } from '@/lib/world/regulators';

function RegulatorName({ item }: { item: RegulatorRef }) {
  const hasUrl =
    item.officialUrl && item.officialUrl.trim().toUpperCase() !== 'TODO';
  if (!hasUrl) {
    return (
      <span className="font-semibold text-[#16130F] dark:text-white">
        {item.name}
      </span>
    );
  }
  return (
    <a
      href={item.officialUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-semibold text-[#B03A20] hover:underline dark:text-[#E9876C]"
    >
      {item.name}
      <ExternalLink className="h-3 w-3 shrink-0" />
    </a>
  );
}

export function WhoSetsTheRules({
  country,
  embedded = false,
}: {
  country: CountryCode;
  embedded?: boolean;
}) {
  const info = REGULATORS[country];
  const publishedWorldProfile = getWorldCountryByCode(info.worldHubCode, false);

  const content = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-base font-semibold text-[#16130F] dark:text-white">
          Who sets the rules
        </h3>
        {publishedWorldProfile && (
          <Link
            href={`/regulators/${info.worldHubCode}`}
            className="text-xs font-semibold text-[#B03A20] hover:underline dark:text-[#E9876C]"
          >
            Full regulatory guide →
          </Link>
        )}
      </div>
      <p className="text-xs leading-relaxed text-[#524B43] dark:text-white/75">
        The central bank sets the policy rate. Banks set their own card and loan
        rates, which may or may not follow it.
      </p>
      <dl className="grid gap-3 pt-1 text-xs sm:grid-cols-3">
        <div className="rounded-2xl border border-[#ECE5DC] bg-white p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
          <dt className="text-[#5C544B] dark:text-white/70">
            Policy rate ({info.policyRateName})
          </dt>
          <dd className="mt-1">
            <RegulatorName item={info.policyRateSetter} />
          </dd>
        </div>
        <div className="rounded-2xl border border-[#ECE5DC] bg-white p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
          <dt className="text-[#5C544B] dark:text-white/70">
            Consumer credit / cards
          </dt>
          <dd className="mt-1">
            <RegulatorName item={info.consumerCreditRegulator} />
          </dd>
        </div>
        <div className="rounded-2xl border border-[#ECE5DC] bg-white p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
          <dt className="text-[#5C544B] dark:text-white/70">Complaints</dt>
          <dd className="mt-1">
            <RegulatorName item={info.complaintsBody} />
          </dd>
        </div>
      </dl>
    </div>
  );

  if (embedded) {
    return (
      <div className="border-t border-[#ECE5DC] pt-4 dark:border-white/10">
        {content}
      </div>
    );
  }

  return <Card variant="cream">{content}</Card>;
}
