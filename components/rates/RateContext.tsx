import { ExternalLink, Landmark } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import type { CountryCode } from '@/data/countries';
import { RATES } from '@/data/rates';
import { isRateDisplayable } from '@/lib/rates/rateContext';
import { WhoSetsTheRules } from './WhoSetsTheRules';

interface RateContextProps {
  country: CountryCode;
}

export function RateContext({ country }: RateContextProps) {
  const entry = RATES[country];
  const displayable = isRateDisplayable(entry);
  const hasSourceUrl =
    Boolean(entry.sourceUrl) && entry.sourceUrl.trim().toUpperCase() !== 'TODO';
  const isBareHomepage =
    hasSourceUrl && /^https?:\/\/[^/]+\/?$/i.test(entry.sourceUrl.trim());
  const hasSpecificSourceUrl = hasSourceUrl && !isBareHomepage;
  const hasNextMeeting =
    entry.nextMeeting && entry.nextMeeting.trim().toUpperCase() !== 'TODO';

  const lastChangeText =
    entry.lastChange.direction !== 'TODO' &&
    entry.lastChange.bps !== null &&
    entry.lastChange.date !== 'TODO'
      ? `${entry.lastChange.direction === 'raised' ? 'Raised' : entry.lastChange.direction === 'cut' ? 'Cut' : 'Held'} ${entry.lastChange.bps} bps on ${entry.lastChange.date}`
      : 'Check central bank release history';

  return (
    <Card variant="cream" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ECE5DC] pb-3 dark:border-white/10">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#16130F] text-white dark:bg-[#B03A20]">
            <Landmark className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-[#16130F] dark:text-white">
              Rate Context: {entry.rateName}
            </h2>
            <p className="text-xs text-[#5C544B] dark:text-white/70">
              {displayable
                ? `Checked on ${entry.checkedOn}`
                : 'Central bank policy rate reference'}
            </p>
          </div>
        </div>

        {hasSpecificSourceUrl ? (
          <a
            href={entry.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-[#E3DACF] bg-white px-3 py-1 text-xs font-semibold text-[#16130F] hover:border-[#B03A20] dark:border-white/15 dark:bg-white/5 dark:text-white"
          >
            Central bank source
            <ExternalLink className="h-3 w-3" />
          </a>
        ) : hasSourceUrl ? (
          <span className="inline-flex items-center rounded-full border border-[#E3DACF] bg-white px-3 py-1 text-xs font-semibold text-[#5C544B] dark:border-white/15 dark:bg-white/5 dark:text-white/75">
            {entry.rateName}
          </span>
        ) : null}
      </div>

      {displayable ? (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#ECE5DC] bg-white p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="text-xs text-[#5C544B] dark:text-white/70">
              Current Policy Rate
            </p>
            <p className="mt-1 font-display text-2xl font-semibold text-[#B03A20] dark:text-[#E9876C]">
              {entry.value}
            </p>
          </div>
          <div className="rounded-2xl border border-[#ECE5DC] bg-white p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="text-xs text-[#5C544B] dark:text-white/70">
              Last Change
            </p>
            <p className="mt-1 text-sm font-semibold text-[#16130F] dark:text-white">
              {lastChangeText}
            </p>
          </div>
          <div className="rounded-2xl border border-[#ECE5DC] bg-white p-3.5 dark:border-white/10 dark:bg-white/[0.04]">
            <p className="text-xs text-[#5C544B] dark:text-white/70">
              Next Scheduled Meeting
            </p>
            <p className="mt-1 text-sm font-semibold text-[#16130F] dark:text-white">
              {hasNextMeeting ? entry.nextMeeting : 'See central bank calendar'}
            </p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#ECE5DC] bg-white p-4 text-sm text-[#3E3730] dark:border-white/10 dark:bg-white/[0.04] dark:text-white/80">
          <p className="font-semibold text-[#16130F] dark:text-white">
            Check the central bank source for the current rate
          </p>
          {hasSpecificSourceUrl ? (
            <a
              href={entry.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#B03A20] hover:underline dark:text-[#E9876C]"
            >
              Open official source
              <ExternalLink className="h-3 w-3" />
            </a>
          ) : (
            <p className="mt-1 text-xs text-[#5C544B] dark:text-white/65">
              Source URL pending manual review.
            </p>
          )}
        </div>
      )}

      <p className="text-xs leading-relaxed text-[#524B43] dark:text-white/75">
        {entry.cardLinkNote}
      </p>

      <WhoSetsTheRules country={country} embedded />
    </Card>
  );
}
