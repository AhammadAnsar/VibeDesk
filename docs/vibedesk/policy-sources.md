# VibeDesk Policy, Formula & Regulatory Sources

Every policy-sensitive calculator and preset in VibeDesk cites its official statutory or institutional standard and exposes configurable overrides where circular-specific or regional variations exist.

## 1. Teletalk & Bangladesh Government Job Photo / Signature Specifications
- **Source**: Teletalk Bangladesh Ltd Standard AllJobs / BCS Online Application Circular Instructions (`alljobs.teletalk.com.bd` / BPSC).
- **Verified Specifications**:
  - **Applicant Photo**: `300 × 300 pixels`, color portrait, `.jpg` / `.jpeg`, maximum file size `100 KB` (`100,000 bytes`).
  - **Applicant Signature**: `300 × 80 pixels`, `.jpg` / `.jpeg`, maximum file size `60 KB` (`60,000 bytes`).
  - **Passport / BDRIS Reference Preset**: `450 × 570 pixels`, `.jpg`, maximum `100 KB`.
- **Implementation**: `/src/components/workspaces/ImageToolRunner.tsx` (`resize-image`).

## 2. Bangladesh Public Service Entry Age Limit (32 Years)
- **Source**: Ministry of Public Administration / Government of Bangladesh Public Service Entry Age Limit Ordinance (effective **18 November 2024**).
- **Verified Rule**:
  - Maximum age limit for entry into Bangladesh Civil Service (BCS) and all public-sector government jobs is **32 years** (minimum entry age: **18 years**).
  - User-selectable overrides are provided for **30 years** (legacy rule) and **35 years** (departmental/special provisions).
- **Implementation**: `calculateExactCalendarAge` in `/src/utils/banglaAndPolicyLogic.ts`.

## 3. Bangladesh Education Board SSC / HSC Grading (5.00 Scale) & UGC University CGPA (4.00 Scale)
- **Source**: Bangladesh Inter-Education Board Coordination Committee (SSC / HSC / Dakhil / Alim 5.00 Grading Policy) and University Grants Commission (UGC) / National University 4.00 Uniform Grading System.
- **Verified 5.00 Board Rules**:
  - `80–100%`: `A+ (5.00)`, `70–79%`: `A (4.00)`, `60–69%`: `A- (3.50)`, `50–59%`: `B (3.00)`, `40–49%`: `C (2.00)`, `33–39%`: `D (1.00)`, `<33%`: `F (0.00)`.
  - **4th / Optional Subject Bonus Rule**: `Bonus = max(0, OptionalGradePoint - 2.00)`. Added to total compulsory grade points before dividing by compulsory subject count; final GPA is capped at `5.00`.
  - **Compulsory Fail Rule**: If any compulsory subject receives `F (0.00)`, overall GPA is `0.00 (F)`. Failing the optional 4th subject does not fail the candidate.
- **Implementation**: `calculateBdBoardGpa` and `calculateUniversityCgpa` in `/src/utils/banglaAndPolicyLogic.ts`.

## 4. Bangladesh Land Survey Equivalence Units
- **Source**: Department of Land Records and Surveys (DLRS) & RAJUK Standard Land Measurement Table.
- **Verified Equivalences**:
  - `1 Shotok / Decimal (শতক / শতাংশ)` = `435.6 sq ft` (`1/100 Acre`)
  - `1 Standard Katha (কাঠা)` = `720 sq ft` (`1.65289256 Decimal`)
  - `1 Standard Bigha (বিঘা)` = `20 Katha` = `14,400 sq ft` (`33.05785 Decimal`)
  - `1 Acre (একর)` = `100 Decimal` = `43,560 sq ft`
  - `1 Standard Kani (কানি)` = `120 Decimal` = `52,272 sq ft`
  - `1 Chotak (ছটাক)` = `1/16 Katha` = `45 sq ft`
  - Configurable regional Katha overrides (`720 sq ft`, `1,620 sq ft`, `3,240 sq ft`) are explicitly labeled in the workspace.
- **Implementation**: `convertBdLandArea` and `calculatePlotLandArea` in `/src/utils/banglaAndPolicyLogic.ts`.

## 5. Bangladesh National Pay Scale 2015 (8th Pay Scale, Grades 1–20)
- **Source**: Finance Division, Ministry of Finance — Services (Pay Scale) Gazette Notification (effective 1 July 2015) + July 2023 5% Special Incentive Circular.
- **Verified Rules**:
  - **20 Grades**: Grade 1 (`BDT 78,000` fixed) down to Grade 20 (`BDT 8,250 – 20,010`).
  - **Annual Increment**: 5% compounding increment step rounded up to the next `10 BDT` boundary.
  - **House Rent Allowance Slabs**: Tiered by Basic Pay (`≤9,700`, `9,701–16,000`, `16,001–35,500`, `≥35,501`) across Dhaka Metro (`50%–65%`), Other City Corporations / Savar / Narayanganj / Gazipur (`40%–55%`), and District / Upazila (`35%–50%`) with statutory minimum Taka floors.
  - **Fixed Allowances**: Medical (`BDT 1,500`), Education (`BDT 500` for 1 child, `BDT 1,000` for 2 children), Tiffin (`BDT 200` for Grades 11–20), 2023 Special Incentive (`5%` of Basic, min `BDT 1,000`), and Baishakhi Allowance (`20%` of Basic).
- **Implementation**: `calculateBdGovtSalary` in `/src/utils/banglaAndPolicyLogic.ts`.
