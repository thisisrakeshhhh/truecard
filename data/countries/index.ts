import { AE_CONFIG } from './ae';
import { AU_CONFIG } from './au';
import { CA_CONFIG } from './ca';
import { IN_CONFIG } from './in';
import type { CountryCode, CountryConfig } from './types';
import { UK_CONFIG } from './uk';
import { US_CONFIG } from './us';

export * from './types';
export {
  AE_CONFIG,
  AU_CONFIG,
  CA_CONFIG,
  IN_CONFIG,
  UK_CONFIG,
  US_CONFIG,
};

export const COUNTRIES: Record<CountryCode, CountryConfig> = {
  us: US_CONFIG,
  uk: UK_CONFIG,
  ca: CA_CONFIG,
  au: AU_CONFIG,
  in: IN_CONFIG,
  ae: AE_CONFIG,
};

export const COUNTRY_LIST: CountryConfig[] = [
  US_CONFIG,
  UK_CONFIG,
  CA_CONFIG,
  AU_CONFIG,
  IN_CONFIG,
  AE_CONFIG,
];

export function getCountryConfig(code: string): CountryConfig | undefined {
  return COUNTRIES[code as CountryCode];
}
