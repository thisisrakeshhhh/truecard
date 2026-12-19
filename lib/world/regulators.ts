import fs from 'node:fs';
import path from 'node:path';
import type { CountryCode } from '@/data/countries';
import type { WorldClaim, WorldCountryData, WorldCountryEntry } from './types';

const WORLD_DIR = path.join(process.cwd(), 'data', 'world');

export const WORLD_REGIONS = [
  'Asia',
  'Europe',
  'Americas',
  'Middle East',
  'Africa',
  'Oceania',
] as const;

export const EDITION_TO_WORLD_CODE: Record<CountryCode, string> = {
  us: 'us',
  uk: 'gb',
  ca: 'ca',
  au: 'au',
  in: 'in',
  ae: 'ae',
};

function readWorldDirectory(): WorldCountryEntry[] {
  if (!fs.existsSync(WORLD_DIR)) {
    return [];
  }
  const files = fs
    .readdirSync(WORLD_DIR)
    .filter((f) => f.endsWith('.json') && !f.endsWith('.claims.json'))
    .sort();

  const entries: WorldCountryEntry[] = [];
  for (const file of files) {
    const raw = fs.readFileSync(path.join(WORLD_DIR, file), 'utf8');
    const data = JSON.parse(raw) as WorldCountryData;
    const codeLower = data.code.toLowerCase();
    const claimsPath = path.join(WORLD_DIR, `${codeLower}.claims.json`);
    const claims: WorldClaim[] = fs.existsSync(claimsPath)
      ? (JSON.parse(fs.readFileSync(claimsPath, 'utf8')) as WorldClaim[])
      : [];
    entries.push({ data, claims });
  }

  return entries.sort((a, b) => {
    if (a.data.tier !== b.data.tier) return a.data.tier - b.data.tier;
    return a.data.name.localeCompare(b.data.name);
  });
}

export function getPublishedWorldCountries(): WorldCountryEntry[] {
  return readWorldDirectory().filter((e) => e.data.status === 'published');
}

export function getAllWorldCountries(
  includeDrafts = process.env.SHOW_DRAFTS === 'true',
): WorldCountryEntry[] {
  const all = readWorldDirectory();
  if (includeDrafts) return all;
  return all.filter((e) => e.data.status === 'published');
}

export function getWorldCountryByCode(
  code: string,
  includeDrafts = process.env.SHOW_DRAFTS === 'true',
): WorldCountryEntry | null {
  const normalized = code.toLowerCase();
  const entry = readWorldDirectory().find(
    (e) => e.data.code.toLowerCase() === normalized,
  );
  if (!entry) return null;
  if (!includeDrafts && entry.data.status !== 'published') return null;
  return entry;
}

export function hasPublishedWorldCountries(): boolean {
  return getPublishedWorldCountries().length > 0;
}
