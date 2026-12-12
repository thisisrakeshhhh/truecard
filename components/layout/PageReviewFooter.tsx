import Link from 'next/link';
import { DISCLAIMER_ONE_LINE } from '@/lib/seo';

interface PageReviewFooterProps {
  /** Required per-page content update ISO date (YYYY-MM-DD). */
  lastUpdated: string;
  /** Optional manual review ISO date (YYYY-MM-DD); shown only when non-null. */
  lastReviewed?: string | null;
}

export function PageReviewFooter({
  lastUpdated,
  lastReviewed = null,
}: PageReviewFooterProps) {
  return (
    <div className="mt-8 flex flex-col gap-2 rounded-2xl border border-[#E3DACF] bg-[#FBF9F6] px-4 py-3 text-xs text-[#5C544B] sm:flex-row sm:items-center sm:justify-between dark:border-white/12 dark:bg-white/[0.04] dark:text-white/70">
      <p>
        <strong className="text-[#16130F] dark:text-white">
          Last updated: {lastUpdated}.
        </strong>{' '}
        {lastReviewed && (
          <>
            <strong className="text-[#16130F] dark:text-white">
              Last reviewed: {lastReviewed}.
            </strong>{' '}
          </>
        )}
        {DISCLAIMER_ONE_LINE}
      </p>
      <Link
        href="/corrections"
        className="shrink-0 font-semibold text-[#B03A20] hover:underline dark:text-[#E9876C]"
      >
        Report an error →
      </Link>
    </div>
  );
}
