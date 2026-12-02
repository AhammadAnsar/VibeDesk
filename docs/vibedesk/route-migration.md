# VibeDesk Route Architecture & Alias Resolution Map

VibeDesk preserves all existing indexed URLs and uses `resolveToolRouteOrAlias(categorySlug, toolSlug)` in `/src/data/toolRegistry.ts` and `/src/App.tsx` so user-expected alias routes resolve seamlessly to their canonical workspace while emitting the canonical `<link rel="canonical" ...>` tag.

## Canonical Route Pattern
- Home: `/`
- All Tools Directory: `/tools/`
- Category Hubs: `/pdf/`, `/images/`, `/calculators/`, `/converters/`, `/text-tools/`, `/file-utilities/`
- Canonical Tool Pages: `/:category/:slug/`
- Official Forms Directory: `/forms/`
- Official Fillable Form Pages: `/forms/:formSlug/` (68 Bangladeshi official forms)
- Upobritti Editorial Guides: `/somonnito-upobritti-kormosuchi/`, `/upobritti-abedon-form-puron/`, `/upobritti-taka-kobe-dibe/`, `/upobritti-songkranto-notice/`, `/pmeat-upobritti-vorti-sohayota/`

## Alias Resolution Table
| Requested Alias Path | Resolved Canonical Path | Canonical Tool ID | Behavior |
| :--- | :--- | :--- | :--- |
| `/images/teletalk-photo-resizer/` | `/images/resize-image/` | `resize-image` | Renders Resize Image & Job Photo/Signature workspace with `<link rel="canonical" href="https://vibedesk.si/images/resize-image/">` |
| `/images/bd-job-photo-resizer/` | `/images/resize-image/` | `resize-image` | Resolves to `resize-image` |
| `/images/signature-resizer/` | `/images/resize-image/` | `resize-image` | Resolves to `resize-image` |
| `/pdf/reduce-pdf-size/` | `/pdf/compress-pdf/` | `compress-pdf` | Resolves to `compress-pdf` |
| `/converters/bijoy-to-unicode/` | `/text-tools/bijoy-to-unicode/` | `bijoy-unicode-converter` | Cross-category alias resolves to `bijoy-unicode-converter` |
| `/text-tools/unicode-to-bijoy/` | `/text-tools/bijoy-to-unicode/` | `bijoy-unicode-converter` | Resolves to `bijoy-unicode-converter` |
| `/calculators/govt-job-age-calculator/` | `/calculators/age-calculator/` | `age-calculator` | Resolves to `age-calculator` |
| `/calculators/bcs-age-calculator/` | `/calculators/age-calculator/` | `age-calculator` | Resolves to `age-calculator` |
| `/calculators/ssc-gpa-calculator/` | `/calculators/gpa-calculator/` | `gpa-cgpa-calculator` | Resolves to `gpa-cgpa-calculator` |
| `/calculators/hsc-gpa-calculator/` | `/calculators/gpa-calculator/` | `gpa-cgpa-calculator` | Resolves to `gpa-cgpa-calculator` |
| `/calculators/cgpa-calculator/` | `/calculators/gpa-calculator/` | `gpa-cgpa-calculator` | Resolves to `gpa-cgpa-calculator` |
| `/calculators/land-area-calculator/` | `/calculators/land-calculator/` | `bd-land-calculator` | Resolves to `bd-land-calculator` |
| `/calculators/katha-to-decimal/` | `/calculators/land-calculator/` | `bd-land-calculator` | Resolves to `bd-land-calculator` |
| `/calculators/pay-scale-calculator/` | `/calculators/salary-calculator/` | `bd-salary-calculator` | Resolves to `bd-salary-calculator` |
| `/calculators/govt-salary-calculator/` | `/calculators/salary-calculator/` | `bd-salary-calculator` | Resolves to `bd-salary-calculator` |
