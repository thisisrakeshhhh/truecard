import { ExternalLink } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import type { ArticleClaim } from '@/lib/learn/content';

export function SourcesList({ claims }: { claims: ArticleClaim[] }) {
  if (!claims || claims.length === 0) return null;

  return (
    <Card className="my-8">
      <h2 className="font-display text-lg font-semibold text-[#16130F] dark:text-white">
        Sources &amp; Fact Claims
      </h2>
      <ul className="mt-3 divide-y divide-[#ECE5DC] text-xs dark:divide-white/10">
        {claims.map((c, idx) => (
          <li key={`${c.sourceUrl}-${idx}`} className="py-3 space-y-1">
            <p className="font-medium text-[#16130F] dark:text-white">
              {c.claim}
            </p>
            <p className="text-[#5C544B] dark:text-white/70">
              Section: {c.sourceSection}{' '}
              {c.sourceUrl && (
                <>
                  •{' '}
                  <a
                    href={c.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#B03A20] hover:underline dark:text-[#E9876C]"
                  >
                    Primary source
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </>
              )}
            </p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
