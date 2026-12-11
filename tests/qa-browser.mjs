import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const qaModulesDir = process.env.QA_MODULES_DIR;
const { chromium } = require(
  qaModulesDir ? path.join(qaModulesDir, 'playwright') : 'playwright',
);
const AxeBuilder = require(
  qaModulesDir
    ? path.join(qaModulesDir, '@axe-core/playwright')
    : '@axe-core/playwright',
).default;

const BASE_URL = (process.env.QA_BASE_URL || 'http://127.0.0.1:4173').replace(/\/+$/, '');
const CACHE_BUST = process.env.QA_CACHE_BUST === '1' ? `?x=${Date.now()}` : '';

const HTML_ROUTES = [
  '/',
  '/calculator',
  '/payoff',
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
];

const ASSET_ROUTES = ['/sitemap.xml', '/robots.txt', '/ads.txt', '/opengraph-image'];

const FORBIDDEN_STRINGS = [
  'Schumer',
  'Verified India',
  'regulator-verified',
  'Regulator-verified',
  'anchored to official',
  'truecard.app',
  'Advertisement',
  'Reserved Ad Space',
];

const results = [];
function record(id, description, expected, actual, pass) {
  results.push({ id, description, expected, actual, status: pass ? 'PASS' : 'FAIL' });
}

async function fetchRaw(route) {
  const sep = route.includes('?') ? '&' : '';
  const url = `${BASE_URL}${route}${CACHE_BUST ? CACHE_BUST.replace('?', sep || '?') : ''}`;
  const res = await fetch(url);
  const text = await res.text();
  return { status: res.status, text, url };
}

