# VibeDesk Calculator Implementation Ledger & Batch Handoff Log

**Repository**: `AhammadAnsar/VibeDesk` (`vibedesk.si`)  
**Brief Sources**: `VibeDesk-Google-AI-Studio-Master-Prompt.md`, `VibeDesk-DESIGN.md`, `VibeDesk-Calculator-Keyword-Map.csv` (362 rows: 108 existing, 51 extensions, 140 new-tool queries, 63 other-intent queries — 45 guides/install/directives + 18 explicit non-tool dispositions)  
**Design Authority**: `/DESIGN.md`  
**Total Published Tools in Registry**: **75** (including **36** new calculators/guides across Batches 2–5, **8** major Batch 1 upgrades/extensions, and all retained existing calculators, converters, PDF, image, text, file, and form tools)

---

## 1. Live Checkout Audit & Retained Tools

Verified against `src/data/toolRegistry.ts`, `src/data/calculatorBatch345Entries.ts`, `src/components/workspaces/CalculatorToolRunner.tsx`, `src/views/CategoryView.tsx`, `src/views/ToolPageView.tsx`, and `public/sitemap.xml`.

### Existing Tools Retained & Upgraded (Batch 1)
| Route | Tool ID | Status | Implemented Capabilities |
|---|---|---|---|
| `/calculators/age-calculator/` | `age-calculator` | **Upgraded (Reference Screen 1)** | DESIGN.md Bangla-first UI, `বয়স হিসাব`, `চাকরির কাট-অফ` (32 yr), `বয়স থেকে জন্মতারিখ` (exact & completed-years range), `বয়সের পার্থক্য`, Bangla/Latin parser, `?mode=` deep links |
| `/calculators/land-calculator/` | `bd-land-calculator` | **Extended** | Shotok/Katha/Bigha/Acre/Kani converter, 4-side plot area with explicit approximation notice, CS/SA/RS Khatian `আনা–গন্ডা–কড়া–ক্রান্তি–তিল` & BS `অযুতাংশ` share calculator (`?mode=khatian`) |
| `/calculators/gpa-calculator/` | `gpa-cgpa-calculator` | **Extended** | SSC/HSC 5.00 scale with 4th-subject bonus, University 4.00 CGPA, National University (NU) Honours/Degree/Masters year-wise CGPA (`?mode=nu`) |
| `/calculators/salary-calculator/` | `bd-salary-calculator` | **Extended (Pay Scale 2026 intact)** | Preserved National Pay Scale 2026 Govt fixation, 3-phase basic, salary card & Facebook share/download modal; added `বকেয়া বেতন` (Salary Arrears) month-by-month tab (`?mode=arrears`) |
| `/calculators/mpo-salary-calculator/` | `mpo-salary-calculator` | **Retained & Linked** | Preserved MPO Teacher/Employee Pay Scale 2026, 10% deduction, salary card & timeline |
| `/calculators/date-calculator/` | `date-difference-calculator` | **Extended** | Date difference, Bangladesh Fri–Sat working days, add/subtract dates, and `সময় ক্যালকুলেটর` (hours/minutes duration with night-shift support) |
| `/calculators/basic-calculator/` | `basic-calculator` | **Extended** | Standard keypad + tape, Scientific (`DEG`/`RAD`, trig, log, ln, roots, factorial), Binary/Octal/Hex conversion & binary arithmetic |
| `/calculators/percentage/` | `percentage-calculator` | **Extended** | 4 percentage modes + step-by-step hand calculation guide (`ক্যালকুলেটর ছাড়া পার্সেন্টেজ বের করার নিয়ম`) |
| `/calculators/loan-calculator/` | `loan-emi-calculator` | **Extended** | Reducing-balance EMI, flat vs reducing comparison, editable Bangladesh bank presets (BRAC, City, DBBL, Sonali, Agrani, Islami, Community, Rupali, Janata) |
| `/calculators/discount-tax-calculator/` | `discount-vat-calculator` | **Retained** | Stacked discount & VAT excl/incl |
| `/calculators/average-calculator/` | `average-statistics-calculator` | **Retained** | Strict parser + Mean/Median/Range/SD |
| `/calculators/electricity-bill-calculator/` | `electricity-bill-calculator` | **Retained** | BERC residential lifeline & telescopic slabs + VAT |
| `/calculators/mutation-fee-calculator/` | `mutation-khatian-fee-calculator` | **Retained (dead link fixed in `/calculators/`)** | Official BDT 1,170 e-Mutation + Khatian/Map fees |
| `/calculators/epassport-fee-calculator/` | `epassport-fee-calculator` | **Retained** | DIP 48/64p, 5/10yr + 15% VAT |
| `/calculators/brta-driving-licence-fee/` | `brta-rjsc-fee-calculator` | **Retained (dead link fixed in `/calculators/`)** | Driving licence & RJSC fee estimator |
| `/calculators/government-service-readiness/` | `govt-service-readiness-checker` | **Retained (dead link fixed in `/calculators/`)** | Passport/NID/Birth/Land readiness checklist |
| `/converters/unit-converter/` | `measurement-converter` | **Retained** | Length, Weight (`পাউন্ড টু কেজি`), Temperature (`সেলসিয়াস থেকে ফারেনহাইট`), Area, Storage, Speed |

