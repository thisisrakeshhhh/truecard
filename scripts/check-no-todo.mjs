import fs from 'node:fs';
import path from 'node:path';

export function walkHtmlFiles(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkHtmlFiles(full));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      files.push(full);
    }
  }
  return files;
}

export function stripScriptsAndStyles(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
}

const CONFUSABLE_MAP = {
  '\u0410': 'A', '\u0430': 'a',
  '\u0412': 'B', '\u0432': 'b',
  '\u0421': 'C', '\u0441': 'c',
  '\u0415': 'E', '\u0435': 'e',
  '\u041D': 'H', '\u043D': 'h',
  '\u0406': 'I', '\u0456': 'i',
  '\u041A': 'K', '\u043A': 'k',
  '\u041C': 'M', '\u043C': 'm',
  '\u041E': 'O', '\u043E': 'o',
  '\u0420': 'P', '\u0440': 'p',
  '\u0422': 'T', '\u0442': 't',
  '\u0425': 'X', '\u0445': 'x',
};

export function normalizeVisiblePlaceholderText(raw) {
  const decoded = raw
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'");
  return decoded
    .normalize('NFKC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[\u0410\u0430\u0412\u0432\u0421\u0441\u0415\u0435\u041D\u043D\u0406\u0456\u041A\u043A\u041C\u043C\u041E\u043E\u0420\u0440\u0422\u0442\u0425\u0445]/g, (ch) => CONFUSABLE_MAP[ch] || ch);
}

const BANNED_VISIBLE_RE = /(\[?\bT[O0]DO\b|\bTBD\b|coming soon|\[insert|\blorem\b)/i;

const VISIBLE_LEAK_CHECKS = [
  { label: '{{', test: (s) => s.includes('{{') },
  { label: '>undefined<', test: (s) => s.includes('>undefined<') },
  { label: '>null<', test: (s) => s.includes('>null<') },
  { label: '[object Object]', test: (s) => s.includes('[object Object]') },
  { label: 'NaN', test: (s) => /\bNaN\b/.test(s) },
  {
    label: 'empty mailto:',
    test: (s) => /href=["']mailto:(?:["'?]|\s*$)/i.test(s),
  },
];

export function findVisibleLeaks(html) {
  const visible = stripScriptsAndStyles(html);
  const found = [];
  for (const check of VISIBLE_LEAK_CHECKS) {
    if (check.test(visible)) {
      found.push(check.label);
    }
  }
  return found;
}

export function loadEnvFiles(cwd = process.cwd()) {
  const merged = {};
  for (const filename of ['.env', '.env.production', '.env.local', '.env.production.local']) {
    const full = path.join(cwd, filename);
    if (!fs.existsSync(full)) continue;
    const raw = fs.readFileSync(full, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      let val = trimmed.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      merged[key] = val;
    }
  }
  return { ...merged, ...process.env };
}

const PLACEHOLDER_PATTERN = /(example|yourdomain|localhost|changeme)/i;

export function validateBuildEnv(env) {
  const errors = [];
  const isProdTarget = String(env.DEPLOY_TARGET || '').trim() === 'production';

  const siteUrl = env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl || siteUrl.trim() === '') {
    errors.push('NEXT_PUBLIC_SITE_URL is unset or empty.');
  } else {
    try {
      const parsed = new URL(siteUrl.trim());
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        errors.push(`NEXT_PUBLIC_SITE_URL must use http(s): ${siteUrl}`);
      }
      if (isProdTarget && PLACEHOLDER_PATTERN.test(siteUrl)) {
        errors.push(
          `NEXT_PUBLIC_SITE_URL contains placeholder text under DEPLOY_TARGET=production: ${siteUrl}`,
        );
      }
    } catch {
      errors.push(`NEXT_PUBLIC_SITE_URL is not a valid URL: ${siteUrl}`);
    }
  }

  const email = env.CONTACT_EMAIL || env.NEXT_PUBLIC_CONTACT_EMAIL;
  if (!email || email.trim() === '') {
    errors.push('CONTACT_EMAIL is unset or empty.');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.push(`CONTACT_EMAIL is not a valid email address: ${email}`);
  } else if (isProdTarget && PLACEHOLDER_PATTERN.test(email)) {
    errors.push(
      `CONTACT_EMAIL contains placeholder text under DEPLOY_TARGET=production: ${email}`,
    );
  }

  return errors;
}

export function validateOutDirectory(outDir, env = loadEnvFiles()) {
  const envErrors = validateBuildEnv(env);
  if (envErrors.length > 0) {
    return { scannedCount: 0, errors: envErrors };
  }

  if (!fs.existsSync(outDir)) {
    return {
      scannedCount: 0,
      errors: ['check-no-todo: out/ directory not found.'],
    };
  }

  const htmlFiles = walkHtmlFiles(outDir);
  const errors = [];

  for (const file of htmlFiles) {
    const rel = path.relative(outDir, file).replace(/\\/g, '/');
    if (rel === '404.html' || rel.includes('_not-found')) {
      continue;
    }
    const content = fs.readFileSync(file, 'utf8');
    const isNoIndex = /<meta\s+name="robots"\s+content="noindex/i.test(content);

    if (!isNoIndex) {
      const normalizedVisible = normalizeVisiblePlaceholderText(stripScriptsAndStyles(content));
      const bannedMatch = normalizedVisible.match(BANNED_VISIBLE_RE);
      if (bannedMatch || content.includes('[TODO') || content.includes('TODO')) {
        errors.push(`${rel}: contains banned placeholder text (${bannedMatch ? bannedMatch[0] : 'TODO'})`);
      }
    }

    const leaks = findVisibleLeaks(content);
    if (leaks.length > 0) {
      errors.push(`${rel}: contains visible leak(s): ${leaks.join(', ')}`);
    }
  }

  return { scannedCount: htmlFiles.length, errors };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) ===
    path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'))
) {
  const outDir = path.resolve('out');
  const { scannedCount, errors } = validateOutDirectory(outDir);

  if (errors.length > 0) {
    console.error('check-no-todo FAILED:');
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `check-no-todo PASSED: Scanned ${scannedCount} HTML files, 0 TODO or visible template/NaN leaks, and env vars valid.`,
  );
}
