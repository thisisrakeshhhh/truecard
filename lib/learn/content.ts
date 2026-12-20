import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { SITE_NAME } from '@/lib/brand';
import {
  CATEGORY_SLUGS,
  LEARN_CATEGORIES,
  slugToCategory,
  type ArticleClaim,
  type ArticleFaq,
  type ArticleFrontmatter,
  type LearnArticle,
  type LearnCategory,
  type TocHeading,
} from './constants';

export {
  CATEGORY_SLUGS,
  LEARN_CATEGORIES,
  slugToCategory,
  type ArticleClaim,
  type ArticleFaq,
  type ArticleFrontmatter,
  type LearnArticle,
  type LearnCategory,
  type TocHeading,
};

const CONTENT_DIR = path.join(process.cwd(), 'content', 'learn');

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function extractH2Headings(mdxBody: string): TocHeading[] {
  const headings: TocHeading[] = [];
  for (const line of mdxBody.split(/\r?\n/)) {
    const match = /^##\s+(.+)$/.exec(line.trim());
    if (match) {
      const text = match[1].trim();
      headings.push({ id: slugifyHeading(text), text });
    }
  }
  return headings;
}

export function countWords(mdxBody: string): number {
  const plain = mdxBody
    .replace(/<[^>]+>/g, ' ')
    .replace(/[#*`>\-[\]()]/g, ' ')
    .trim();
  if (!plain) return 0;
  return plain.split(/\s+/).length;
}

export function isShowDraftsEnabled(): boolean {
  return (
    process.env.NODE_ENV !== 'production' &&
    process.env.SHOW_DRAFTS === 'true'
  );
}

export function getAllArticles(options?: {
  includeDrafts?: boolean;
  contentDir?: string;
}): LearnArticle[] {
  const dir = options?.contentDir ?? CONTENT_DIR;
  if (!fs.existsSync(dir)) {
    return [];
  }

  const includeDrafts = options?.includeDrafts ?? isShowDraftsEnabled();
  const files = fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.mdx'))
    .sort();

  const articles: LearnArticle[] = [];

  for (const file of files) {
    const raw = fs
      .readFileSync(path.join(dir, file), 'utf8')
      .replace(/\{\{SITE_NAME\}\}/g, SITE_NAME);
    const parsed = matter(raw);
    const data = parsed.data as Partial<ArticleFrontmatter>;
    const slug = data.slug ?? file.replace(/\.mdx$/, '');
    const status = data.status ?? 'draft';

    if (!includeDrafts && status !== 'published') {
      continue;
    }

    const claimsPath = path.join(dir, `${slug}.claims.json`);
    let claims: ArticleClaim[] = [];
    if (fs.existsSync(claimsPath)) {
      claims = JSON.parse(
        fs.readFileSync(claimsPath, 'utf8'),
      ) as ArticleClaim[];
    }

    const frontmatter: ArticleFrontmatter = {
      title: data.title ?? slug,
      description: data.description ?? '',
      slug,
      category: data.category ?? 'Credit Card Traps',
      country: data.country ?? 'global',
      status,
      updated: data.updated ?? '',
      relatedSlugs: Array.isArray(data.relatedSlugs) ? data.relatedSlugs : [],
      calculator: data.calculator ?? 'calculator',
      readingMinutes: Number(data.readingMinutes) || 5,
      faqs: Array.isArray(data.faqs) ? data.faqs : [],
    };

    articles.push({
      frontmatter,
      content: parsed.content,
      claims,
      headings: extractH2Headings(parsed.content),
      wordCount: countWords(parsed.content),
    });
  }

  return articles;
}

export function getPublishedArticles(): LearnArticle[] {
  return getAllArticles({ includeDrafts: false });
}

export function getArticleBySlug(
  slug: string,
  options?: { includeDrafts?: boolean },
): LearnArticle | undefined {
  return getAllArticles(options).find((a) => a.frontmatter.slug === slug);
}
