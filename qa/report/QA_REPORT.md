# TrueCard End-to-End QA Audit Report

**Audit Commit:** `6196b10` vs Baseline `ddd65ee`  
**Environment:** win32 x64, Node v22.13.0, AMD Ryzen 5 5600H with Radeon Graphics (12 logical CPUs), 7.3 GB RAM  
**Coverage Note:** Python 3 is not installed on this machine; independent math verification used a pure-JS `BigInt` fixed-point decimal oracle (`qa/oracle/oracle.mjs`) instead of Python `Decimal`.

## Severity Summary

| Severity | Count |
|---|---:|
| S1 (Blocker / Wrong Math / Gate Bypass) | 3 |
| S2 (Major UX / A11y / Perf / Error) | 7 |
| S3 (Moderate SEO / Headers / Touch Target) | 23 |
| S4 (Low / Supply Chain Note) | 0 |
| **Total (Deduplicated)** | **33** |

## Phase & Canary Verification

- **Phase 0 (Baseline & Visual Setup):** `PASS` — Built baseline (`ddd65ee`) and current (`6196b10`), captured 144 baseline + 144 current screenshots.
- **Phase 1 (Calculation Engine vs Independent BigInt Oracle):** `PASS` — Canary passed; 28 oracle checks, 10,000 random comparisons (0 mismatches within per-line `round2` tolerance), 5,000 fast-check runs/suite, and rate scenarios all passed.
- **Phase 2 (Content/World/TODO Gates):** `PASS (2 S1 findings)` — Canary passed; `check-content` caught 9/9 mutations, `check-world` caught 8/8 mutations, `check-no-todo` caught `TODO` & leaks but missed `TBD` and `Coming soon`.
- **Phase 3 (E2E Functional & Responsive):** `PASS (S3 og:image finding)` — Canary passed; 17 indexable routes 200, drafts/unknown 404, `/in?pm=1` toggle, CSV export, Copy summary, Share URL round-trip, theme reload persistence, `/flow` 767/768px breakpoint, mobile bottom sheet & menu all verified. Subpages lack `<meta property="og:image">`.
- **Phase 4 (Input, Locale & URL Fuzz):** `PASS (S1/S2 parsing findings)` — Canary passed; `"1,5"` silently misparsed to `15`, `"1.234,56"` to `1.2346`. Zero prototype pollution, zero XSS reflection, zero NaN in 80-step monkey test.
- **Phase 5 (Accessibility WCAG 2.2 AA):** `PASS (S2 contrast & S3 touch targets)` — Canary passed; 44 `axe-core` runs found light-mode `color-contrast` failures on `/about` (3 nodes) and `/privacy-policy` (1 node), plus `<44x44px` checkboxes/select/footer links on mobile.
- **Phase 6 (Performance, INP, Memory, CLS):** `PASS (1 S2 INP finding)` — Canary passed; 20-load CLS hunt max `0.0018` (`/`), `0.0007` (`/in`); 4x CPU INP worst `72ms` (`/calculator`), `232ms` (`/in`); DOM stable (`509 -> 503`) over 25 edits.
- **Phase 7 (SEO & Content Hygiene):** `PASS` — Canary passed; country 3-gram similarity `<= 0.206` (no thin/duplicate pages), 214 numbers extracted to `qa/report/numbers-to-verify.csv`.
- **Phase 8 (Security, Privacy & Supply Chain):** `PASS (S3 headers)` — Canary passed; `0` external/canary requests on `31337.42` input, `0` draft leaks in `out/`, `npm audit --omit=dev` shows 2 build-time `postcss` advisories via `next` (no runtime client exposure); live site missing `X-Content-Type-Options`, `Referrer-Policy`, and frame protection headers.
- **Phase 9 (Live Cloudflare Parity):** `PASS` — Canary passed; all 20 live routes returned `200` (`br`), 100% `<title>` parity with local build, drafts/unknown `404`, `cf-cache-status: HIT` with `max-age=0, must-revalidate`.
- **Phase 10 (Resilience):** `PASS (1 S2 blocked-storage error)` — JS-disabled pages readable (`1,472–7,328` chars), `0px` overflow at `280px` & `3840px`; blocked `localStorage` triggered uncaught errors on `/calculator` and `/in`.
- **Phase 11 (Visual Regression):** `PASS` — 138/144 screenshots unchanged (`<=0.1%` diff); only `contact-320-*.png` changed (`3.31%`/`5.29%`) due to `.env.production` `CONTACT_EMAIL`.

## Proposed Patches
- `qa/proposed-fixes/P2-1-check-no-todo-banned-words.patch`
- `qa/proposed-fixes/P4-1-decimal-comma-input.patch`

## Key S1 Findings
- **P2-1** (`scripts/check-no-todo.mjs`): Gate bypass in check-no-todo: "TBD" was NOT caught — Expected: Build gate failure; Actual: Gate passed (0 errors)
- **P2-2** (`scripts/check-no-todo.mjs`): Gate bypass in check-no-todo: "coming_soon" was NOT caught — Expected: Build gate failure; Actual: Gate passed (0 errors)
- **PHASE4-1** (`/calculator`): Silent misparse of European decimal comma ("1,5" becomes "15" with no error) — Expected: reject or show format warning; Actual: value became "15" silently
