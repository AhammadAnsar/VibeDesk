# VibeDesk Design Guide (`DESIGN.md`)

Authoritative project-wide design specification for VibeDesk (`vibedesk.si`), reconciled against the live codebase (`index.html`, `src/index.css`, `src/context/LocaleContext.tsx`, `src/data/toolLocalization.ts`, `src/components/ToolThumbnail.tsx`, `src/components/Layout.tsx`, `src/views/HomeView.tsx`, `src/views/CategoryView.tsx`, `src/views/ToolPageView.tsx`, and all workspaces). All discovery screens, category directories, calculators, file tools, and supporting pages follow these rules while preserving official A4 print templates and the National Pay Scale 2026 Salary Card.

---

## 1. Site Language & Persistence Contract

- **Default Language**: **English (`en`)** is the default across the entire site, including Bangladesh-specific calculators and utilities, on a fresh visit to a neutral URL regardless of browser language or location.
- **Global Switch**: Every page displays a single, visible, keyboard-accessible `English / বাংলা` switch in the top header (`src/components/Layout.tsx`), backed by `src/context/LocaleContext.tsx`. No duplicate secondary language switches are rendered inside calculator shells.
- **Locale Resolution Priority**:
  1. Explicit locale query parameter (`?lang=bn` or `?lang=en`) on arrival — immediately applied and persisted.
  2. Saved user preference in `localStorage` (`vibedesk_locale`) — reused across navigation, reloads, and subsequent visits.
  3. Default `'en'` on fresh visits to neutral URLs.
- **State Preservation**: Switching languages updates the entire interface live (navigation, search, tool titles, descriptions, inputs, validation, results, dialogs, empty states, accessible names, `<title>`, meta description, and `<html lang="en|bn">`) without losing the active tool, mode, entered values, or computed results.
- **Jurisdiction Independence**: Switching language is independent of Bangladesh jurisdiction, local units (decimal/katha/bigha, vori/ana/roti, CFT), and currency (`৳`).
- **Bilingual Search**: Search accepts queries in both English and Bengali script regardless of the active UI language.
- **Official Forms**: Statutory Bangladesh forms keep authentic official Bengali/English print wording where faithful reproduction is required.

---

## 2. Visual Language & Resolved Tokens

| Semantic Token | CSS Custom Property | Value | Usage |
|---|---|---|---|
| Canvas | `--vd-canvas` | `#FFFFFF` | Primary page canvas and card surface |
| Secondary surface | `--vd-surface` | `#F5F7F6` | Input panels, thumbnail ground, table headers, subtle strips |
| Primary ink | `--vd-ink` | `#182B29` | Headings, primary values, body copy, input text |
| Secondary text | `--vd-muted` | `#435652` | Field hints, secondary labels, metadata, notes |
| Control outline | `--vd-border` | `#C7D3D0` | Visible 1px border on cards, inputs, selects, buttons, tables |
| Subtle divider | `--vd-divider` | `#E3EAE8` | Hairline separators inside ledgers and sections |
| Primary action | `--vd-action` | `#075F53` | Primary buttons, active mode indicators, active links |
| Primary action hover | `--vd-action-hover` | `#054A41` | Hover/active state for primary CTA |
| Primary action soft | `--vd-action-soft` | `#EDF5F3` | Highlighted result summary / active selection tint |
| Focus ring | `--vd-focus` | `#12649A` | Keyboard `:focus-visible` outlines (`2px solid`, `2px offset`) |
| Error / alert | `--vd-error` | `#9D3028` | Validation errors, invalid ranges, negative status |
| Error soft | `--vd-error-soft` | `#FDF2F1` | Error alert surface |
| Thumbnail terracotta | `--vd-thumb-terracotta` | `#B85D3B` | Muted accent inside bespoke SVG app thumbnails only |
| Thumbnail maize | `--vd-thumb-maize` | `#C9922E` | Muted accent inside bespoke SVG app thumbnails only |
| Thumbnail blue | `--vd-thumb-blue` | `#2E6F95` | Muted accent inside bespoke SVG app thumbnails only |

