import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('out');

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walk(full));
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      files.push(full);
    }
  }
  return files;
}

if (!fs.existsSync(outDir)) {
  console.error('check-no-todo: out/ directory not found.');
  process.exit(1);
}

const htmlFiles = walk(outDir);
const violations = [];

for (const file of htmlFiles) {
  const rel = path.relative(outDir, file).replace(/\\/g, '/');
  if (rel === '404.html' || rel.includes('_not-found')) {
    continue;
  }
  const content = fs.readFileSync(file, 'utf8');
  if (/<meta\s+name="robots"\s+content="noindex/i.test(content)) {
    continue;
  }
  if (content.includes('[TODO') || content.includes('TODO')) {
    violations.push(rel);
  }
}

if (violations.length > 0) {
  console.error('check-no-todo FAILED: Found TODO text in indexable HTML:');
  for (const v of violations) {
    console.error(`  - ${v}`);
  }
  process.exit(1);
}

console.log(`check-no-todo PASSED: Scanned ${htmlFiles.length} HTML files, 0 TODO leaks on indexable pages.`);
