import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CONTACT_EMAIL,
  EDITORIAL_AUTHOR,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from './brand';

const SCAN_ROOTS = [
  'app',
  'components',
  'content',
  'data',
  'lib',
  'scripts',
  'public',
];

const ALLOWED_RELATIVE_PATHS = new Set([
  'lib/brand.ts',
  'lib/brand.test.ts',
]);

function collectFiles(rootDir: string, out: string[] = []): string[] {
  if (!fs.existsSync(rootDir)) return out;
  for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
    const full = path.join(rootDir, entry.name);
    if (entry.isDirectory()) {
      collectFiles(full, out);
    } else if (
      /\.(ts|tsx|js|mjs|cjs|mdx|md|json|txt|xml|svg)$/i.test(entry.name)
    ) {
      out.push(full);
    }
  }
  return out;
}

describe('centralized brand constants', () => {
  it('exports non-empty brand constants', () => {
    expect(SITE_NAME).toBe('TrueCard');
    expect(SITE_TAGLINE.length).toBeGreaterThan(5);
    expect(EDITORIAL_AUTHOR).toBe(`${SITE_NAME} Editorial`);
    expect(CONTACT_EMAIL).toContain('@');
    expect(SITE_URL).toMatch(/^https?:\/\//);
  });

  it('has no hardcoded literal "TrueCard" in source/content/public files outside lib/brand.ts', () => {
    const cwd = process.cwd();
    const violations: string[] = [];

    for (const root of SCAN_ROOTS) {
      const absRoot = path.join(cwd, root);
      for (const file of collectFiles(absRoot)) {
        const rel = path.relative(cwd, file).replace(/\\/g, '/');
        if (
          ALLOWED_RELATIVE_PATHS.has(rel) ||
          /(^|\/)(CHANGELOG|corrections)/i.test(rel)
        ) {
          continue;
        }
        const content = fs.readFileSync(file, 'utf8');
        // Strip known internal CSS/storage/temp identifiers, then check case-insensitively
        const stripped = content
          .replace(/truecard-theme-v2/g, '')
          .replace(/truecard-slider/g, '')
          .replace(/truecard-(?:world-)?gate-/g, '');
        if (/true\s?card/i.test(stripped)) {
          violations.push(rel);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
