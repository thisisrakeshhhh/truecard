import { ArrowRight } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  CATEGORY_SLUGS,
  getAllArticles,
  getPublishedArticles,
  LEARN_CATEGORIES,
  slugToCategory,
} from '@/lib/learn/content';
import { EDITORIAL_AUTHOR, SITE_NAME } from '@/lib/brand';
import { SITE_URL } from '@/lib/seo';

export function generateStaticParams() {
  return LEARN_CATEGORIES.map((cat) => ({
    category: CATEGORY_SLUGS[cat],
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const category = slugToCategory(slug);
  if (!category) return {};
  const hasPublished = getPublishedArticles().length > 0;

  return {
    title: `${category} — Credit Card Guides | ${SITE_NAME}`,
    description: `Educational guides and worked examples on ${category.toLowerCase()}.`,
    alternates: { canonical: `${SITE_URL}/learn/category/${slug}` },
    openGraph: { url: `${SITE_URL}/learn/category/${slug}` },
    ...(hasPublished ? {} : { robots: { index: false, follow: false } }),
  };
}

export default async function LearnCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;
  const category = slugToCategory(slug);
  if (!category) notFound();

  const articles = getAllArticles().filter(
    (a) => a.frontmatter.category === category,
  );

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 sm:py-12">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
            {
              '@type': 'ListItem',
              position: 2,
              name: 'Learn',
              item: `${SITE_URL}/learn`,
            },
            {
              '@type': 'ListItem',
              position: 3,
              name: category,
              item: `${SITE_URL}/learn/category/${slug}`,
            },
          ],
        }}
      />

      <Breadcrumbs
        items={[{ label: 'Learn', href: '/learn' }, { label: category }]}
      />

      <div className="mb-8">
        <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] sm:text-4xl dark:text-white">
          {category}
        </h1>
        <p className="mt-2 text-sm text-[#524B43] dark:text-white/75">
          Educational guides in {category} by {EDITORIAL_AUTHOR}.
        </p>
      </div>

      {articles.length === 0 ? (
        <div className="rounded-3xl border border-[#E3DACF] bg-white p-8 text-sm text-[#524B43] dark:border-white/12 dark:bg-[#1E1A15] dark:text-white/75">
          <p className="font-semibold text-[#16130F] dark:text-white">
            No published articles in {category} yet.
          </p>
          <p className="mt-2 text-xs">
            Return to{' '}
            <Link href="/learn" className="font-semibold text-[#B03A20] hover:underline">
              all Learn topics
            </Link>{' '}
            or open the{' '}
            <Link href="/calculator" className="font-semibold text-[#B03A20] hover:underline">
              True Cost Calculator
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((a) => (
            <Link
              key={a.frontmatter.slug}
              href={`/learn/${a.frontmatter.slug}`}
              className="group flex flex-col justify-between rounded-3xl border border-[#E3DACF] bg-white p-6 transition-colors hover:border-[#B03A20] dark:border-white/12 dark:bg-[#1E1A15]"
            >
              <div>
                <h2 className="font-display text-lg font-semibold text-[#16130F] group-hover:text-[#B03A20] dark:text-white dark:group-hover:text-[#E9876C]">
                  {a.frontmatter.title}
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[#524B43] dark:text-white/75">
                  {a.frontmatter.description}
                </p>
              </div>
              <p className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#B03A20] dark:text-[#E9876C]">
                Read guide <ArrowRight className="h-3 w-3" />
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