async function run() {
  // 1. Routes check
  for (const route of [...HTML_ROUTES, ...ASSET_ROUTES]) {
    const { status } = await fetchRaw(route);
    record(`B1-${route}`, `Route ${route} HTTP status`, '200', String(status), status === 200);
  }
  const notFound = await fetchRaw('/non-existent-qa-route-404');
  record('B1-404', 'Unknown route returns 404', '404', String(notFound.status), notFound.status === 404);

  // 2 & 3. SEO tags + Forbidden strings on raw HTML
  const titles = new Map();
  const descs = new Map();
  for (const route of HTML_ROUTES) {
    const { text } = await fetchRaw(route);
    const h1Count = (text.match(/<h1\b/gi) || []).length;
    record(`B2-H1-${route}`, `Single H1 on ${route}`, '1', String(h1Count), h1Count === 1);

    const titleMatch = text.match(/<title>([^<]*)<\/title>/i);
    const title = titleMatch ? titleMatch[1] : '';
    const uniqueTitle = title.length > 0 && !titles.has(title);
    titles.set(title, route);
    record(`B2-Title-${route}`, `Unique title on ${route}`, 'unique non-empty', title.slice(0, 45), uniqueTitle);

    const descMatch = text.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
    const desc = descMatch ? descMatch[1] : '';
    const uniqueDesc = desc.length > 0 && !descs.has(desc);
    descs.set(desc, route);
    record(`B2-Desc-${route}`, `Unique meta description on ${route}`, 'unique non-empty', desc.slice(0, 45), uniqueDesc);

    const canonMatch = text.match(/<link\s+rel="canonical"\s+href="([^"]*)"/i);
    const canon = canonMatch ? canonMatch[1] : '';
    const ogMatch = text.match(/<meta\s+property="og:url"\s+content="([^"]*)"/i);
    const ogUrl = ogMatch ? ogMatch[1] : '';
    record(`B2-Canon-${route}`, `Canonical matches og:url on ${route}`, 'canonical === og:url & ends with path', `${canon} | ${ogUrl}`, Boolean(canon && canon === ogUrl && (route === '/' ? (canon === BASE_URL || canon === `${BASE_URL}/`) : canon.endsWith(route))));

    // Forbidden strings + meta keywords
    const foundForbidden = FORBIDDEN_STRINGS.filter((s) => text.includes(s));
    const hasKeywordsMeta = /<meta\s+name="keywords"/i.test(text);
    if (hasKeywordsMeta) foundForbidden.push('meta name=keywords');
    record(`B3-${route}`, `No forbidden strings on ${route}`, 'none', foundForbidden.join(', ') || 'none', foundForbidden.length === 0);
  }

  // 4. Server HTML FAQ answers on /in and /us
  for (const route of ['/in', '/us']) {
    const { text } = await fetchRaw(route);
    const hasInFaq = route === '/in'
      ? text.includes('18% GST is mandatorily added') && text.includes('Dynamic Currency Conversion')
      : text.includes('Average daily balance') || text.includes('average daily balance');
    record(`B4-${route}`, `FAQ answers in raw HTML on ${route}`, 'present without JS', hasInFaq ? 'present' : 'missing', hasInFaq);
  }

  const browser = await chromium.launch({ channel: 'msedge', headless: true }).catch(() => chromium.launch({ headless: true }));
  const context = await browser.newContext({ acceptDownloads: true });
  const page = await context.newPage();

  const consoleErrors = [];
  const failedRequests = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(`${page.url()}: ${msg.text()}`);
  });
  page.on('requestfailed', (req) => {
    const err = req.failure()?.errorText || 'failed';
    if (err !== 'net::ERR_ABORTED') {
      failedRequests.push(`${req.url()} (${err})`);
    }
  });

  // 5. Calculator on /in
  await page.goto(`${BASE_URL}/in${CACHE_BUST}`, { waitUntil: 'networkidle' });
  const inText = await page.textContent('body');
  const hasDefaults =
    inText.includes('₹6,987') &&
    inText.includes('₹11,712') &&
    inText.includes('₹4,725') &&
    inText.includes('₹1,787');
  record('B5-IN-Defaults', '/in default numbers match Part 1A', 'net ₹6,987, gross ₹11,712, rewards ₹4,725, GST ₹1,787', hasDefaults ? 'all matched' : 'mismatch', hasDefaults);

  await page.getByText('I pay only the minimum (estimate)').click();
  await page.waitForTimeout(450);
  const inMinText = await page.textContent('body');
  const hasMinNet = inMinText.includes('₹15,660') || inMinText.includes('₹15,659');
  record('B5-IN-MinOn', '/in toggle min-payment ON -> net ~15,660', '₹15,660', hasMinNet ? 'matched' : 'mismatch', hasMinNet);

  await page.getByText('I pay only the minimum (estimate)').click();
  await page.waitForTimeout(450);
  const inOffText = await page.textContent('body');
  const hasOffNet = inOffText.includes('₹6,987');
  record('B5-IN-MinOff', '/in toggle min-payment OFF -> net 6,987', '₹6,987', hasOffNet ? '₹6,987' : 'mismatch', hasOffNet);

  // 6. Country tabs switching
  for (const [code, symbol] of [['us', '$'], ['uk', '£'], ['ca', 'CA$'], ['au', 'A$'], ['in', '₹'], ['ae', 'AED']]) {
    await page.goto(`${BASE_URL}/${code}${CACHE_BUST}`, { waitUntil: 'domcontentloaded' });
    const body = await page.textContent('body');
    record(`B6-${code}`, `Country /${code} shows currency ${symbol}`, symbol, body.includes(symbol) ? symbol : 'missing', body.includes(symbol));
  }

  // 7. Share link
  await page.goto(`${BASE_URL}/calculator${CACHE_BUST}`, { waitUntil: 'networkidle' });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const annualInput = page.getByLabel('Annual Fee');
  await annualInput.fill('250');
  const aprInput = page.getByLabel('Purchase APR');
  await aprInput.fill('19.5');
  const rewardsInput = page.getByLabel('Rewards Rate');
  await rewardsInput.fill('2');
  const lateFeeInput = page.getByLabel('Late Payment Fee');
  await lateFeeInput.fill('40');
  const forexInput = page.getByLabel('Forex Markup');
  await forexInput.fill('2.5');
  await page.waitForTimeout(450);
  const beforeVerdict = await page.locator('text=/This card (costs|nets) you/').first().textContent();
  await page.getByRole('button', { name: /Copy Share Link/i }).click();
  const sharedUrl = page.url();
  const ctx2 = await browser.newContext();
  const page2 = await ctx2.newPage();
  await page2.goto(sharedUrl, { waitUntil: 'networkidle' });
  await page2.waitForTimeout(450);
  const afterVerdict = await page2.locator('text=/This card (costs|nets) you/').first().textContent();
  await ctx2.close();
  record('B7-ShareLink', 'Share link preserves 5 inputs and verdict', beforeVerdict, afterVerdict, sharedUrl.includes('af=250') && beforeVerdict === afterVerdict);

  // 8. CSV export
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Export CSV/i }).click(),
  ]);
  const dlPath = await download.path();
  const csvContent = fs.readFileSync(dlPath, 'utf8');
  const csvOk = csvContent.includes('Category,Amount') && csvContent.includes('Net Yearly Cost After Rewards');
  record('B8-CSV', 'CSV export downloads with headers and rows', 'valid CSV', csvOk ? 'valid CSV' : 'invalid', csvOk);

  // 9. Payoff page cases
  await page.goto(`${BASE_URL}/payoff${CACHE_BUST}`, { waitUntil: 'networkidle' });
  await page.getByLabel('Current Balance', { exact: true }).fill('5000');
  await page.getByLabel('Purchase APR', { exact: true }).fill('20');
  await page.getByLabel('Monthly Payment', { exact: true }).fill('80');
  await page.waitForTimeout(400);
  const warnText = await page.textContent('body');
  const hasWarn = warnText.includes('Payment Too Low') && warnText.includes('Never');
  record('B9-NeverPays', 'Payoff 5000/20%/80 shows warning', 'Payment Too Low & Never', hasWarn ? 'matched' : 'missing', hasWarn);

  await page.getByLabel('Monthly Payment', { exact: true }).fill('200');
  await page.waitForTimeout(450);
  const payoffText = await page.textContent('body');
  const has33 = payoffText.includes('33 mo');
  record('B9-5000', 'Payoff 5000/20%/200 shows 33 mo', '33 mo', has33 ? '33 mo' : 'mismatch', has33);

  await page.getByRole('button', { name: /Month-by-Month Amortization Schedule/i }).click();
  const lastCell = await page.locator('table tbody tr').last().locator('td').last().textContent();
  record('B9-ScheduleEnd', 'Schedule last row ending balance is 0', '$0.00', lastCell, lastCell?.includes('0.00') ?? false);

  // 10. Input abuse
  await page.goto(`${BASE_URL}/calculator${CACHE_BUST}`, { waitUntil: 'networkidle' });
  await page.getByLabel('Annual Fee').fill('999999999999');
  await page.waitForTimeout(200);
  const abuseText = await page.textContent('body');
  record('B10-Abuse', 'Huge number input does not produce NaN', 'no NaN', abuseText.includes('NaN') ? 'NaN found' : 'no NaN', !abuseText.includes('NaN'));

  // 11. Theme toggle persistence
  const toggleBtn = page.getByRole('button', { name: /Switch to (dark|light) mode/i });
  await toggleBtn.click();
  const isDarkAfterClick = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  const isDarkAfterReload = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  record('B11-Theme', 'Theme toggle persists across reload', String(isDarkAfterClick), String(isDarkAfterReload), isDarkAfterClick && isDarkAfterReload);

  // 12. Mobile (375x667) & Tablet (768x1024)
  for (const [label, vp] of [['Mobile-375', { width: 375, height: 667 }], ['Tablet-768', { width: 768, height: 1024 }]]) {
    await page.setViewportSize(vp);
    await page.goto(`${BASE_URL}/calculator${CACHE_BUST}`, { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    record(`B12-${label}`, `No horizontal overflow on ${label}`, 'false', String(overflow), !overflow);
  }
  await page.setViewportSize({ width: 1280, height: 800 });

  // 13 & 14. Console, network & link crawl on key pages
  let badLinkFound = '';
  for (const route of HTML_ROUTES) {
    await page.goto(`${BASE_URL}${route}${CACHE_BUST}`, { waitUntil: 'domcontentloaded' });
    const hrefs = await page.evaluate(() => Array.from(document.querySelectorAll('a[href]')).map((a) => a.getAttribute('href')));
    for (const h of hrefs) {
      if (h && (/^https?:\/\/(www\.)?(rbi\.org\.in|cbic\.gov\.in)\/?$/i.test(h))) {
        badLinkFound = `${route} -> ${h}`;
      }
    }
  }
  record('B13-Console', 'Zero console errors across all pages', '0', String(consoleErrors.length), consoleErrors.length === 0);
  record('B13-Network', 'Zero failed network requests across all pages', '0', String(failedRequests.length), failedRequests.length === 0);
  record('B14-Links', 'No links to rbi.org.in or cbic.gov.in homepages', 'none', badLinkFound || 'none', !badLinkFound);

  // 15. Axe accessibility on /, /calculator, /in
  for (const route of ['/', '/calculator', '/in']) {
    await page.goto(`${BASE_URL}${route}${CACHE_BUST}`, { waitUntil: 'networkidle' });
    const axe = await new AxeBuilder({ page }).analyze();
    const serious = axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    record(`B15-Axe-${route}`, `Axe serious/critical violations on ${route}`, '0', serious.map((v) => v.id).join(', ') || '0', serious.length === 0);
  }

  await browser.close();

  console.log(JSON.stringify({ results, consoleErrors, failedRequests }, null, 2));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