---

## 2. Newly Built Working Calculators & Guides (36 Tools across Batches 2–5)

### Batch 2 — Everyday Bangladesh New Tools (11)
1. `/calculators/timber-calculator/` (`timber-calculator`) — Round log Hoppus formula `(G/4)² × L / 144` & sawn timber CFT + price
2. `/calculators/gold-calculator/` (`gold-calculator`) — Vori–Ana–Roti–Point ⇄ Gram (1 Vori = 11.664g) + editable rate, making charge & 5% VAT jewelry bill
3. `/calculators/brick-calculator/` (`brick-calculator`) — 5" & 10" brick walls with door/window deductions, cement & sand estimates
4. `/calculators/tiles-calculator/` (`tiles-calculator`) — Floor/wall tiles count, box count & cutting wastage %
5. `/calculators/soil-sand-calculator/` (`soil-sand-calculator`) — Earth filling/excavation & sand CFT, m³, truckload count
6. `/calculators/rod-weight-calculator/` (`rod-weight-calculator`) — MS rod weight in kg & metric tons (`D²/162.2` per meter, `D²/533` per foot)
7. `/calculators/house-cost-calculator/` (`house-cost-calculator`) — Floor area × stories budget & material-wise breakdown
8. `/calculators/cash-out-charge-calculator/` (`cash-out-charge-calculator`) — bKash/Nagad/Rocket editable cash-out fee (net-in-hand & total-balance modes)
9. `/calculators/compound-interest-calculator/` (`compound-interest-calculator`) — Compound vs simple interest with natural Bangla year schedule (`বছর ১`, `বছর ২`...)
10. `/calculators/budget-calculator/` (`budget-calculator`) — Personal/family income vs essential/discretionary expenses & savings rate
11. `/calculators/daily-profit-calculator/` (`daily-profit-calculator`) — Unit profit, gross margin %, net daily/monthly profit & break-even units

### Batch 3 — Bangladesh Public-Service & Financial Tools (12)
12. `/calculators/deed-registration-fee-calculator/` (`deed-registration-fee-calculator`) — **Reference Screen 2**: Saf-Kabala vs blood-relation Heba, editable gain tax, explicit warning for unsupported/special mouza localities (never fabricates zero)
13. `/calculators/land-tax-calculator/` (`land-tax-calculator`) — Agricultural (25 bigha / 825 decimal exemption), residential & commercial annual LD Tax + 6.25% arrears interest
14. `/calculators/brta-vehicle-fee-calculator/` (`brta-vehicle-fee-calculator`) — Motorcycle & private car registration, tax token, fitness & ownership transfer with 15% VAT & AIT breakdown
15. `/calculators/pension-gratuity-calculator/` (`pension-gratuity-calculator`) — 5–25 yr pension table (21%–90%), 50% surrender × 230/245/260/265 gratuity exchange rate, net monthly & medical allowance
16. `/calculators/prl-retirement-calculator/` (`prl-retirement-calculator`) — 59-yr (general) & 60-yr (freedom fighter) PRL start date, final retirement date & 18-month lump grant
17. `/calculators/gpf-calculator/` (`gpf-calculator`) — July–June FY monthly ledger with tiered 13% / 12% / 11% slab interest (editable)
18. `/calculators/sanchaypatra-calculator/` (`sanchaypatra-calculator`) — Poribar, Pensioner, 3-Monthly & 5-Year NSC net profit after 5% / 10% AIT with editable gazette rates
19. `/calculators/dps-calculator/` (`dps-calculator`) — Monthly/quarterly compounding DPS maturity after 10% (TIN) or 15% (non-TIN) source tax
20. `/calculators/income-tax-calculator/` (`income-tax-calculator`) — Bangladesh NBR taxpayer categories, 1/3 salaried exemption (max ৳4.5L), progressive slabs, investment rebate & area-based minimum tax (৳5,000 / ৳4,000 / ৳3,000)
21. `/calculators/postal-rate-calculator/` (`postal-rate-calculator`) — Bangladesh Post domestic letter, registered, GEP & parcel weight slabs + AD fee
22. `/calculators/insurance-premium-calculator/` (`insurance-premium-calculator`) — Illustrative life & health insurance annual/installment premium estimator
23. `/calculators/ibas-tada-calculator/` (`ibas-tada-calculator`) — Grade-based TA/DA estimator + iBAS++ official station-distance guidance

