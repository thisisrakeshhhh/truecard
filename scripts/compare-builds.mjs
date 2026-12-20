import fs from 'node:fs';
import path from 'node:path';

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else if (entry.isFile()) {
      out.push(full);
    }
  }
  return out;
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTitle(html) {
  const m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  return m ? decodeHtmlEntities(m[1]) : '';
}

function extractCanonical(html) {
  const linkTags = html.match(/<link\b[^>]*>/gi) || [];
  for (const tag of linkTags) {
    if (/rel=["']canonical["']/i.test(tag)) {
      const href = /href=["']([^"']*)["']/i.exec(tag);
      return href ? href[1].trim() : '';
    }
  }
  return '';
}

function normalizeImageQueryHashes(val) {
  return val.replace(/(\/(?:opengraph-image|icon\.svg))\?[a-f0-9]+/gi, '$1?HASH');
}

function extractMetaTags(html) {
  const metas = [];
  const tags = html.match(/<meta\b[^>]*>/gi) || [];
  for (const tag of tags) {
    const nameMatch = /(?:name|property)=["']([^"']+)["']/i.exec(tag);
    if (!nameMatch) continue;
    const key = nameMatch[1].trim();
    const contentMatch = /content=["']([^"']*)["']/i.exec(tag);
    const content = contentMatch
      ? normalizeImageQueryHashes(decodeHtmlEntities(contentMatch[1]))
      : '';
    metas.push(`${key}=${content}`);
  }
  return metas.sort();
}

function extractJsonLd(html) {
  const blocks = [];
  const regex =
    /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = regex.exec(html)) !== null) {
    try {
      blocks.push(JSON.parse(m[1]));
    } catch {
      blocks.push(m[1].trim());
    }
  }
  return blocks;
}

function extractVisibleBodyText(html) {
  const bodyMatch = /<body\b[^>]*>([\s\S]*?)<\/body>/i.exec(html);
  const rawBody = bodyMatch ? bodyMatch[1] : html;
  const cleaned = rawBody
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ');
  return decodeHtmlEntities(cleaned);
}

function parseHtmlSummary(html) {
  return {
    title: extractTitle(html),
    canonical: extractCanonical(html),
    metas: extractMetaTags(html),
    jsonLd: extractJsonLd(html),
    bodyText: extractVisibleBodyText(html),
  };
}

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function compareHtmlPage(relPath, htmlA, htmlB) {
  const a = parseHtmlSummary(htmlA);
  const b = parseHtmlSummary(htmlB);
  const diffs = [];

  if (a.title !== b.title) {
    diffs.push(`title: "${a.title}" !== "${b.title}"`);
  }
  if (a.canonical !== b.canonical) {
    diffs.push(`canonical: "${a.canonical}" !== "${b.canonical}"`);
  }
  if (!deepEqual(a.metas, b.metas)) {
    const setA = new Set(a.metas);
    const setB = new Set(b.metas);
    const removed = a.metas.filter((x) => !setB.has(x));
    const added = b.metas.filter((x) => !setA.has(x));
    diffs.push(
      `meta diffs: -${JSON.stringify(removed)} +${JSON.stringify(added)}`,
    );
  }
  if (!deepEqual(a.jsonLd, b.jsonLd)) {
    diffs.push(
      `jsonLd differs:\n  A: ${JSON.stringify(a.jsonLd)}\n  B: ${JSON.stringify(b.jsonLd)}`,
    );
  }
  if (a.bodyText !== b.bodyText) {
    diffs.push(
      `bodyText differs (len ${a.bodyText.length} vs ${b.bodyText.length}):\n  A: ${a.bodyText.slice(0, 200)}\n  B: ${b.bodyText.slice(0, 200)}`,
    );
  }

  return diffs;
}

export function compareBuildDirs(dirA, dirB) {
  const filesA = walkFiles(dirA).map((f) =>
    path.relative(dirA, f).replace(/\\/g, '/'),
  );
  const filesB = walkFiles(dirB).map((f) =>
    path.relative(dirB, f).replace(/\\/g, '/'),
  );

  const nonHashedA = new Set(
    filesA.filter((f) => !f.startsWith('_next/static/')),
  );
  const nonHashedB = new Set(
    filesB.filter((f) => !f.startsWith('_next/static/')),
  );

  const addedPages = [...nonHashedB].filter((f) => !nonHashedA.has(f)).sort();
  const removedPages = [...nonHashedA].filter((f) => !nonHashedB.has(f)).sort();

  const htmlPages = [...nonHashedA]
    .filter((f) => f.endsWith('.html') && nonHashedB.has(f))
    .sort();

  const pageReports = [];
  let differingPages = 0;

  for (const rel of htmlPages) {
    const htmlA = fs.readFileSync(path.join(dirA, rel), 'utf8');
    const htmlB = fs.readFileSync(path.join(dirB, rel), 'utf8');
    const diffs = compareHtmlPage(rel, htmlA, htmlB);
    if (diffs.length > 0) differingPages += 1;
    pageReports.push({ page: rel, status: diffs.length === 0 ? 'IDENTICAL' : 'DIFF', diffs });
  }

  const textAssets = ['sitemap.xml', 'robots.txt', 'ads.txt'];
  const assetReports = [];
  for (const asset of textAssets) {
    const pA = path.join(dirA, asset);
    const pB = path.join(dirB, asset);
    const exA = fs.existsSync(pA);
    const exB = fs.existsSync(pB);
    if (!exA && !exB) {
      assetReports.push({ asset, status: 'ABSENT_IN_BOTH' });
    } else if (exA !== exB) {
      assetReports.push({ asset, status: `PRESENCE_DIFF (${exA} vs ${exB})` });
      differingPages += 1;
    } else {
      const cA = fs.readFileSync(pA, 'utf8').replace(/\r\n/g, '\n').trim();
      const cB = fs.readFileSync(pB, 'utf8').replace(/\r\n/g, '\n').trim();
      if (cA === cB) {
        assetReports.push({ asset, status: 'IDENTICAL' });
      } else {
        assetReports.push({ asset, status: 'DIFF' });
        differingPages += 1;
      }
    }
  }

  return {
    addedPages,
    removedPages,
    pageReports,
    assetReports,
    differingPages,
  };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) ===
    path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'))
) {
  const [dirA, dirB] = process.argv.slice(2);
  if (!dirA || !dirB) {
    console.error('Usage: node scripts/compare-builds.mjs <dirA> <dirB>');
    process.exit(1);
  }
  const result = compareBuildDirs(path.resolve(dirA), path.resolve(dirB));
  console.log(`Added non-hashed files:   ${result.addedPages.length}`);
  result.addedPages.forEach((p) => console.log(`  + ${p}`));
  console.log(`Removed non-hashed files: ${result.removedPages.length}`);
  result.removedPages.forEach((p) => console.log(`  - ${p}`));
  console.log('\nHTML Pages:');
  for (const r of result.pageReports) {
    console.log(`  ${r.page}: ${r.status}`);
    for (const d of r.diffs) {
      console.log(`    ${d}`);
    }
  }
  console.log('\nText/XML Assets:');
  for (const a of result.assetReports) {
    console.log(`  ${a.asset}: ${a.status}`);
  }
  console.log(
    `\nSummary: ${result.pageReports.length} HTML page(s) compared, ${result.differingPages} difference(s), ${result.addedPages.length} added, ${result.removedPages.length} removed.`,
  );
  if (
    result.differingPages > 0 ||
    result.addedPages.length > 0 ||
    result.removedPages.length > 0
  ) {
    process.exit(1);
  }
}
