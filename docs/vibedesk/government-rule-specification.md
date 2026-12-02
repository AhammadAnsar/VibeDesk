# VibeDesk — Bangladesh Government Service Rule & Formula Specification

**Generated:** 2026-12-01  
**Implementation Module:** `/src/utils/governmentServiceLogic.ts`  
**Unit Test Suite:** `/src/utils/governmentServiceLogic.test.ts`

---

## 1. e-Passport Fee & Document Engine (`calculateEPassportFeeAndChecklist`)

- **Source ID:** `SRC-DIP-EPASSPORT-2023` (`https://www.epassport.gov.bd/instructions/passport-fees`)
- **Domestic Schedule (Inside Bangladesh, Inclusive of 15% VAT):**
  - **48 Pages, 5 Years:** Regular (15 working days) = `BDT 4,025` (Base `3,500` + VAT `525`); Express (7 working days) = `BDT 6,325` (Base `5,500` + VAT `825`); Super Express (2 working days) = `BDT 8,625` (Base `7,500` + VAT `1,125`).
  - **48 Pages, 10 Years:** Regular = `BDT 5,750` (Base `5,000` + VAT `750`); Express = `BDT 8,050` (Base `7,000` + VAT `1,050`); Super Express = `BDT 10,350` (Base `9,000` + VAT `1,350`).
  - **64 Pages, 5 Years:** Regular = `BDT 6,325` (Base `5,500` + VAT `825`); Express = `BDT 8,625` (Base `7,500` + VAT `1,125`); Super Express = `BDT 12,075` (Base `10,500` + VAT `1,575`).
  - **64 Pages, 10 Years:** Regular = `BDT 8,050` (Base `7,000` + VAT `1,050`); Express = `BDT 10,350` (Base `9,000` + VAT `1,350`); Super Express = `BDT 13,800` (Base `12,000` + VAT `1,800`).
- **Age-Band Guardrail:**
  - If `ageBand` is `under_6`, `age_6_to_17`, or `age_65_plus` and the user selects `10 years` validity or `64 pages`, the engine returns `status: 'invalid_combination'` with an explicit explanation and a `recommendedAlternative` pointing to the permitted `48-page, 5-year` schedule.
- **Document Checklist Logic:**
  - `under_6`: Requires 17-digit BRC + Parents' NID + 3R Gray-Background Lab Photo.
  - `age_6_to_17`: Requires 17-digit BRC + Parents' NID.
  - `age_18_to_64` / `age_65_plus`: Requires Adult Smart NID / Online NID.
  - `reissue`: Adds original previous passport + bio-page copy.
  - `lost_damaged`: Adds Police Station GD copy + previous passport details.
  - `govt_autonomous`: Adds official NOC / GO upload requirement.

---

## 2. Land Mutation (e-Mutation), Khatian & Mouza Map Engine (`calculateLandMutationAndKhatianCost`)

- **Source ID:** `SRC-MOL-EMUTATION-2022` (`https://mutation.land.gov.bd/` & `https://eporcha.gov.bd/`)
- **Statutory Formula (per Mutation Case):**
  - **Stage 1 (Application Filing):** Court Fee `BDT 20` + Notice Issuance Fee `BDT 50` = **`BDT 70`**
  - **Stage 2 (Post-Approval DCR):** Record Correction / Khatian Fee `BDT 1,000` + Mutation Khatian Copy Fee `BDT 100` = **`BDT 1,100`**
  - **Total Statutory Mutation Fee:** **`BDT 1,170`** per case (Citizen Charter timeline: **28 working days**).
- **e-Porcha Khatian & Mouza Map Formula:**
  - Certified / Online Khatian Copy = `BDT 100 × count`
  - Mouza Map Sheet = `BDT 520 × count`
  - Optional Bangladesh Post Courier Delivery is itemized separately as a non-tax delivery charge.

---

## 3. BERC Residential Electricity Bill & Connection Engine (`calculateBdElectricityBill`)

- **Source ID:** `SRC-BERC-ELECTRICITY-2024` (`https://berc.org.bd/`)
- **LT-A Residential Energy Charge Formula:**
  - **Case A — Lifeline (`0 < units <= 50 kWh`):**
    - `EnergyCharge = units × 4.63`
  - **Case B — Telescopic Slabs (`units > 50 kWh`):**
    - Slab 1 (`0 – 75 kWh`): `min(units, 75) × 5.26`
    - Slab 2 (`76 – 200 kWh`): `max(0, min(units, 200) - 75) × 7.20`
    - Slab 3 (`201 – 300 kWh`): `max(0, min(units, 300) - 200) × 7.59`
    - Slab 4 (`301 – 400 kWh`): `max(0, min(units, 400) - 300) × 8.02`
    - Slab 5 (`401 – 600 kWh`): `max(0, min(units, 600) - 400) × 12.67`
    - Slab 6 (`> 600 kWh`): `max(0, units - 600) × 14.61`
- **Fixed Charges & VAT:**
  - `DemandCharge = sanctionedLoadKw × 42.00`
  - `Subtotal = EnergyCharge + DemandCharge + MeterRent`
  - `VAT (5%) = round2(Subtotal × 0.05)`
  - `TotalPayable = round(Subtotal + VAT)`

---

## 4. BRTA Driving Licence & RJSC Registration Engine (`calculateBrtaDrivingLicenceFee`, `calculateRjscRegistrationFee`)

- **Source IDs:** `SRC-BRTA-DL-2023` (`https://bsp.brta.gov.bd/`) & `SRC-RJSC-COMPANY-2023` (`https://roc.gov.bd/`)
- **BRTA Schedule (Base + 15% VAT):**
  - Learner 1-Category: Base `BDT 450` + 15% VAT `BDT 68` = `BDT 518`
  - Learner 2-Category: Base `BDT 650` + 15% VAT `BDT 98` = `BDT 748`
  - Smart Card Non-Professional (10 Years): Base `BDT 3,950` + 15% VAT `BDT 592` = `BDT 4,542`
  - Smart Card Professional (5 Years): Base `BDT 2,450` + 15% VAT `BDT 367` = `BDT 2,817`
  - Renewal Non-Professional (10 Years): Base `BDT 3,662` + 15% VAT `BDT 550` = `BDT 4,212`
  - Renewal Professional (5 Years): Base `BDT 2,162` + 15% VAT `BDT 325` = `BDT 2,487`
  - Optional Smart Card Postal Delivery = `BDT 60`; Hospital Dope Test Prerequisite = `BDT 900` (shown separately).
- **RJSC Schedule:**
  - Name Clearance = `BDT 600 × names` + 15% VAT (`BDT 90 × names`)
  - Registration & Statutory Form Filing Fee (+ 15% VAT) + VAT-Exempt MoA/AoA Treasury Stamp Duty by Authorized Capital tier.

---

## 5. Governed 4-State Readiness & Asia/Dhaka Working-Day Deadline Engine

- **Eligibility / Readiness Outcomes:**
  1. `potentially_meets_published_conditions`
  2. `does_not_meet_specific_condition`
  3. `insufficient_information`
  4. `rule_unverified`
- **Asia/Dhaka Working-Day Calendar (`calculateBdWorkingDayDeadline`):**
  - Advances day-by-day from `submissionDateIso`.
  - Skips Friday (`dayOfWeek === 5`) and Saturday (`dayOfWeek === 6`), which are official Bangladesh weekend days.
  - Skips gazetted public holidays defined in `BD_PUBLIC_HOLIDAYS_ISO` (e.g., 21 Feb, 26 Mar, 14 Apr, 1 May, Eid holidays, 16 Dec Victory Day, 25 Dec).
