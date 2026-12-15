import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://truecard.thisisrakesh21.workers.dev';
const RAND = Math.floor(Math.random() * 1e9);

const LIVE_200_ROUTES = [
  '/',
  '/calculator',
  '/payoff',
  '/flow',
  '/us',
  '/uk',
  '/ca',
  '/au',
  '/in',
  '/ae',
  '/about',
  '/contact',
  '/privacy-policy',
  '/terms',
  '/disclaimer',
  '/editorial-policy',
  '/corrections',
  '/sitemap.xml',
  '/robots.txt',
  '/ads.txt',
];

const HTML_ROUTES = LIVE_200_ROUTES.filter(
  (r) => !r.endsWith('.xml') && !r.endsWith('.txt'),
);

const COUNTRY_ROUTES = ['/in', '/us', '/uk', '/ca', '/au', '/ae'];

const DRAFT_SLUGS = fs
  .readdirSync(path.resolve('content/learn'))
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => f.replace(/\.mdx$/, ''));

const FORBIDDEN = [
  'TODO',
  'TBD',
  'coming soon',
  '[insert',
  'lorem',
  'Schumer',
  'truecard.app',
  'Regulator-verified',
  'Advertisement',
  'Reserved Ad Space',
  'data collection',
];

async function fetchText(route) {
  const sep = route.includes('?') ? '&' : '?';
  const url = `${BASE}${route}${sep}x=${RAND}`;
  const res = await fetch(url, { redirect: 'follow' });
  const text = await res.text();
  return { status: res.status, text, url };
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x27;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

async function main() {
  const results = {
    part1_routes: [],
    part1_404: null,
    part1_drafts_404: [],
    part1_sitemap: {},
    part1_learn_noindex: null,
    part1_brain: {},
    part1_seo: [],
    part1_forbidden: [],
    part1_dates: [],
    part4: {},
  };

  // 1.1 Routes 200 + 404
  for (const r of LIVE_200_ROUTES) {
    const { status } = await fetchText(r);
    results.part1_routes.push({ route: r, status, pass: status === 200 });
  }
  const notFound = await fetchText('/nonexistent-qa-route-404');
  results.part1_404 = {
    route: '/nonexistent-qa-route-404',
    status: notFound.status,
    pass: notFound.status === 404,
  };

  // 1.2 Drafts 404, sitemap, /learn noindex, /brain/present-bias
  for (const slug of DRAFT_SLUGS) {
    const { status } = await fetchText(`/learn/${slug}`);
    results.part1_drafts_404.push({
      route: `/learn/${slug}`,
      status,
      pass: status === 404,
    });
  }

  const sitemap = await fetchText('/sitemap.xml');
  results.part1_sitemap = {
    status: sitemap.status,
    hasLearn: /\/learn/i.test(sitemap.text),
    hasBrain: /\/brain\/present-bias/i.test(sitemap.text),
  };

  const learnPage = await fetchText('/learn');
  const learnRobots =
    /<meta\s+name="robots"\s+content="([^"]+)"/i.exec(learnPage.text)?.[1] ??
    '';
  results.part1_learn_noindex = {
    status: learnPage.status,
    robots: learnRobots,
    pass:
      learnPage.status === 200 &&
      learnRobots.toLowerCase().includes('noindex') &&
      learnRobots.toLowerCase().includes('nofollow'),
  };

  const brainPage = await fetchText('/brain/present-bias');
  const brainRobots =
    /<meta\s+name="robots"\s+content="([^"]+)"/i.exec(brainPage.text)?.[1] ??
    '';
  const homePage = await fetchText('/');
  const footerMatch = /<footer[\s\S]*?<\/footer>/i.exec(homePage.text)?.[0] ?? '';
  results.part1_brain = {
    status: brainPage.status,
    robots: brainRobots,
    inSitemap: results.part1_sitemap.hasBrain,
    inFooter: /\/brain\/present-bias/i.test(footerMatch),
  };

  // 1.3 & 1.4 SEO + Forbidden strings on all HTML routes
  const titles = new Map();
  const descs = new Map();

  for (const r of HTML_ROUTES) {
    const { text } = await fetchText(r);
    const h1Count = (text.match(/<h1\b/gi) || []).length;
    const title = /<title>([^<]*)<\/title>/i.exec(text)?.[1] ?? '';
    const desc =
      /<meta\s+name="description"\s+content="([^"]*)"/i.exec(text)?.[1] ?? '';
    const canonical =
      /<link\s+rel="canonical"\s+href="([^"]*)"/i.exec(text)?.[1] ?? '';
    const ogUrl =
      /<meta\s+property="og:url"\s+content="([^"]*)"/i.exec(text)?.[1] ?? '';
    const expectedCanonical = r === '/' ? BASE : `${BASE}${r}`;

    // JSON-LD
    const jsonLdMatches = [
      ...text.matchAll(
        /<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi,
      ),
    ];
    let jsonLdValid = jsonLdMatches.length > 0;
    for (const m of jsonLdMatches) {
      try {
        JSON.parse(m[1]);
      } catch {
        jsonLdValid = false;
      }
    }

    if (titles.has(title)) titles.get(title).push(r);
    else titles.set(title, [r]);
    if (descs.has(desc)) descs.get(desc).push(r);
    else descs.set(desc, [r]);

    results.part1_seo.push({
      route: r,
      h1Count,
      title,
      descLen: desc.length,
      canonical,
      expectedCanonical,
      canonicalOk: canonical === expectedCanonical,
      ogUrl,
      ogOk: ogUrl === canonical,
      jsonLdCount: jsonLdMatches.length,
      jsonLdValid,
    });

    // Forbidden strings (case-sensitive for TODO/TBD/Schumer/Regulator-verified/Advertisement/Reserved Ad Space, case-insensitive check too)
    const hits = [];
    for (const f of FORBIDDEN) {
      const rx = new RegExp(f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      if (rx.test(text)) {
        hits.push(f);
      }
    }
    if (hits.length > 0) {
      results.part1_forbidden.push({ route: r, hits });
    }
  }

  results.duplicateTitles = [...titles.entries()].filter(([, rs]) => rs.length > 1);
  results.duplicateDescs = [...descs.entries()].filter(([, rs]) => rs.length > 1);

  // 1.5 & Part 4 on country pages
  results.part4.externalLinks = [];
  for (const r of COUNTRY_ROUTES) {
    const { text } = await fetchText(r);
    const plain = stripTags(text);

    const lastUpdatedMatches = [
      ...plain.matchAll(/Last updated[:\s]+([A-Za-z0-9,\s-]{4,30})/gi),
    ].map((m) => m[1].trim());
    const rateCheckedMatches = [
      ...plain.matchAll(/Checked on[:\s]+([A-Za-z0-9,\s-]{4,30})/gi),
    ].map((m) => m[1].trim());
    const lastReviewedMatches = [
      ...plain.matchAll(/Last reviewed[:\s]+([A-Za-z0-9,\s-]{4,30})/gi),
    ].map((m) => m[1].trim());

    results.part1_dates.push({
      route: r,
      lastUpdatedMatches,
      rateCheckedMatches,
      lastReviewedMatches,
    });

    // External links in main content
    const extLinks = [
      ...text.matchAll(/<a[^>]+href="(https?:\/\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/gi),
    ]
      .map((m) => ({
        route: r,
        href: m[1],
        text: stripTags(m[2]),
        isBareHomepage: /^https?:\/\/[^/]+\/?$/.test(m[1]),
      }))
      .filter((l) => !l.href.includes('truecard.thisisrakesh21.workers.dev'));
    results.part4.externalLinks.push(...extLinks);

    if (r === '/in') {
      // R1..R5 checks using dash-agnostic regexes
      const minDueFaq =
        /What happens if I pay only the Minimum Amount Due[^<]*<\/summary>[\s\S]*?<\/details>/i.exec(
          text,
        )?.[0] ||
        /What happens if I pay only the Minimum Amount Due[\s\S]{0,600}/i.exec(
          plain,
        )?.[0] ||
        '';
      results.part4.r1_minDueHas5Pct = /\(5%\)|5% of/i.test(minDueFaq);
      results.part4.r2_aprCitesRbi =
        /Typical Indian Card APR[\s\S]{0,400}RBI Master Direction/i.test(plain);
      results.part4.r3_dccHas3to5Pct = /3.{1,3}5%\s*DCC/i.test(plain);
      results.part4.r4_has45to50Days = /45.{1,3}50\s*day/i.test(plain);
      results.part4.r5_has020to050 = /0\.20.{1,3}0\.50/i.test(plain);
    }
  }

  console.log(JSON.stringify(results, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