### Hard Visual Constraints
- **Zero purple, violet, lavender, or purple gradients** (`#4F46E5`, `#4338CA`, `#EEF2FF`) anywhere across the entire site — including focus rings, active tabs, hover borders, links, and selection highlights.
- **Zero decorative chrome**: no neon glow, glossy mock devices, glassmorphism panels, static pill enclosures, thick `border-l-4` left accent bars on cards, emoji in interface copy, fake ratings/download counts/testimonials, builder leftovers, or scroll-triggered reveal animations.
- **Contrast**: `#182B29` on `#FFFFFF` (>14:1), `#435652` on `#FFFFFF`/`#F5F7F6` (>7.2:1), `#FFFFFF` on `#075F53` (>7.5:1) exceed WCAG AA/AAA.

---

## 3. Typography & Bangla Legibility

- **Primary Site Font Stack (English + Bangla)**:
  - **English / Latin & Numerals**: `Source Sans 3` (weights `400`, `500`, `600`, `700`; SIL Open Font License 1.1; fallback `system-ui, -apple-system, sans-serif`).
  - **Bengali Script**: `Noto Sans Bengali` (weights `400`, `500`, `600`, `700`; SIL Open Font License 1.1; used for all Bengali UI copy and Bengali runs within English pages).
  - **Code / Hashes**: `JetBrains Mono` (weights `400`, `500`, `600`; SIL Open Font License 1.1) with `tabular-nums`.
  - **Hind Siliguri Removed**: `Hind Siliguri` is completely excluded from `index.html`, `src/index.css`, components, fallbacks, and generated interface assets.
- **Document Exceptions (Preserved by Specification)**:
  - Official printable A4 statutory forms retain `Noto Serif Bengali` (`.font-noto-serif`) for print authenticity.
  - National Pay Scale 2026 Salary Card retains `Anek Bangla` (`.font-anek-bangla`) per prior user requirement.
- **Sizing & Spacing Rules**:
  - Body copy and form inputs start at `16px` (`text-base`) to `18px` (`text-lg`), preventing iOS auto-zoom and keeping conjuncts (`যুক্তবর্ণ`), `৳`, Bangla digits (`০–৯`), and `০`/`0` crisp.
  - Bangla line-height: `1.6`.
  - **Never letter-space Bangla**: `letter-spacing: 0` globally on body, headings, and `.vd-calc-root` so Bengali matra (`মাত্রা`) joins never split.
  - `font-variant-numeric: tabular-nums` on all computed outputs, tables, and numeric inputs.

---

## 4. App Catalogue & Bespoke SVG Thumbnails (`320×180`)

- **Shared Thumbnail Viewport**: `src/components/ToolThumbnail.tsx` renders lightweight, crisp inline SVGs at `viewBox="0 0 320 180"` (`aspect-[16/9]`) with consistent margins (`20px` safe padding), consistent stroke weights (`2px` structural, `1.5px` detail), paper-white cards on `#F5F7F6` ground, deep teal `#075F53`, dark ink `#182B29`, and muted terracotta `#B85D3B`, maize `#C9922E`, and blue `#2E6F95` accents.
- **Distinct Operation Artwork (Zero Cloned Glyph Boxes)**:
  - Every published tool renders a recognisable visual of its actual operation without relying on critical text inside the artwork:
    - **Merge PDF**: two document stacks aligning into one bound spine.
    - **Split PDF**: numbered strip separating cleanly along a dashed cut line.
    - **Resize Image**: live crop frame with corner handles and proportion guides.
    - **Land Measurement**: measured parcel with boundary ticks and subdivided lots.
    - **Salary**: aligned ledger rows on a payslip with an underlined total.
    - **Age**: two calendar dates connected by a measured span.
    - Every other published tool family (PDF Compress/Organize/Convert/Watermark/Metadata, Image Compress/Convert/Crop/Inspect, Timber, Gold, Brick/Tiles/Rod/Soil/House, Loan/Cash-Out/Compound/Budget/Profit, Deed/Land Tax/Mutation/BRTA, Pension/PRL/GPF/iBAS, Sanchaypatra/DPS/Tax/Postal/Insurance, Inheritance, Zakat, Pregnancy/Ovulation/BMI/Calorie/eGFR, Solar/Cattle/Bearing/Cricket/Zodiac/Guide, Converters, Text/Dev, File Utilities) has its own bespoke composition.
