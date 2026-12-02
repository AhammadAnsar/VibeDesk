# VibeDesk Canonical Tool & Form Inventory

All public utilities and official forms are governed by the single centralized registries in `/src/data/toolRegistry.ts` (`TOOL_REGISTRY`) and `/src/data/formRegistry.ts` (`FORM_REGISTRY`).

## Summary Counts
- **Published Canonical Tools**: 33 across 6 categories (`pdf`: 8, `images`: 5, `calculators`: 10, `converters`: 3, `text-tools`: 5, `file-utilities`: 2)
- **Published Official Bangladeshi Forms**: 68 across 10 categories under `/forms/`
- **Published Upobritti SEO Guide Clusters**: 5 root-level Bengali editorial guides

---

## 1. PDF Management (`/pdf/`)
| Tool ID | Canonical Route | Aliases | Engine | Status |
| :--- | :--- | :--- | :--- | :--- |
| `merge-pdf` | `/pdf/merge-pdf/` | — | `pdf-lib` client-side document assembler | `published` |
| `split-pdf` | `/pdf/split-pdf/` | — | `pdf-lib` page extractor + `JSZip` | `published` |
| `organize-pdf` | `/pdf/organize-pdf/` | — | `pdf-lib` page reorder & rotation engine | `published` |
| `pdf-to-images` | `/pdf/pdf-to-images/` | — | `pdfjs-dist` HTML5 Canvas renderer | `published` |
| `images-to-pdf` | `/pdf/images-to-pdf/` | — | `pdf-lib` image embedding engine | `published` |
| `watermark-page-numbers-pdf` | `/pdf/watermark-pdf/` | — | `pdf-lib` vector typography overlay | `published` |
| `pdf-metadata-cleaner` | `/pdf/pdf-metadata/` | — | `pdf-lib` document info dictionary editor | `published` |
| `compress-pdf` | `/pdf/compress-pdf/` | `reduce-pdf-size`, `shrink-pdf` | `pdf-lib` object stream compactor & `pdfjs-dist` canvas re-encoder | `published` |

## 2. Image Tools (`/images/`)
| Tool ID | Canonical Route | Aliases | Engine | Status |
| :--- | :--- | :--- | :--- | :--- |
| `compress-image` | `/images/compress-image/` | — | Browser Canvas quantization & encoder | `published` |
| `resize-image` | `/images/resize-image/` | `teletalk-photo-resizer`, `bd-job-photo-resizer`, `signature-resizer`, `passport-photo-resizer` | HTML5 Canvas interpolation + Binary-Search Target-KB Encoder | `published` |
| `convert-image` | `/images/convert-image/` | — | Native Canvas MIME transcoder | `published` |
| `crop-rotate-image` | `/images/crop-rotate-image/` | — | 2D Canvas affine transform processor | `published` |
| `image-inspector-color-picker` | `/images/image-inspector/` | — | Canvas pixel buffer sampler | `published` |

## 3. Calculators (`/calculators/`)
| Tool ID | Canonical Route | Aliases | Engine | Status |
| :--- | :--- | :--- | :--- | :--- |
| `percentage-calculator` | `/calculators/percentage/` | — | Instant floating-point math engine | `published` |
| `basic-scientific-calculator` | `/calculators/basic-calculator/` | — | Safe arithmetic expression parser | `published` |
| `loan-mortgage-calculator` | `/calculators/loan-calculator/` | — | Compound amortization formula engine | `published` |
| `date-difference-calculator` | `/calculators/date-calculator/` | — | UTC calendar & weekday enumeration engine | `published` |
| `discount-vat-calculator` | `/calculators/discount-tax-calculator/` | — | Retail net/gross financial engine | `published` |
| `average-stats-calculator` | `/calculators/average-calculator/` | — | Strict token validator + descriptive statistics engine | `published` |
| `age-calculator` | `/calculators/age-calculator/` | `govt-job-age-calculator`, `bcs-age-calculator`, `job-age-calculator` | True calendar month-boundary & BD 32-year job age engine | `published` |
| `gpa-cgpa-calculator` | `/calculators/gpa-calculator/` | `ssc-gpa-calculator`, `hsc-gpa-calculator`, `cgpa-calculator`, `nu-cgpa-calculator` | BD Education Board 5.00 & UGC 4.00 grading engine | `published` |
| `bd-land-calculator` | `/calculators/land-calculator/` | `land-area-calculator`, `katha-to-decimal`, `shotok-to-katha` | Official BD Land Survey Equivalence Engine | `published` |
| `bd-salary-calculator` | `/calculators/salary-calculator/` | `pay-scale-calculator`, `govt-salary-calculator`, `bd-pay-scale-2015` | Finance Division National Pay Scale 2015 Gazette Step & Slab Engine | `published` |

## 4. Unit & Data Converters (`/converters/`)
| Tool ID | Canonical Route | Aliases | Engine | Status |
| :--- | :--- | :--- | :--- | :--- |
| `unit-measurement-converter` | `/converters/unit-converter/` | — | Precision SI & binary unit conversion matrix | `published` |
| `csv-json-converter` | `/converters/csv-json-converter/` | — | RFC-4180 CSV state machine & JSON serializer | `published` |
| `base64-url-converter` | `/converters/base64-url-converter/` | — | TextEncoder UTF-8 byte stream codec | `published` |

## 5. Text & Developer Tools (`/text-tools/`)
| Tool ID | Canonical Route | Aliases | Engine | Status |
| :--- | :--- | :--- | :--- | :--- |
| `text-compare` | `/text-tools/text-compare/` | — | Longest Common Subsequence (LCS) line diff engine | `published` |
| `json-formatter-validator` | `/text-tools/json-formatter/` | — | Native V8 JSON parser & serializer | `published` |
| `word-character-counter` | `/text-tools/word-counter/` | — | Real-time lexical boundary analyzer | `published` |
| `case-line-utility` | `/text-tools/case-converter/` | — | Regex & locale-aware string transformer | `published` |
| `bijoy-unicode-converter` | `/text-tools/bijoy-to-unicode/` | `unicode-to-bijoy`, `converters/bijoy-to-unicode`, `converters/unicode-to-bijoy`, `number-to-words-bangla` | Deterministic Bengali grapheme cluster & pre-base vowel reordering engine | `published` |

## 6. File Utilities (`/file-utilities/`)
| Tool ID | Canonical Route | Aliases | Engine | Status |
| :--- | :--- | :--- | :--- | :--- |
| `zip-archive-creator` | `/file-utilities/zip-creator/` | — | JSZip DEFLATE compression engine | `published` |
| `file-hash-checksum` | `/file-utilities/file-checksum/` | — | Hardware-accelerated Web Crypto API (`crypto.subtle`) | `published` |
