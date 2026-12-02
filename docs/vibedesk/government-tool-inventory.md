# VibeDesk — Bangladesh Government Service Tool Inventory & Deduplication Matrix

**Generated:** 2026-12-01  
**Domain:** `https://vibedesk.si/`  
**Governing Spec:** `VibeDesk-Government-Tools-Implementation-Prompt.md`

---

## 1. Existing Repository Audit & Deduplication Decisions

Before introducing new Bangladesh Government Service routes, all 33 existing published tools and 68 official Bangladeshi forms in VibeDesk were audited to prevent duplicate calculators, fragmented doorway pages, or conflicting category structures.

| Requested Government Utility Candidate | Classification Decision | Canonical Route / Workspace | Registered Aliases | Rationale & Shared Engine |
| :--- | :--- | :--- | :--- | :--- |
| **Government Job Photo Resizer (`300×300`, `≤100 KB`)** | `KEEP / IMPROVE` | `/images/resize-image/` | `/images/teletalk-photo-resizer/`, `/images/bd-job-photo-resizer/`, `/images/passport-photo-resizer/` | Already implemented in `ImageToolRunner.tsx` (`image-resize-kb-v2`) with binary-search Target-KB encoder. |
| **Government Job Signature Resizer (`300×80`, `≤60 KB`)** | `MERGE` | `/images/resize-image/` | `/images/signature-resizer/` | Merged as a one-click preset inside the canonical Image Resizer workspace with White-Pad fit mode. |
| **Government Application File Optimizer & myGov / e-Mutation / Police Clearance Attachment Validator** | `MERGE / IMPROVE` | `/images/resize-image/` | `/images/government-file-optimizer/`, `/images/mygov-attachment-validator/` | Enhanced `/images/resize-image/` with explicit **Passport / BDRIS / myGov Profile Photo (`450×570`, `≤100 KB`)** and **e-Mutation / Police Clearance Supporting Scan (`1200×1600`, `≤200 KB`)** presets, clearly distinguishing portrait limits from document scan limits. |
| **Government Job Age Eligibility Calculator (32-Year Limit)** | `KEEP` | `/calculators/age-calculator/` | `/calculators/govt-job-age-calculator/`, `/calculators/bd-job-age-calculator/` | Already live in `CalculatorToolRunner.tsx` (`bd-age-policy-v1`) with circular cutoff date and 32/30/35-year policy selector. |
| **Bangladesh Land Area Converter (Shotok, Katha, Bigha, Acre, Kani)** | `KEEP` | `/calculators/land-calculator/` | `/calculators/land-area-calculator/`, `/calculators/katha-to-decimal/`, `/calculators/shotok-to-katha/` | Already live in `CalculatorToolRunner.tsx` (`bd-land-survey-v1`) with 720 / 1620 / 3240 sq ft Katha selector and 4-sided plot measurement. |
| **Bangladesh National Pay Scale 2015 & Govt Salary Calculator** | `KEEP` | `/calculators/salary-calculator/` | `/calculators/pay-scale-calculator/`, `/calculators/govt-salary-calculator/`, `/calculators/bd-pay-scale-2015/` | Already live in `CalculatorToolRunner.tsx` (`bd-payscale-2015-v1`) covering Grades 1–20, 5% increment steps, and Dhaka/City/Upazila house rent slabs. |
| **e-Passport Fee Calculator** + **Passport Document Planner** | `CREATE + MERGE` | `/calculators/epassport-fee-calculator/` | `/calculators/passport-fee-calculator-bd/`, `/calculators/passport-document-planner/`, `/calculators/epassport-fee-bd/` | Combined into a single high-utility workspace (`bd-gov-epassport-v1`) backed by `SRC-DIP-EPASSPORT-2023` so users get both the Base + 15% VAT breakdown, under-18/65+ age guardrails, and age-specific document checklist in one step. |
| **Mutation (Namjari) Cost & Timeline Planner** + **Khatian & Mouza Map Cost Calculator** | `CREATE + MERGE` | `/calculators/mutation-fee-calculator/` | `/calculators/namjari-fee-calculator/`, `/calculators/khatian-fee-calculator/`, `/calculators/mouza-map-fee-calculator/`, `/calculators/emutation-fee-bd/` | Consolidated into one Ministry of Land cost & timeline planner (`bd-gov-mutation-v1`) backed by `SRC-MOL-EMUTATION-2022` (Stage 1 `BDT 70` + Stage 2 DCR `BDT 1,100` = `BDT 1,170` total, plus `BDT 100` Khatian & `BDT 520` Mouza Map fees). |
| **Residential Electricity Bill Calculator** + **Electricity Connection Cost Estimator** | `CREATE + MERGE` | `/calculators/electricity-bill-calculator/` | `/calculators/bidyut-bill-calculator/`, `/calculators/desco-dpdc-bill-calculator/`, `/calculators/palli-bidyut-bill-calculator/`, `/calculators/electricity-connection-cost-bd/` | Consolidated into one BERC LT-A Residential tariff & connection estimator (`bd-gov-electricity-v1`) backed by `SRC-BERC-ELECTRICITY-2024` covering DESCO, DPDC, BPDB, NESCO, WZPDCL, and BREB Palli Bidyut. |
| **BRTA Driving Licence Fee Calculator** + **RJSC Name Clearance & Registration Cost Estimator** | `CREATE + MERGE` | `/calculators/brta-driving-licence-fee/` | `/calculators/driving-licence-fee-bd/`, `/calculators/brta-fee-calculator/`, `/calculators/rjsc-registration-fee-calculator/`, `/calculators/company-registration-cost-bd/` | Consolidated into a dual-mode statutory fee calculator (`bd-gov-brta-rjsc-v1`) backed by `SRC-BRTA-DL-2023` and `SRC-RJSC-COMPANY-2023` with 15% VAT itemization and separate Dope Test / Stamp Duty breakdowns. |
| **Police Clearance Readiness Checker**, **BDRIS Birth Correction Guide**, **Old Age Allowance Preliminary Checker**, **MOFA Attestation / BMET / Fire-DoE Checklists**, and **Govt Working-Day Deadline Calculator** | `CREATE + MERGE` | `/calculators/government-service-readiness/` | `/calculators/police-clearance-checklist-bd/`, `/calculators/birth-certificate-correction-guide/`, `/calculators/old-age-allowance-eligibility/`, `/calculators/document-attestation-guide-bd/`, `/calculators/fire-licence-checklist-bd/`, `/calculators/govt-service-deadline-calculator/` | Unified into one zero-PII Citizen Service Readiness & Working-Day Deadline workspace (`bd-gov-readiness-v1`) enforcing the 4-state governed outcome model and `Asia/Dhaka` Sunday–Thursday working-day arithmetic. |
| **68 Official Bangladeshi Printable & Online Fillable Forms** (Upobritti, e-Passport, BDRIS, NID, Police Clearance, Mutation, BRTA, Trade Licence, TIN, Family Card) | `KEEP` | `/forms/` and `/forms/:slug/` | 5 dedicated Upobritti guide routes | Preserved intact with direct cross-links from the new government calculators. |

---

## 2. Final Published Tool Count

- **Previously Published Tools:** 33
- **New Consolidated Government Service Tools Added:** 5
- **Total Published Tools in `TOOL_REGISTRY`:** **38** (100% passing `validateToolRegistryIntegrity()` with zero duplicate IDs, canonical paths, or alias collisions).
