# TrueCard Content Review Checklist

All 13 articles are currently `status: "draft"` with `verified: false` on every claim. Before changing any article to `status: "published"`:
1. Open the primary source document and confirm the exact rule or figure.
2. Update `verified: true` and `checkedOn: "YYYY-MM-DD"` in `content/learn/<slug>.claims.json`.
3. Set `status: "published"` in `content/learn/<slug>.mdx`.
4. Run `npm test && npm run build` (including `check-no-todo.mjs` and `check-content.mjs`).

> **Editorial Note (Hedge Check):** Two instances of `"never"` appear in `apr-vs-monthly-rate-vs-effective-rate.mdx` (lines 33 and 38). Confirm wording during review.

## APR vs. Monthly Rate vs. Effective Rate (`apr-vs-monthly-rate-vs-effective-rate`)
- **Status:** `draft` | **Category:** Interest and Rates | **MDX Body Words:** 516 | **FAQs:** 5
- **Claims to verify (1):**
  - [ ] **Claim:** In the UK, Representative APR includes compulsory account fees alongside the purchase interest rate to standardize comparisons across cards.
    - **Source URL:** https://www.fca.org.uk/consumers/credit-cards (Section: Comparing Credit Cards and APR)
- **Verify before publishing:** Confirm the exact document URL and section in `content/learn/apr-vs-monthly-rate-vs-effective-rate.claims.json`, set `verified: true` + `checkedOn`, and update `status: "published"`.

## Avalanche vs. Snowball Credit Card Payoff (`avalanche-vs-snowball-payoff`)
- **Status:** `draft` | **Category:** Paying Off Debt | **MDX Body Words:** 508 | **FAQs:** 5
- **Claims to verify (1):**
  - [ ] **Claim:** Prioritizing higher-interest balances reduces total interest paid compared to prioritizing lower-rate balances when total monthly payments are equal.
    - **Source URL:** https://www.consumerfinance.gov/consumer-tools/credit-cards/ (Section: Paying Off Credit Card Debt)
- **Verify before publishing:** Confirm the exact document URL and section in `content/learn/avalanche-vs-snowball-payoff.claims.json`, set `verified: true` + `checkedOn`, and update `status: "published"`.

## Credit Card Cash Advance Fees and Interest (`credit-card-cash-advance-fees-and-interest`)
- **Status:** `draft` | **Category:** Fees and Taxes | **MDX Body Words:** 454 | **FAQs:** 5
- **Claims to verify (1):**
  - [ ] **Claim:** Cash advances generally carry an upfront fee, a separate cash advance APR, and no interest-free grace period under standard cardholder terms.
    - **Source URL:** https://www.consumerfinance.gov/consumer-tools/credit-cards/ (Section: Cash Advances and Fees)
- **Verify before publishing:** Confirm the exact document URL and section in `content/learn/credit-card-cash-advance-fees-and-interest.claims.json`, set `verified: true` + `checkedOn`, and update `status: "published"`.

## Credit Card Grace Period Explained Simply (`credit-card-grace-period-explained`)
- **Status:** `draft` | **Category:** Interest and Rates | **MDX Body Words:** 515 | **FAQs:** 5
- **Claims to verify (2):**
  - [ ] **Claim:** A credit card grace period generally requires paying the full statement balance on time; carrying a balance or taking a cash advance typically removes the interest-free window.
    - **Source URL:** https://www.consumerfinance.gov/consumer-tools/credit-cards/ (Section: Grace Periods and How Interest Works)
  - [ ] **Claim:** In Canada, federal rules require at least a 21-day interest-free grace period on new purchases when the balance is paid in full.
    - **Source URL:** https://www.canada.ca/en/financial-consumer-agency/services/credit-cards/how-credit-cards-work.html (Section: Grace Period Rules)
- **Verify before publishing:** Confirm the exact document URL and section in `content/learn/credit-card-grace-period-explained.claims.json`, set `verified: true` + `checkedOn`, and update `status: "published"`.

