# VibeDesk — Bangladesh Government Service Source Register

**Generated:** 2026-12-01  
**Source Implementation:** `/src/data/governmentServiceSources.ts` (`GOVERNMENT_SOURCE_REGISTRY`)

Every government service calculator, fee schedule, tariff slab, and readiness checklist in VibeDesk is bound to a versioned `GovernmentSourceRecord`. No fee, threshold, or rule is rendered without an active source entry.

---

## Registered Official Sources (`GOVERNMENT_SOURCE_REGISTRY`)

| Source ID | Authority (EN / BN) | Official Portal URL | Schedule / Circular Title | Effective From | Last Verified | Review Due | VAT Policy | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `SRC-DIP-EPASSPORT-2023` | Department of Immigration & Passports (DIP) / ইমিগ্রেশন ও পাসপোর্ট অধিদপ্তর | `https://www.epassport.gov.bd/instructions/passport-fees` | e-Passport Fees and Payment Instructions (Inside Bangladesh) — Schedule I | `2023-06-01` | `2026-11-28` | `2027-03-01` | 15% VAT included in published totals; net base = `round(total / 1.15)` | `verified` |
| `SRC-MOL-EMUTATION-2022` | Ministry of Land / ভূমি মন্ত্রণালয় | `https://mutation.land.gov.bd/` & `https://eporcha.gov.bd/` | e-Mutation (ই-নামজারি) Citizen Charter & Consolidated Fee Circular | `2022-07-01` | `2026-11-28` | `2027-03-01` | Statutory integer BDT (`20 + 50 + 1,000 + 100 = 1,170`); Khatian `100`, Mouza Map `520` | `verified` |
| `SRC-BERC-ELECTRICITY-2024` | Bangladesh Energy Regulatory Commission (BERC) & Power Division | `https://berc.org.bd/` & `https://www.desco.org.bd/` | Retail Electricity Tariff Schedule — LT-A Residential Consumer Category | `2024-03-01` | `2026-11-28` | `2027-02-01` | 5% statutory VAT added to billed subtotal (Energy + Demand Charge `BDT 42/kW` + Meter Rent) | `verified` |
| `SRC-BRTA-DL-2023` | Bangladesh Road Transport Authority (BRTA) / বিআরটিএ | `https://bsp.brta.gov.bd/` | BRTA Service Portal (BSP) Driving Licence Fee Schedule | `2023-01-15` | `2026-11-28` | `2027-03-01` | 15% VAT itemized (`3,950 + 592 = 4,542` Non-Prof 10-Yr; `2,450 + 367 = 2,817` Prof 5-Yr) | `verified` |
| `SRC-RJSC-COMPANY-2023` | Registrar of Joint Stock Companies and Firms (RJSC) / আরজেএসসি | `https://roc.gov.bd/` | RJSC Name Clearance & Private Limited Company Registration Fee Schedule | `2023-07-01` | `2026-11-28` | `2027-03-01` | 15% VAT on RJSC Name Clearance (`600 + 90`) and registration filing fees; Treasury Stamp Duty is VAT-exempt | `verified` |
| `SRC-POLICE-PCC-2024` | Bangladesh Police, Ministry of Home Affairs / বাংলাদেশ পুলিশ | `https://pcc.police.gov.bd/` | Online Police Clearance Certificate (PCC) Application Guidelines | `2024-01-01` | `2026-11-28` | `2027-03-01` | Statutory Treasury Challan `BDT 500` under Economic Code `1-2201-0001-2681` | `verified` |
| `SRC-BDRIS-BIRTH-2024` | Office of the Registrar General, Birth & Death Registration | `https://bdris.gov.bd/` | Birth and Death Registration Rules & Correction Fee Schedule | `2024-01-01` | `2026-11-28` | `2027-03-01` | Statutory fee: `BDT 100` (DOB correction), `BDT 50` (Name/Address correction), `BDT 100` (Bilingual copy) | `verified` |
| `SRC-DSS-OAA-2024` | Department of Social Services (DSS), Ministry of Social Welfare | `https://dss.gov.bd/` & `https://mis.bhata.gov.bd/` | Old Age Allowance (বয়স্ক ভাতা) Implementation Manual | `2023-07-01` | `2026-11-28` | `2027-03-01` | Free application (`BDT 0`); Male ≥65 yrs, Female ≥62 yrs, annual personal income ≤`BDT 10,000` | `verified` |
| `SRC-MOFA-BMET-FSCD-2024` | MOFA, BMET/WEWB, Fire Service (FSCD) & Dept. of Environment (DoE) | `https://mofa.gov.bd/`, `https://www.bmet.gov.bd/`, `https://fireservice.gov.bd/`, `https://ecc.doe.gov.bd/` | Consular Attestation, Migrant Smart Card & Fire/Environmental Readiness Guidelines | `2024-01-15` | `2026-11-28` | `2027-03-01` | Readiness checklists only; site-specific factory inspection fees excluded from static guessing | `verified` |
| `SRC-MYGOV-TELETALK-FILE-2024` | Teletalk Bangladesh Ltd., DIP, BDRIS & myGov Portals | `https://alljobs.teletalk.com.bd/` & `https://www.mygov.bd/` | Standard Government Portal Photo, Signature & Document Attachment Specifications | `2024-01-01` | `2026-11-28` | `2027-03-01` | Strict decimal ceiling (`1 KB = 1,000 bytes`) so files pass both `1000` and `1024` portal validators | `verified` |
