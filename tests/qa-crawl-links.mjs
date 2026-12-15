const BASE = 'https://truecard.thisisrakesh21.workers.dev';
const ROUTES = [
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
];

async function main() {
  const htmls = await Promise.all(
    ROUTES.map((r) => fetch(`${BASE}${r}?x=${Math.random()}`).then((res) => res.text())),
  );
  const links = new Set();
  for (const html of htmls) {
    for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) {
      if (!m[1].startsWith('/_next/')) {
        links.add(m[1] || '/');
      }
    }
  }
  const broken = [];
  for (const link of links) {
    const res = await fetch(`${BASE}${link}?x=${Math.random()}`);
    if (res.status !== 200) {
      broken.push({ link, status: res.status });
    }
  }
  console.log(JSON.stringify({ totalLinks: links.size, broken }));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
