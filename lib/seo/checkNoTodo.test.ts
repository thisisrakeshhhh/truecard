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
});
