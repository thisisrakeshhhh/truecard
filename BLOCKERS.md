# Blockers & Sources Requiring Manual Browser Verification

During Phase C & Phase D automated URL checks (`node` `fetch`), several official government/central-bank portals blocked automated HTTP requests (`403` WAF), timed out, or returned `500` from the test environment. These domains were grounded via search summaries, but the owner should open them in a desktop browser before marking claims `verified: true`.

| Country | Source / URL | Automated Fetch Result | Action Needed |
|---|---|---|---|
| **IN** | `https://taxinformation.cbic.gov.in/content-page/explore-notification` | `fetch failed` (TLS/connection timeout from Node) | Open in browser and verify Notification No. 12/2017-Central Tax (Rate) exclusion for credit card interest. |
| **US** | `https://www.consumerfinance.gov/rules-policy/regulations/1026/`, `.../consumer-tools/credit-cards/`, `.../complaint/` | `403` (WAF blocking automated User-Agent) | Open in browser and verify Regulation Z sections (`§ 1026.9`, `§ 1026.13`, `§ 1026.51`, `§ 1026.55`) and complaint portal. |
| **US** | `https://www.fdic.gov/consumers/assistance/protection/index.html` | `403` (WAF blocking automated User-Agent) | Open in browser and verify FDIC consumer assistance page. |
| **GB** | `https://www.moneyhelper.org.uk/en/everyday-money/credit/credit-cards-explained` | `403` (WAF blocking automated User-Agent) | Open in browser and verify MoneyHelper credit card guide. |
| **CA** | `https://www.bankofcanada.ca/core-functions/monetary-policy/key-interest-rate/` | `403` (WAF blocking automated User-Agent) | Open in browser and verify Bank of Canada key interest rate page. |
| **AU** | `https://www.rba.gov.au/statistics/cash-rate/`, `https://moneysmart.gov.au/credit-cards`, `https://www.afca.org.au/make-a-complaint` | `403` (WAF blocking automated User-Agent) | Open in browser and verify RBA cash rate page, MoneySmart credit cards guide, and AFCA complaints page. |
| **AE** | `https://www.centralbank.ae/en/...`, `https://www.sanadak.gov.ae/en/` | `403` (WAF blocking automated User-Agent); `sanadak.gov.ae/en/` is also a language-root URL | Open in browser, verify CBUAE Consumer Protection Regulation/Rulebook, and find Sanadak's deep complaints page URL before publishing. |
| **CN** | `https://www.pbccrc.org.cn/zxzx/index.shtml` | Aborted / timeout | Open in browser and verify PBOC Credit Reference Center page. |
| **JP** | `https://www.meti.go.jp/english/policy/economy/consumer/credit/index.html` | `403` | Open in browser and verify METI Installment Sales Act English summary. |
| **RU** | `https://finombudsman.ru/en/` | `fetch failed` & language-root URL | Open in browser and locate deep English complaints-procedure URL on `finombudsman.ru` before publishing. |
| **ZA** | `https://www.ncr.org.za/consumer-education` | `500` | Open in browser and verify NCR consumer education / complaints URL. |
| **NP** | `https://gunaso.nrb.org.np/` | `fetch failed` (used `https://www.nrb.org.np/departments/ficpd/` which returned `200`) | Open `gunaso.nrb.org.np` in browser and add its deep portal URL if desired. |
