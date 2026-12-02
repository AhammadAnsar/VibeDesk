# VibeDesk Government Service Calculators & Readiness Suite — QA & Evidence Report

**Repository**: VibeDesk (`https://vibedesk.si/`)
**Verification Date**: 2026-04-17

---

## 1. Automated Unit Test Suite Verification (`node:test`)

All 38 automated test suites across 6 test files pass with zero failures:

- `src/utils/governmentServiceLogic.test.ts` (8 subtests):
  - Source Registry Integrity: All 10 official government source records validate (`sourceAuthority`, `officialUrl`, `lastVerifiedDate`, `vatPolicy`, `conditions`, `exclusions`, and non-empty `schedule`).
  - Bangladesh e-Passport Fee & Delivery Calculator: Verified inside-Bangladesh 48-page 5-year regular (`৳3,500` base + `৳525` 15% VAT = `৳4,025`), 64-page 10-year super-express (`৳12,000` base + `৳1,800` VAT = `৳13,800`), overseas mission USD rates (General Worker `$30` vs General Applicant `$100` with `0%` VAT), and document checklist generation.
  - Land Mutation (Namjari), e-Porcha Khatian & Mouza Map Fee Calculator: Verified Stage-1 application fee (`৳70`: `৳20` Court Fee + `৳50` Notice Fee), Stage-2 DCR fee (`৳1,100`: `৳1,000` Record Correction + `৳100` Mutation Khatian), certified Khatian (`৳100`), Mouza Map (`৳520`), and optional postal delivery (`৳50`).
  - Bangladesh Residential Electricity Bill & Connection Estimator: Verified BERC LT-A lifeline (`45 kWh` = `৳208.35` energy) and progressive 7-slab calculation (`250 kWh` = `৳1,668.25` energy + `৳210` demand charge + `5%` VAT = `৳1,972.16`), plus single-phase and three-phase security deposits.
  - BRTA Driving Licence & RJSC Company Incorporation Fee Calculator: Verified Non-Professional Smart Card 10-year (`৳4,497` total including Learner `৳518` and 15% VAT), Professional 5-year (`৳2,887` total), and RJSC Private Limited Name Clearance + Stamp/Filing calculation.
  - Governed Service Readiness & Preliminary Eligibility Checkers: Verified 4-state non-decisional evaluation (`potentially_meets_published_conditions`, `missing_prerequisite`, `does_not_meet_published_condition`, `manual_authority_verification_required`) across Police Clearance (`৳500` Challan `1-2211-0001-2681`), BDRIS Birth Correction, and Old Age Allowance (Male 65+ / Female 62+, `≤ ৳10,000` annual income).
  - Bangladesh Government Working-Day Deadline Calculator (`Asia/Dhaka` Sun–Thu Week): Verified Friday/Saturday weekend skipping and gazetted holiday exclusion (`2026-03-26` Independence Day skipped).
- `src/data/toolRegistry.test.ts` (4 subtests):
  - Verified all 38 published tools have unique IDs, canonical trailing-slash paths, valid subcategories, non-empty descriptions, and FAQs.
  - Verified all 5 new Bangladesh government service calculators resolve via `getToolById` and `getToolByPath`.
  - Verified Bangla and English keyword search discovery (`ই-পাসপোর্ট`, `নামজারি`, `বিদ্যুৎ বিল`, `ড্রাইভিং লাইসেন্স`, `পুলিশ ক্লিয়ারেন্স`).
- `src/utils/toolLogic.test.ts`, `src/utils/banglaAndPolicyLogic.test.ts`, `src/data/upobrittiSchema.test.ts`, and `src/data/formRegistry.test.ts` all pass.

---

## 2. Browser & Responsive Viewport Verification (`playwright-cli`)

- **Desktop (`1280×800`) & Mobile (`320×740`, `375×812`)**:
  - Verified `/calculators/epassport-fee-calculator/`, `/calculators/mutation-fee-calculator/`, `/calculators/electricity-bill-calculator/`, `/calculators/brta-driving-licence-fee/`, `/calculators/government-service-readiness/`, and `/images/resize-image/`.
  - Zero console errors, zero uncaught page errors, and zero horizontal overflow (`document.documentElement.scrollWidth <= document.documentElement.clientWidth` verified at `320px`).
  - Official source provenance card renders on every government calculator with clickable official `.gov.bd` link, effective date, verification date, VAT note, and non-affiliation disclaimer.
