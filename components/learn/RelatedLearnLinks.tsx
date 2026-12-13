import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { LearnArticle } from '@/lib/learn/constants';

export function RelatedLearnLinks({
  articles,
  heading = 'Related Guides',
}: {
  articles: LearnArticle[];
  heading?: string;
}) {
  if (!articles || articles.length === 0) return null;

  return (
    <section className="mt-10 space-y-3">
      <h2 className="font-display text-xl font-semibold text-[#16130F] dark:text-white">
        {heading}
      </h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((a) => (
          <Link
            key={a.frontmatter.slug}
            href={`/learn/${a.frontmatter.slug}`}
            className="group rounded-2xl border border-[#E3DACF] bg-white p-4 transition-colors hover:border-[#B03A20] dark:border-white/12 dark:bg-[#1E1A15]"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5C544B] dark:text-white/70">
              {a.frontmatter.category}
            </p>
            <p className="mt-1 font-display text-sm font-semibold text-[#16130F] group-hover:text-[#B03A20] dark:text-white dark:group-hover:text-[#E9876C]">
              {a.frontmatter.title}
            </p>
            <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#B03A20] dark:text-[#E9876C]">
              Read guide <ArrowRight className="h-3 w-3" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
