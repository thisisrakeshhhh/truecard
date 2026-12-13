import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import type { LearnArticle } from '@/lib/learn/content';

export function RelatedArticles({ articles }: { articles: LearnArticle[] }) {
  if (!articles || articles.length === 0) return null;

  return (
    <section className="my-8 space-y-4">
      <h2 className="font-display text-xl font-semibold text-[#16130F] dark:text-white">
        Related Guides
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {articles.map((a) => (
          <Link
            key={a.frontmatter.slug}
            href={`/learn/${a.frontmatter.slug}`}
            className="group block rounded-3xl border border-[#E3DACF] bg-white p-5 transition-colors hover:border-[#B03A20] dark:border-white/12 dark:bg-[#1E1A15]"
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5C544B] dark:text-white/70">
              {a.frontmatter.category}
            </span>
            <h3 className="mt-1.5 font-display text-base font-semibold text-[#16130F] group-hover:text-[#B03A20] dark:text-white dark:group-hover:text-[#E9876C]">
              {a.frontmatter.title}
            </h3>
            <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#B03A20] dark:text-[#E9876C]">
              Read guide <ArrowRight className="h-3 w-3" />
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