### Batch 4 — Inheritance, Zakat & Health Tools (7)
24. `/calculators/inheritance-calculator/` (`inheritance-calculator`) — **Reference Screen 3**: Explicit law selection (`unselected` initial state — never defaults silently), exact rational-fraction Muslim Sunni Hanafi Faraiz (Ashab-ul-Furuz, Asaba, Awl, Radd, Hajb blocking) & Bangladesh Hindu Dayabhaga + 1937 Act (with Stridhan scope notice)
25. `/calculators/zakat-calculator/` (`zakat-calculator`) — Editable silver (52.5 vori) & gold (7.5 vori) Nisab, full asset categories minus immediate debts, 2.5% Zakat
26. `/calculators/pregnancy-calculator/` (`pregnancy-calculator`) — LMP (Naegele + cycle adjustment), Ultrasound & Conception methods, weeks/days & trimester; strict browser-only privacy
27. `/calculators/period-ovulation-calculator/` (`period-ovulation-calculator`) — Next period, estimated ovulation & fertile window with mandatory non-contraception safety banner (`জরুরি সতর্কতা`)
28. `/calculators/bmi-calculator/` (`bmi-calculator`) — Dual Adult (WHO + South Asian/Bangladesh 23+ cutoff) vs separate Child/Adolescent (5–18 yr) WHO 2007 BMI-for-Age evaluation (never applies adult cutoffs to children)
29. `/calculators/calorie-calculator/` (`calorie-calculator`) — Mifflin-St Jeor BMR & 5-level TDEE with safe deficit/surplus targets
30. `/calculators/egfr-calculator/` (`egfr-calculator`) — Race-free CKD-EPI 2021 (mg/dL & µmol/L) + KDIGO G1–G5 staging; explicitly rejects age `<18` with pediatric formula notice

### Batch 5 — Specialist Utilities & Guides (6)
31. `/calculators/solar-calculator/` (`solar-calculator`) — Rooftop solar kWp sizing vs usable roof sqft cap, panel count, inverter & on-grid/hybrid generation
32. `/calculators/cattle-weight-calculator/` (`cattle-weight-calculator`) — Tape-measure Schaeffer's formula `(G² × L) / 300` lb → kg/maund + dressed meat estimate
33. `/calculators/bearing-size-finder/` (`bearing-size-finder`) — ISO 6000/6200/6300 lookup by bearing code or ID/OD/Width (mm) with bore-code decoding
34. `/calculators/cricket-nrr-calculator/` (`cricket-nrr-calculator`) — Ball-exact 6-ball over parser (`17.3` = 105 balls = 17.5 overs; rejects `.6`–`.9`) + ICC all-out full-quota rule
35. `/calculators/zodiac-calculator/` (`zodiac-calculator`) — Tropical (Western) & Sidereal (Bangla/Vedic) sun sign side-by-side with explicit moon-sign limitation
36. `/calculators/calculator-buying-exam-guide/` (`calculator-buying-exam-guide`) — SSC/HSC/BCS non-programmable model list, Bangladesh price guide, turn-off key sequences, history/types/meaning, hand square-root notes & mobile home-screen shortcut instructions

---

## 3. 362-Row Keyword Coverage & Non-Tool Dispositions (Batch 6)

Verified programmatically by `src/data/keywordCoverage.test.ts` against `public/assets/aistudio/VibeDesk-Calculator-Keyword-Map_a9440f64.csv`:

- **Total CSV rows audited**: **362 / 362 (100%)**
  - **Existing retained/upgraded tools (`বিদ্যমান`)**: 108 rows → all resolved in top 3
  - **Extended modes on existing tools (`সম্প্রসারণ`)**: 51 rows → all resolved in top 3
  - **New working calculator tools (`নতুন`)**: 140 rows → all resolved in top 3
  - **Guides, install shortcuts & iBAS directive (`গাইড`: 40, `ইনস্টল নির্দেশনা`: 4, `নির্দেশিকা`: 1)**: 45 rows → all resolved in top 3
  - **Total actionable rows resolved to exact target tool in top 3**: **344 / 344 (100%)**
