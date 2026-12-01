# HSP-MIS Upobritti Vector Form Typography, Full-A4 Spacing & Institution Blank-Field Plan

This plan refines the 5-page pure-vector HSP-MIS Upobritti Application Form so that top headers align along the true A4 centerline, every page fills the full A4 sheet cleanly without awkward bottom whitespace, boxed and tabular entries print in large high-contrast type for effortless online HSP-MIS data entry, and institution-only fields remain blank by default with an optional toggle for school staff.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> All refinements below follow your confirmed preferences from the design questions and preserve the existing pure-vector 300-DPI PDF export, native print support, `"Form Filled by VibeDesk.si"` footer on Pages 1–5, and all 5 Bengali SEO cluster pages.

- **Confirmed Decision 1 — Institution Office Section Default Blank + Toggle**: Institution verification fields on Page 4 (`শিক্ষা প্রতিষ্ঠানের নাম`, `EIIN নম্বর`, and `যাচাই-বাছাই কমিটির সুপারিশ`) will remain blank by default (`includeInstitutionOfficeSection: false`) so students can print clean applications, with an interactive toggle in Step 4 for school administrators to unlock and fill them when needed.
- **Confirmed Decision 2 — Large, Bold Print-Grade Data Typography**: Data values inside input boxes and table cells will be enlarged and weighted cleanly (`15px–15.5px` bold Bengali and tabular monospace numerals) inside taller boxes (`36px–44px`), making printed sheets crisp and error-free for operators entering records into HSP-MIS.
- **Confirmed Decision 3 — Full-A4 Balanced Vertical Rhythm (Pages 1–5)**: Top-to-bottom line spacing, section gaps, table row heights, and survey leading will be calibrated across all 5 pages so content reaches naturally toward each page's signature/footer zone without large blank voids or clipping.

---

## 1. Overview & Core Concept

- **What It Delivers**:
  1. True full-width center alignment for the official top header block on Page 1 through `"উপবৃত্তির আবেদন ফরম"`.
  2. Print-calibrated typography and box/row dimensions across Pages 1–5 in both the live interactive preview and the 300-DPI vector PDF exporter.
  3. Student-safe blank defaults for institution verification fields on Page 4 with an explicit workspace toggle and deselectable recommendation controls.
- **Target Users**: Students and guardians filling out their Upobritti application on mobile or desktop for submission to schools/madrasahs, as well as school HSP-MIS operators verifying and transcribing printed forms into the national portal.
- **Key Value**: Eliminates squinting over cramped printouts, removes excess blank paper gaps at the bottom of pages, and prevents students from accidentally submitting pre-filled school committee verdicts.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Student Applicant Flow (Default Blank Institution Section)**:
   - Student opens the Form Filler and enters personal, parent, guardian, payment, address, academic, and socioeconomic details (Steps 1–4) plus photo and signatures (Step 5).
   - Even when clicking `"Load Sample"` to preview layout density, the Page 4 institution verification table and committee recommendation checkboxes stay blank unless the user enables the Institution Office toggle.
   - Student previews Pages 1–5, verifies all boxes and ticks are large and legible, and exports the 300-DPI PDF or prints directly.
2. **School / Institution Operator Flow (Optional Toggle Enabled)**:
   - In Step 4, toggling ON `"প্রতিষ্ঠানের পূরণীয় অংশ যুক্ত করুন"` reveals and unlocks Institution Office Name, EIIN Number, and deselectable Committee Recommendation buttons (`সুপারিশ যোগ্য` / `সুপারিশের অযোগ্য`), immediately updating Page 4 in live preview and PDF export.

### Visual Identity, Typography & Full-A4 Spatial Calibration

- **True Centerline Header (Page 1)**:
  - The 4 official government header lines plus `"উপবৃত্তির আবেদন ফরম"` (underlined) and `"শিক্ষার্থীর ব্যক্তিগত তথ্য"` are centered across the full printable A4 width (`698px` inner span on `794px` A4 sheet), while the `98 × 114` passport photo frame sits anchored cleanly to the upper-right margin without pushing titles off-center.
- **Print-Grade Typographic Hierarchy**:
  - **Sheet Header Lines**: `15.5px` Bengali SemiBold/Bold (`গণপ্রজাতন্ত্রী বাংলাদেশ সরকার`, `প্রধানমন্ত্রীর শিক্ষা সহায়তা ট্রাস্ট`), `18.5px` document title (`উপবৃত্তির আবেদন ফরম`).
  - **Form Field Labels**: `13px–13.5px` Medium/SemiBold (`#0F172A`) for clear hierarchy without crowding input values.
  - **Boxed & Table Cell Data Values**: `15px–15.5px` Bold (`Noto Sans Bengali` for Bengali names/addresses, `JetBrains Mono` with `tabular-nums` for 17-digit Birth Cert, 10/17-digit NID, DOB, Mobile, Account Number, Roll, and EIIN), with automatic graceful shrink-to-fit only for unusually long strings.
  - **Survey Rows (Q01–Q30) & Guidelines (Page 5)**: `12.6px` (`leading-[1.52]`) on Page 3 (`01–10`), `12.2px` (`leading-[1.42]`) on Page 4 (`11–30`), and `15px` (`leading-[1.92]`) on Page 5 guidelines so every page reads effortlessly on paper.
