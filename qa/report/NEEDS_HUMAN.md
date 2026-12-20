# Items Requiring Human Verification (R8)

Automated checks cannot verify real-world banking, regulatory, or legal truth.

1. **Country Defaults, Tax Rates, & Policy Rates (`qa/report/numbers-to-verify.csv`)**: 214 numeric lines extracted from `data/countries/*.ts` and `data/rates.ts` require source verification against official central bank and issuer MITC/Schumer Box documents.
2. **India Draft Article Claims (`content/learn/minimum-amount-due-interest-india.claims.json`)**: All claims remain `verified: false`; run human source verification before publishing.
3. **World Regulators Hub Claims (`data/world/*.claims.json`)**: All country claims remain `verified: false`; run `npm run verify:world -- <code>` before publishing.
4. **Legal Pages (`LEGAL_REVIEWED=false`)**: Have qualified legal counsel review `/terms`, `/disclaimer`, and `/privacy-policy` before flipping `LEGAL_REVIEWED=true`.
5. **Domain & Contact Email**: Update `NEXT_PUBLIC_SITE_URL` and `CONTACT_EMAIL` in `.env.production` when moving to a custom domain.