- **Explicit non-tool / intentionally excluded rows (18 rows — no fake placeholder calculators built)**:
  - `ভিন্ন পণ্য` (3 rows): `ক্যালকুলেটর লক` / vault privacy-hiding app intent (different product category, not a web calculator)
  - `অনির্দিষ্ট` (10 rows): ambiguous, political, or meme terms (`ইসলামিস্ট ক্যালকুলেটর`, `শাহবাগী স্কোর ক্যালকুলেটর`, `দেশ নেতার চাঁদা ক্যালকুলেটর`, single-letter `এস/এইচ ক্যালকুলেটর`, etc.)
  - `বিনোদন` (3 rows): novelty/game-trade queries (`লাভ ক্যালকুলেটর নাম`, `লোভে ক্যালকুলেটর নাম`, `blox ফলের মূল্য ক্যালকুলেটর`)
  - `তথ্যপাতা` (2 rows): dowry-related queries (`যৌতুক ক্যালকুলেটর অ্যাপ`, `যৌতুক ক্যালকুলেটর টুল`) — intentionally excluded as dowry is illegal in Bangladesh; voluntary wedding budgeting belongs separately under personal budget planning

---

## 4. Formula & Policy Source Summary

- **Bangladesh Pay Scale 2026 & MPO**: National Pay Scale 2026 Gazette tables, Clause 5 fixation, Clause 1(3) phased basic, Clause 15(6) house rent, MPO 10% retirement-welfare deduction.
- **Land, Deed & LD Tax**: Bangladesh standard land units (1 decimal = 435.6 sqft, 1 katha = 720 sqft, 1 bigha = 33 decimal), CS/SA/RS 16-ana & BS 10,000-ojutangsho systems, Sub-Registry Saf-Kabala/Heba fee structure, LD Tax 25-bigha agricultural exemption & 6.25% arrears rate.
- **Govt Service & Savings/Tax**: Finance Division pension simplification table (5–25 yrs, 50% surrender, 230/245/260/265 rates), Public Service Act PRL (59/60 yrs), GPF tiered 13%/12%/11% interest, National Savings Directorate Sanchaypatra + 5%/10% AIT, NBR Income Tax Act 2023 slabs/rebate/minimum tax, Bangladesh Post domestic tariff, BRTA vehicle fee + 15% VAT.
- **Inheritance & Zakat**: Sunni Hanafi Faraiz (Muslim Family Laws Ordinance 1961) with exact GCD rational fractions, Awl, Radd, Hajb; Bangladesh Hindu Dayabhaga + Hindu Women's Rights to Property Act 1937; Hanafi Nisab (52.5 vori silver / 7.5 vori gold, editable BAJUS rates).
- **Health**: Naegele's Rule & cycle adjustment, WHO Adult + WHO Asian/South-Asian BMI cutoffs, WHO 2007 5–19 yr BMI-for-Age, Mifflin-St Jeor BMR/TDEE, CKD-EPI 2021 Race-Free Creatinine eGFR + KDIGO staging.
- **Construction & Specialist**: Hoppus timber formula, 1 vori = 11.664 g, MS steel rod `D²/162.2` & `D²/533`, Schaeffer's cattle weight `(G² × L)/300`, ISO 15 deep-groove ball bearings (6000/6200/6300), ICC ball-exact Net Run Rate & all-out quota rule.

---

## 5. Automated Tests & Playwright Visual QA Log

- **Automated Tests**: `npx tsx --test src/utils/*.test.ts src/data/*.test.ts` → **92 passed, 0 failed** (including 75-tool registry integrity, alias resolution, all Batch 1–5 mathematical/policy unit tests, and 362-row CSV keyword coverage).
- **Build & Type Check**: `compile_applet` (Vite production build) + `lint_applet` (`tsc --noEmit`) → **0 errors**.
- **Playwright Visual & Layout QA (Local Preview `http://localhost:3000`)**:
  - **Batch 1**: `.qa-screenshots/batch1/` — mobile (`390×844`) & desktop (`1440×900`) verified on Reference Screen 1 (`/calculators/age-calculator/`), `/calculators/`, land, GPA, date, basic/scientific/binary, percentage, loan, salary arrears.
  - **Batch 2**: `.qa-screenshots/batch2/` — 22 screenshots (`390×844` & `1440×900`) across all 11 everyday calculators; fixed unnatural Bangla ordinal (`২ম বছর` → `বছর ২`) in Compound Interest.
  - **Batches 3, 4 & 5**: `.qa-screenshots/batch345/` — 52 viewport checks (`h1 === 1`, `scrollWidth === clientWidth`, 0 overflow) across `/calculators/` + all 25 new routes, plus 38 saved screenshots including Reference Screen 2 (`deed-1440x900.png`, `deed-390x844.png`) and Reference Screen 3 (`inheritance-1440x900.png` unselected, `inheritance-muslim-1440x900.png`, `inheritance-hindu-1440x900.png`), `directory-1440x900.png`, `pension-1440x900.png`, `income-tax-1440x900.png`, `zakat-390x844.png`, `ovulation-1440x900.png`, `bmi-390x844.png`, `egfr-1440x900.png`, `cricket-nrr-1440x900.png`, and `guide-1440x900.png`.
- **Deployment Scope**: Verified locally in Vite dev & production builds; no push or deployment performed.
