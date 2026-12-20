import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MDXRemote } from 'next-mdx-remote/rsc';
import type { ReactNode } from 'react';
import { ArticleDisclaimer } from '@/components/learn/ArticleDisclaimer';
import { CalculatorCTA } from '@/components/learn/CalculatorCTA';
import { FaqSection } from '@/components/learn/FaqSection';
import { KeyTakeaway } from '@/components/learn/KeyTakeaway';
import { RelatedArticles } from '@/components/learn/RelatedArticles';
import { SourcesList } from '@/components/learn/SourcesList';
import { TableOfContents } from '@/components/learn/TableOfContents';
import { WorkedExample } from '@/components/learn/WorkedExample';
import { Breadcrumbs } from '@/components/seo/Breadcrumbs';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  CATEGORY_SLUGS,
  getAllArticles,
  getArticleBySlug,
  slugifyHeading,
} from '@/lib/learn/content';
import { EDITORIAL_AUTHOR, SITE_NAME } from '@/lib/brand';
import { buildFaqJsonLd, SITE_URL } from '@/lib/seo';

export function generateStaticParams() {
  const articles = getAllArticles();
  if (articles.length === 0) {
    return [{ slug: 'guides' }];
  }
  return articles.map((a) => ({
    slug: a.frontmatter.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    return {
      title: `Credit Card Guides — ${SITE_NAME}`,
      robots: { index: false, follow: false },
    };
  }

  return {
    title: article.frontmatter.title,
    description: article.frontmatter.description,
    alternates: { canonical: `${SITE_URL}/learn/${slug}` },
    openGraph: {
      url: `${SITE_URL}/learn/${slug}`,
      type: 'article',
    },
  };
}

function textFromNode(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(textFromNode).join('');
  }
  if (node && typeof node === 'object' && 'props' in node) {
    return textFromNode((node as { props?: { children?: ReactNode } }).props?.children);
  }
  return '';
}

const mdxComponents = {
  KeyTakeaway,
  WorkedExample,
  CalculatorCTA,
  h2: ({ children }: { children?: ReactNode }) => {
    const id = slugifyHeading(textFromNode(children));
    return (
      <h2
        id={id}
        className="mt-8 mb-3 scroll-mt-24 font-display text-2xl font-semibold tracking-[-0.02em] text-[#16130F] dark:text-white"
      >
        {children}
      </h2>
    );
  },
  p: ({ children }: { children?: ReactNode }) => (
    <p className="mb-4 text-sm sm:text-base leading-relaxed text-[#3E3730] dark:text-white/80">
      {children}
    </p>
  ),
  ul: ({ children }: { children?: ReactNode }) => (
    <ul className="mb-4 list-disc space-y-2 pl-5 text-sm sm:text-base text-[#3E3730] dark:text-white/80">
      {children}
    </ul>
  ),
  a: ({ href = '', children }: { href?: string; children?: ReactNode }) => (
    <Link
      href={href}
      className="font-semibold text-[#B03A20] hover:underline dark:text-[#E9876C]"
    >
      {children}
    </Link>
  ),
};

export default async function LearnArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) {
    if (slug === 'guides' && getAllArticles().length === 0) {
      return (
        <div className="mx-auto max-w-4xl px-6 py-12">
          <Breadcrumbs items={[{ label: 'Learn', href: '/learn' }]} />
          <h1 className="font-display text-3xl font-semibold text-[#16130F] dark:text-white">
            Credit Card Guides
          </h1>
          <p className="mt-3 text-sm text-[#524B43] dark:text-white/75">
            Guides are currently in editorial review. Explore our{' '}
            <Link
              href="/calculator"
              className="font-semibold text-[#B03A20] hover:underline"
            >
              True Cost Calculator
            </Link>{' '}
            or{' '}
            <Link
              href="/payoff"
              className="font-semibold text-[#B03A20] hover:underline"
            >
              Payoff Calculator
            </Link>
            .
          </p>
        </div>
      );
    }
    notFound();
  }

  const { frontmatter, content, claims, headings } = article;
  const all = getAllArticles();
  const related = all.filter((a) =>
    frontmatter.relatedSlugs.includes(a.frontmatter.slug),
  );

  const catSlug = CATEGORY_SLUGS[frontmatter.category];

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 sm:py-12">
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'Article',
            headline: frontmatter.title,
            description: frontmatter.description,
            dateModified: frontmatter.updated,
            author: { '@type': 'Organization', name: EDITORIAL_AUTHOR },
            mainEntityOfPage: `${SITE_URL}/learn/${frontmatter.slug}`,
          },
          buildFaqJsonLd(frontmatter.faqs),
          {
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
                name: frontmatter.category,
                item: `${SITE_URL}/learn/category/${catSlug}`,
              },
              {
                '@type': 'ListItem',
                position: 4,
                name: frontmatter.title,
                item: `${SITE_URL}/learn/${frontmatter.slug}`,
              },
            ],
          },
        ]}
      />

      <Breadcrumbs
        items={[
          { label: 'Learn', href: '/learn' },
          {
            label: frontmatter.category,
            href: `/learn/category/${catSlug}`,
          },
          { label: frontmatter.title },
        ]}
      />

      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        <article className="lg:col-span-8">
          <header className="mb-6 border-b border-[#E3DACF] pb-5 dark:border-white/12">
            <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5C544B] dark:text-white/70">
              <span>{frontmatter.category}</span>
              <span>•</span>
              <span>{frontmatter.readingMinutes} min read</span>
              <span>•</span>
              <span>Last updated: {frontmatter.updated}</span>
            </div>
            <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-[#16130F] sm:text-4xl dark:text-white">
              {frontmatter.title}
            </h1>
          </header>

          <MDXRemote source={content} components={mdxComponents} />

          <FaqSection faqs={frontmatter.faqs} />
          <SourcesList claims={claims} />
          <RelatedArticles articles={related} />
          <ArticleDisclaimer updated={frontmatter.updated} />
        </article>

        <aside className="space-y-6 lg:sticky lg:top-20 lg:col-span-4">
          <TableOfContents headings={headings} />
        </aside>
      </div>
    </div>
  );
}
