import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  findVisibleLeaks,
  validateBuildEnv,
  validateOutDirectory,
} from '../../scripts/check-no-todo.mjs';

const tempDirs: string[] = [];

function makeTempOutDir() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tc-check-html-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

const validEnv = {
  NODE_ENV: 'test' as const,
  NEXT_PUBLIC_SITE_URL: 'https://example.org',
  CONTACT_EMAIL: 'editor@example.org',
};

describe('check-no-todo build guard', () => {
  it('validates NEXT_PUBLIC_SITE_URL and CONTACT_EMAIL', () => {
    expect(validateBuildEnv(validEnv)).toEqual([]);
    expect(
      validateBuildEnv({ NEXT_PUBLIC_SITE_URL: '', CONTACT_EMAIL: 'a@b.com' })
        .length,
    ).toBe(1);
    expect(
      validateBuildEnv({
        NEXT_PUBLIC_SITE_URL: 'not-a-url',
        CONTACT_EMAIL: 'a@b.com',
      }).length,
    ).toBe(1);
    expect(
      validateBuildEnv({
        NEXT_PUBLIC_SITE_URL: 'https://example.org',
        CONTACT_EMAIL: 'invalid-email',
      }).length,
    ).toBe(1);

    // Placeholders allowed when DEPLOY_TARGET=local
    expect(
      validateBuildEnv({
        DEPLOY_TARGET: 'local',
        NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
        CONTACT_EMAIL: 'contact@example.com',
      }),
    ).toEqual([]);

    // Placeholders rejected when DEPLOY_TARGET=production
    for (const bad of ['example', 'yourdomain', 'localhost', 'changeme']) {
      expect(
        validateBuildEnv({
          DEPLOY_TARGET: 'production',
          NEXT_PUBLIC_SITE_URL: `https://${bad}.com`,
          CONTACT_EMAIL: 'team@realbankcalc.org',
        }).length,
      ).toBe(1);
      expect(
        validateBuildEnv({
          DEPLOY_TARGET: 'production',
          NEXT_PUBLIC_SITE_URL: 'https://realbankcalc.org',
          CONTACT_EMAIL: `team@${bad}.com`,
        }).length,
      ).toBe(1);
    }
  });

  it('detects {{, >undefined<, >null<, [object Object], and NaN in visible HTML while ignoring script payloads', () => {
    expect(
      findVisibleLeaks(
        '<html><body><p>Clean text</p><script>self.__next_f.push([1,{"err":null,"x":"{{ignored}}"}])</script></body></html>',
      ),
    ).toEqual([]);

    expect(findVisibleLeaks('<html><body><p>{{SITE_NAME}}</p></body></html>')).toEqual([
      '{{',
    ]);
    expect(findVisibleLeaks('<html><body><span>undefined</span></body></html>')).toEqual([
      '>undefined<',
    ]);
    expect(findVisibleLeaks('<html><body><span>null</span></body></html>')).toEqual([
      '>null<',
    ]);
    expect(
      findVisibleLeaks('<html><body><p>[object Object]</p></body></html>'),
    ).toEqual(['[object Object]']);
    expect(findVisibleLeaks('<html><body><p>Cost: NaN</p></body></html>')).toEqual([
      'NaN',
    ]);
    expect(
      findVisibleLeaks('<html><body><a href="mailto:?subject=Hi">Email</a></body></html>'),
    ).toEqual(['empty mailto:']);
    expect(
      findVisibleLeaks('<html><body><a href="mailto:team@example.org?subject=Hi">Email</a></body></html>'),
    ).toEqual([]);
  });

  it('fails validateOutDirectory on visible leaks or missing env', () => {
    const dir = makeTempOutDir();
    fs.writeFileSync(
      path.join(dir, 'index.html'),
      '<html><body><p>Value is NaN</p></body></html>',
    );

    const res = validateOutDirectory(dir, validEnv);
    expect(res.errors.some((e) => e.includes('NaN'))).toBe(true);

    const envRes = validateOutDirectory(dir, { NODE_ENV: 'test' as const });
    expect(envRes.errors.length).toBe(2);
  });

  it('catches TBD, coming soon, [insert, lorem, NFKC lookalikes, and HTML entities in visible text', () => {
    const samples = [
      '<html><body><p>Rate is TBD</p></body></html>',
      '<html><body><p>Feature Coming Soon</p></body></html>',
      '<html><body><p>[insert source]</p></body></html>',
      '<html><body><p>Lorem ipsum dolor</p></body></html>',
      '<html><body><p>&#84;ODO item</p></body></html>',
      '<html><body><p>ＴＯＤＯ fullwidth</p></body></html>',
      '<html><body><p>ТODO cyrillic T</p></body></html>',
      '<html><body><p>T0DO zero</p></body></html>',
    ];
    for (const html of samples) {
      const dir = makeTempOutDir();
      fs.writeFileSync(path.join(dir, 'index.html'), html);
      const res = validateOutDirectory(dir, validEnv);
      expect(res.errors.length).toBeGreaterThan(0);
    }
  });
});