## Credit Card Late Fees in India: How They Work (`credit-card-late-fee-india-how-it-is-charged`)
- **Status:** `draft` | **Category:** Fees and Taxes | **MDX Body Words:** 556 | **FAQs:** 5
- **Claims to verify (2):**
  - [ ] **Claim:** Under RBI credit card conduct rules, issuers provide a three-day grace period past the payment due date before levying late payment charges or reporting past-due status to credit bureaus.
    - **Source URL:** https://www.rbi.org.in/ (Section: Master Direction – Credit Card and Debit Card – Issuance and Conduct)
  - [ ] **Claim:** Late payment fees on Indian credit cards are typically slabbed by unpaid balance and attract 18% GST.
    - **Source URL:** https://www.cbic.gov.in/ (Section: GST Banking and Financial Services Notifications)
- **Verify before publishing:** Confirm the exact document URL and section in `content/learn/credit-card-late-fee-india-how-it-is-charged.claims.json`, set `verified: true` + `checkedOn`, and update `status: "published"`.

## Credit Card Traps: Complete Guide to Hidden Costs (`credit-card-traps-complete-guide`)
- **Status:** `draft` | **Category:** Credit Card Traps | **MDX Body Words:** 569 | **FAQs:** 5
- **Claims to verify (1):**
  - [ ] **Claim:** Credit card costs combine revolving interest, annual and penalty fees, foreign transaction markups, cash advance charges, and applicable regional taxes as disclosed in cardholder agreements.
    - **Source URL:** https://www.consumerfinance.gov/consumer-tools/credit-cards/ (Section: Credit Card Costs and Disclosures)
- **Verify before publishing:** Confirm the exact document URL and section in `content/learn/credit-card-traps-complete-guide.claims.json`, set `verified: true` + `checkedOn`, and update `status: "published"`.

## Does the Central Bank Rate Change Your Card APR? (`does-the-central-bank-rate-change-your-card-interest`)
- **Status:** `draft` | **Category:** Interest and Rates | **MDX Body Words:** 630 | **FAQs:** 5
- **Claims to verify (2):**
  - [ ] **Claim:** Many US variable-rate credit cards are indexed to the prime rate, which generally moves with changes in the Federal Reserve's federal funds target range.
    - **Source URL:** https://www.consumerfinance.gov/data-research/research-reports/the-consumer-credit-card-market/ (Section: Interest Rates and Variable APR Pricing)
  - [ ] **Claim:** Outside the US (UK, Canada, Australia, India, UAE), credit card interest rates are typically set by individual issuers under their cardholder agreements rather than automatically indexed one-for-one to central bank policy rates.
    - **Source URL:** https://www.fca.org.uk/consumers/credit-cards (Section: Interest Rates and Card Agreements)
- **Verify before publishing:** Confirm the exact document URL and section in `content/learn/does-the-central-bank-rate-change-your-card-interest.claims.json`, set `verified: true` + `checkedOn`, and update `status: "published"`.

## Dynamic Currency Conversion (DCC) Explained (`dynamic-currency-conversion-explained`)
- **Status:** `draft` | **Category:** Credit Card Traps | **MDX Body Words:** 481 | **FAQs:** 5
- **Claims to verify (1):**
  - [ ] **Claim:** Australian and other card issuers may apply international transaction fees to overseas merchants even when billed in domestic currency, as disclosed in card terms.
    - **Source URL:** https://moneysmart.gov.au/credit-cards (Section: Credit Card Fees and International Transactions)
- **Verify before publishing:** Confirm the exact document URL and section in `content/learn/dynamic-currency-conversion-explained.claims.json`, set `verified: true` + `checkedOn`, and update `status: "published"`.

## Forex Markup With 18% GST on Indian Cards (`forex-markup-with-gst-india`)
- **Status:** `draft` | **Category:** Fees and Taxes | **MDX Body Words:** 524 | **FAQs:** 5
- **Claims to verify (1):**
  - [ ] **Claim:** Indian credit cards typically charge a foreign currency markup fee disclosed in the MITC / Key Fact Statement, and 18% GST applies to that fee.
    - **Source URL:** https://www.cbic.gov.in/ (Section: GST Rate Schedule for Financial Services)