- **Box, Tick & Table Geometry Across Pages 1–5**:
  - **Page 1**: Box heights expanded to `36px–40px`, tick boxes to `19 × 19px`, and section rhythm balanced so the Guardian declaration and Signatures sit comfortably above `পৃষ্ঠা ১ (৫)` + `Form Filled by VibeDesk.si` with minimal empty void and zero bottom clipping (`scrollHeight <= 1123px`).
  - **Page 2**: Guardian info rows (`46px / 40px / 40px / 40px`) and Online Bank / Agent Bank / Mobile Bank table rows (`40px–46px`) enlarged so the three banking tables fill the vertical canvas naturally above the Page 2 signatures and footer.
  - **Page 3**: Address and Academic table rows (`36px–42px`) paired with expanded Q01–Q10 survey spacing so Page 3 achieves balanced top-to-bottom density.
  - **Page 4**: Q11–Q30 expanded proportionally, followed by Guardian/Student signatures, taller `44px` Institution Name & EIIN rows, larger `19 × 19px` committee checkboxes, and well-spaced 3-column Committee Signatures above the Page 4 footer.
  - **Page 5**: Larger `18px` underlined title, generous spacing across rules `১`–`৫`, and a larger framed HSP-MIS notice box filling the sheet evenly above `পৃষ্ঠা ৫ (৫)`.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Synchronized Dual-Renderer Geometry (Live Preview + 300-DPI Canvas PDF)**:
  - *Chosen Approach*: Apply matching proportional typography, padding, row heights, and header positioning across both the React vector sheet preview and the 300-DPI Canvas-to-PDF renderer.
  - *Why*: Guarantees what students inspect on screen matches the downloaded 300-DPI PDF and native `window.print()` sheet line-for-line, while preserving crisp `oklch`-free export reliability.
  - *Alternatives Considered*: Capturing DOM via screenshots (rejected because raster DOM capture degrades Bengali shaping sharpness and fails with modern Tailwind color functions).
- **Decision 2 — Non-Destructive Institution Blank Toggle**:
  - *Chosen Approach*: Keep `includeInstitutionOfficeSection` (`false` by default) separate from user-typed institution fields (`schoolOfficeName`, `schoolEiin`, `committeeRecommendation`) in persisted state.
  - *Why*: Turning the toggle off guarantees a 100% blank office-use section on Page 4 without erasing previously entered school data if an operator toggles back on, and prevents accidental pre-filling when loading sample data.

---

## 4. Technical Architecture & Data Strategy

```
┌──────────────────────────────────────────────────────────────────────┐
│                   Form State (localStorage + Defaults)               │
│  • EMPTY_UPOBRITTI_DATA / SAMPLE_UPOBRITTI_DATA                      │
│  • includeInstitutionOfficeSection: false (blank office use default) │
└───────────────────────────────┬──────────────────────────────────────┘
                                │
             ┌──────────────────┴──────────────────┐
             ▼                                     ▼
┌────────────────────────────┐      ┌──────────────────────────────────┐
│ Step 1–5 Guided Editor     │      │ Dual Vector Output Engines       │
│ • Step 4 Office Toggle:    │      │ 1. Live A4 Preview + Native Print│
│   OFF -> Page 4 Office     │      │    • Full-width centered headers │
│          cells & ticks stay│      │    • 15-15.5px bold cell values  │
│          blank on sheet    │      │    • Full-height A4 vertical fill │
│   ON  -> Unlocks School    │      │ 2. 300-DPI Canvas -> pdf-lib PDF │
│          Name, EIIN &      │      │    • Identical centerline, box   │
│          deselectable verdict      │      heights & blank-office mask   │
└────────────────────────────┘      └──────────────────────────────────┘
```

- **State & Rendering Rules**:
  - When `data.includeInstitutionOfficeSection` is `false`, both the React A4 sheet and the Canvas PDF renderer treat `schoolOfficeName`, `schoolEiin`, and `committeeRecommendation` as empty strings, rendering clean blank white table cells and unticked checkboxes ready for manual school stamp/pen verification.
  - Clicking an already-selected committee recommendation (`eligible` or `ineligible`) deselects it back to `''`.
  - Every page (`0..4`) undergoes automated DOM height (`scrollHeight <= 1123`) and footer-visibility checks across both empty and sample states so enlarged fonts and taller rows never clip any signature or `"Form Filled by VibeDesk.si"` footer.