- **Card Interaction & Mobile Adaptability (`src/components/ToolCard.tsx`)**:
  - Entire card is ONE accessible `<a>` link with no redundant inner "Open" button.
  - Wide screens use an adaptive 2–3 column thumbnail grid; phones retain thumbnails at every size (compact 2-up cards when short titles fit, or clean horizontal thumbnail cards when longer localized titles need width).
  - Compact outline icons remain appropriate for search dropdowns and recents.

---

## 5. Page Patterns

### Home Page (`src/views/HomeView.tsx`)
1. Compact brand header + single-line navigation + global `English / বাংলা` switch.
2. Direct opening heading: **"Tools for files, forms and calculations"** (বাংলা: **"ফাইল, ফরম ও হিসাবের টুলস"**).
3. Labeled search input with concrete example (`"compress image"` / `"ছবি ছোট করা"`), accompanied on desktop by one signature editorial SVG composition (folded sheets, calendar leaf, crop frame) that collapses on mobile.
4. Working tasks visible within the first mobile viewport.
5. Clear entrances to real categories (PDF, Images, Calculators, Converters, Text Tools, File Utilities, Official Forms).
6. Curated app shelf labeled **"Selected tools"** (বাংলা: **"বাছাই করা টুলস"** — never unmeasured "Popular").
7. Single editorial feature highlighting the live scholarship form's blank digital interface and linking straight to `/forms/hsp-mis-upobritti/`.
8. Device-local Recents shown ONLY when real local visit history exists. Zero duplicate category tool grids and zero generic 3-card benefit rows.

### Category Pages (`src/views/CategoryView.tsx`)
- Supersedes the earlier plain list treatment: ALL categories (`/pdf/`, `/images/`, `/calculators/`, `/converters/`, `/text-tools/`, `/file-utilities/`, `/tools/`) render bespoke `320×180` thumbnail cards grouped under clear topic headings.
- `/calculators/` uses the main search topic as heading with related tools and mode deep-links beneath it, retaining canonical URLs.
- Interactive filter + `sessionStorage` filter and scroll restoration when returning via browser Back.

### Working Screens
- Title and first useful control appear together on direct entry without decorative hero banners or generic intros.
- **PDF (`/pdf/merge-pdf/` etc.)**: accessible file picker + desktop drop zone; real file list with Up/Down keyboard reorder and remove controls; primary CTA `"Merge PDFs"` / `"PDF একত্র করুন"`; specific recovery prompt `"Choose at least one more PDF"` / `"আরও একটি PDF বেছে নিন"`; working download after processing.
- **Images (`/images/resize-image/` etc.)**: selected image becomes the live canvas; legible dimensions/controls; settings beside the image on desktop and underneath on mobile; real output file size shown after export.
- **Calculators & Converters**: inputs paired with units, immediate updates for simple conversions, `"Check Age"` / `"বয়স দেখুন"` on Age Calculator, aligned ledgers for salary/tax/fees with source & effective date directly below, progressive flows for deed & inheritance, preserved input on error and language switch.
- **Text Tools**: source and output side by side on desktop, reading order on mobile, immediate copy confirmation.
- **Static Pages, Guides, Empty Search & 404**: share identical typography, paper-white/deep-teal tokens, spacing, and bilingual support.

---

## 6. Privacy & Verification Checklist

- **Privacy**: URL params hold only navigation state (`?mode=`, `?lang=`). Personal inputs and files never enter URLs or analytics.
- **Viewports**: Verify at `360×800`, `390×844`, `768×1024`, `1440×900`, plus `320px` reflow and `200%` zoom.
- **Quality Gates**: Check computed fonts (`Source Sans 3` / `Noto Sans Bengali`, zero `Hind Siliguri`), fresh English load, explicit `?lang=bn`, reload persistence, switching back to English with state intact, Bangla conjuncts & `৳`, keyboard focus (`#12649A`), tap targets (`>= 44px`), zero horizontal overflow, zero duplicate controls, and before/after recapture pairs in `.qa-screenshots/redesign/`.