- **Verify before publishing:** Confirm the exact document URL and section in `content/learn/forex-markup-with-gst-india.claims.json`, set `verified: true` + `checkedOn`, and update `status: "published"`.

## GST on Credit Card Interest and Fees in India (`gst-on-credit-card-interest-and-fees-india`)
- **Status:** `draft` | **Category:** Fees and Taxes | **MDX Body Words:** 660 | **FAQs:** 5
- **Claims to verify (2):**
  - [ ] **Claim:** In India, 18% GST applies to credit card service fees (such as annual fees, late fees, and forex markups) and finance charges.
    - **Source URL:** https://www.cbic.gov.in/ (Section: GST Rate Schedule for Financial Services)
  - [ ] **Claim:** Card issuers disclose fee schedules, interest rates, and applicable taxes in the cardholder MITC / Key Fact Statement.
    - **Source URL:** https://www.rbi.org.in/ (Section: Master Direction – Credit Card and Debit Card – Issuance and Conduct)
- **Verify before publishing:** Confirm the exact document URL and section in `content/learn/gst-on-credit-card-interest-and-fees-india.claims.json`, set `verified: true` + `checkedOn`, and update `status: "published"`.

## Is My Credit Card Annual Fee Worth It? (`is-my-credit-card-annual-fee-worth-it`)
- **Status:** `draft` | **Category:** Credit Card Traps | **MDX Body Words:** 557 | **FAQs:** 5
- **Claims to verify (1):**
  - [ ] **Claim:** Credit card annual fees, waiver thresholds, and reward point redemption values are governed by each issuer's cardholder agreement and program terms.
    - **Source URL:** https://www.consumerfinance.gov/consumer-tools/credit-cards/ (Section: Consumer Credit Card Tools and Disclosures)
- **Verify before publishing:** Confirm the exact document URL and section in `content/learn/is-my-credit-card-annual-fee-worth-it.claims.json`, set `verified: true` + `checkedOn`, and update `status: "published"`.

## Minimum Amount Due Interest in India Explained (`minimum-amount-due-interest-india`)
- **Status:** `draft` | **Category:** Credit Card Traps | **MDX Body Words:** 720 | **FAQs:** 5
- **Claims to verify (2):**
  - [ ] **Claim:** Indian credit card minimum due rules, grace period terms, and finance charge methods are disclosed in each issuer's Most Important Terms and Conditions (MITC) / Key Fact Statement.
    - **Source URL:** https://www.rbi.org.in/ (Section: Master Direction – Credit Card and Debit Card – Issuance and Conduct)
  - [ ] **Claim:** Goods and Services Tax (GST) in India applies to credit card finance charges and service fees.
    - **Source URL:** https://www.cbic.gov.in/ (Section: GST Banking and Financial Services Notifications)
- **Verify before publishing:** Confirm the exact document URL and section in `content/learn/minimum-amount-due-interest-india.claims.json`, set `verified: true` + `checkedOn`, and update `status: "published"`.

## The Credit Card Minimum Payment Trap Explained (`minimum-payment-trap-explained`)
- **Status:** `draft` | **Category:** Paying Off Debt | **MDX Body Words:** 514 | **FAQs:** 5
- **Claims to verify (1):**
  - [ ] **Claim:** Minimum payment formulas and interest-free grace period rules are set in each cardholder agreement; paying only the minimum stretches repayment and increases total interest.
    - **Source URL:** https://www.consumerfinance.gov/consumer-tools/credit-cards/ (Section: Credit Card Repayment and Minimum Payments)
- **Verify before publishing:** Confirm the exact document URL and section in `content/learn/minimum-payment-trap-explained.claims.json`, set `verified: true` + `checkedOn`, and update `status: "published"`.

