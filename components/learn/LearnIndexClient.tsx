'use client';

import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import {
  CATEGORY_SLUGS,
  LEARN_CATEGORIES,
  type LearnArticle,
  type LearnCategory,
} from '@/lib/learn/constants';

export function LearnIndexClient({ articles }: { articles: LearnArticle[] }) {
  const [selectedCategory, setSelectedCategory] = useState<'all' | LearnCategory>('all');

  const filtered =
    selectedCategory === 'all'
      ? articles
      : articles.filter((a) => a.frontmatter.category === selectedCategory);

  return (
    <div className="space-y-8">
      {/* Category Filter Pills + Category Page Links */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            selectedCategory === 'all'
              ? 'bg-[#16130F] text-white dark:bg-[#B03A20]'
              : 'border border-[#E3DACF] bg-white text-[#16130F] hover:border-[#B03A20] dark:border-white/15 dark:bg-white/5 dark:text-white'
          }`}
        >
          All Topics
        </button>
        {LEARN_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              selectedCategory === cat
                ? 'bg-[#16130F] text-white dark:bg-[#B03A20]'
                : 'border border-[#E3DACF] bg-white text-[#16130F] hover:border-[#B03A20] dark:border-white/15 dark:bg-white/5 dark:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Articles Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-[#E3DACF] bg-white p-8 text-sm text-[#524B43] dark:border-white/12 dark:bg-[#1E1A15] dark:text-white/75">
          <p className="font-semibold text-[#16130F] dark:text-white">
            No published guides in this category yet.
          </p>
          <p className="mt-1 text-xs text-[#5C544B] dark:text-white/70">
            In the meantime, use our{' '}
            <Link href="/calculator" className="font-semibold text-[#B03A20] hover:underline">
              True Cost Calculator
            </Link>
            ,{' '}
            <Link href="/payoff" className="font-semibold text-[#B03A20] hover:underline">
              Payoff Calculator
            </Link>
            , or{' '}
            <Link href="/flow" className="font-semibold text-[#B03A20] hover:underline">
              Money Flow Map
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((a) => (
            <Link
              key={a.frontmatter.slug}
              href={`/learn/${a.frontmatter.slug}`}
              className="group flex flex-col justify-between rounded-3xl border border-[#E3DACF] bg-white p-6 transition-colors hover:border-[#B03A20] dark:border-white/12 dark:bg-[#1E1A15]"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#5C544B] dark:text-white/70">
                  <span>{a.frontmatter.category}</span>
                  <span>{a.frontmatter.readingMinutes} min read</span>
                </div>
                <h2 className="mt-3 font-display text-lg font-semibold text-[#16130F] group-hover:text-[#B03A20] dark:text-white dark:group-hover:text-[#E9876C]">
                  {a.frontmatter.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#524B43] dark:text-white/75">
                  {a.frontmatter.description}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-[#ECE5DC] pt-3 text-xs dark:border-white/10">
                <span className="text-[#5C544B] dark:text-white/65">
                  Updated {a.frontmatter.updated}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#B03A20] dark:text-[#E9876C]">
                  Read <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Category Hub Links */}
      <div className="border-t border-[#E3DACF] pt-6 dark:border-white/10">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#5C544B] dark:text-white/70">
          Browse by Category
        </p>
        <div className="flex flex-wrap gap-2">
          {LEARN_CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={`/learn/category/${CATEGORY_SLUGS[cat]}`}
              className="rounded-full border border-[#E3DACF] bg-[#FBF9F6] px-3.5 py-1.5 text-xs font-medium text-[#16130F] hover:border-[#B03A20] dark:border-white/15 dark:bg-white/5 dark:text-white"
            >
              {cat}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
