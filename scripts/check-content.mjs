import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

const BANNED_PATTERNS = [
  /\bTODO\b/i,
  /\bTBD\b/i,
  /coming\s+soon/i,
  /\[insert/i,
  /\blorem\b/i,
];

export function validateLearnDirectory(
  contentDir,
  { checkAll = false } = {},
) {
  if (!fs.existsSync(contentDir)) {
    return { checkedCount: 0, errors: [] };
  }

  const mdxFiles = fs
    .readdirSync(contentDir)
    .filter((f) => f.endsWith('.mdx'))
    .sort();

  const errors = [];
  const seenTitles = new Map();
  const seenSlugs = new Map();
  let checkedCount = 0;

  for (const file of mdxFiles) {
    const raw = fs.readFileSync(path.join(contentDir, file), 'utf8');
    const parsed = matter(raw);
    const fm = parsed.data;
    const status = fm.status || 'draft';

    if (!checkAll && status !== 'published') {
      continue;
    }

    checkedCount += 1;
    const slug = fm.slug || file.replace(/\.mdx$/, '');
    const title = String(fm.title || '');
    const description = String(fm.description || '');

    // (a) claims verified=true and non-empty sourceUrl
    const claimsPath = path.join(contentDir, `${slug}.claims.json`);
    if (fs.existsSync(claimsPath)) {
      const claims = JSON.parse(fs.readFileSync(claimsPath, 'utf8'));
      const unverified = claims.filter((c) => c.verified !== true);
      if (unverified.length > 0) {
        errors.push(
          `${file}: ${unverified.length} claim(s) have verified !== true`,
        );
      }
      const missingSourceUrl = claims.filter(
        (c) => typeof c.sourceUrl !== 'string' || c.sourceUrl.trim() === '',
      );
      if (missingSourceUrl.length > 0) {
        errors.push(
          `${file}: ${missingSourceUrl.length} claim(s) have an empty sourceUrl`,
        );
      }
    }

    // (b) at least 4 FAQs
    const faqs = Array.isArray(fm.faqs) ? fm.faqs : [];
    if (faqs.length < 4) {
      errors.push(`${file}: has ${faqs.length} FAQs (minimum 4 required)`);
    }

    // (c) calculator link
    const hasCalcLink =
      /<CalculatorCTA\b/.test(parsed.content) ||
      /\]\(\/(calculator|payoff|flow|us|uk|ca|au|in|ae)(\?|\)|#)/.test(
        parsed.content,
      );
    if (!hasCalcLink) {
      errors.push(`${file}: missing calculator link or <CalculatorCTA />`);
    }

    // (d) at least 3 internal links
    const internalLinks =
      parsed.content.match(/\]\(\/[a-z0-9/_-]+[^)]*\)/gi) || [];
    const ctaCount = (parsed.content.match(/<CalculatorCTA\b/g) || []).length;
    if (internalLinks.length + ctaCount < 3) {
      errors.push(
        `${file}: has ${internalLinks.length + ctaCount} internal links (minimum 3 required)`,
      );
    }

    // (e) duplicate title / slug
    if (seenTitles.has(title)) {
      errors.push(
        `${file}: duplicate title "${title}" (already used in ${seenTitles.get(title)})`,
      );
    } else {
      seenTitles.set(title, file);
    }

    if (seenSlugs.has(slug)) {
      errors.push(
        `${file}: duplicate slug "${slug}" (already used in ${seenSlugs.get(slug)})`,
      );
    } else {
      seenSlugs.set(slug, file);
    }

    // (f) title <= 60, description <= 155
    if (title.length === 0 || title.length > 60) {
      errors.push(`${file}: title length ${title.length} (must be 1..60)`);
    }
    if (description.length === 0 || description.length > 155) {
      errors.push(
        `${file}: description length ${description.length} (must be 1..155)`,
      );
    }

    // (g) no H1 inside MDX body (template renders the single <h1>)
    const h1Lines = parsed.content
      .split(/\r?\n/)
      .filter((line) => /^#\s+/.test(line.trim()));
    if (h1Lines.length > 0) {
      errors.push(
        `${file}: contains ${h1Lines.length} H1 heading(s) in MDX body (page template renders the single H1)`,
      );
    }

    // (h) banned strings
    for (const pattern of BANNED_PATTERNS) {
      if (pattern.test(raw)) {
        errors.push(`${file}: contains banned string matching ${pattern}`);
      }
    }
  }

  return { checkedCount, errors };
}

// CLI entrypoint
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'))
) {
  const args = process.argv.slice(2);
  const checkAll = args.includes('--all');
  const dirArgIdx = args.indexOf('--dir');
  const targetDir =
    dirArgIdx !== -1 && args[dirArgIdx + 1]
      ? path.resolve(args[dirArgIdx + 1])
      : path.resolve('content/learn');

  const { checkedCount, errors } = validateLearnDirectory(targetDir, {
    checkAll,
  });

  if (errors.length > 0) {
    console.error('check-content FAILED:');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `check-content PASSED: Validated ${checkedCount} article(s) in ${path.basename(targetDir)}.`,
  );
}
