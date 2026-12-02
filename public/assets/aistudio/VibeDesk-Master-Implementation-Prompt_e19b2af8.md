# VibeDesk.si — Repository-Aware Master Implementation Prompt

**Target:** https://vibedesk.si/  
**Prepared:** 2026-12-02  
**Mode:** Existing product enhancement, not a greenfield rewrite  
**Execution environment:** Antigravity, Codex, or another repository-capable coding agent  
**Product principle:** One tool. One purpose. One workspace. Less clutter, more utility.

## 1. Mission and operating rules

Act as a coordinated senior product engineering team: principal architect, frontend and browser-processing engineers, product/interaction designer, accessibility specialist, Bengali/English UX writer, technical SEO and search discovery specialist, security/privacy engineer, performance engineer, and QA engineer. Apply the relevant installed skills for repository inspection, browser automation, UI design, accessibility, testing, security, and search optimization. Inspect their instructions before using them. Where a skill is unavailable, use established engineering methods and document the gap. Do not invent skills or claim a human performed the work.

Your mission is to improve the existing VibeDesk.si platform, integrate missing high-value utilities for Bangladesh and global users, consolidate overlapping tools, and make every published tool genuinely useful, fast, accessible, accurate, private, and discoverable. Do not replace the existing product with a generic AI-generated redesign. Preserve valid functionality, brand identity, indexed URLs, working workflows, and deployment compatibility.

**Non-negotiable:** no duplicate engines, redundant actions, dummy data, mock results, placeholder routes, unfinished public features, fabricated benchmarks, fabricated testimonials, fabricated search metrics, or ranking guarantees. Do not add an account, database, server, paid API, or framework migration without a demonstrated requirement. Keep existing working code unless evidence supports change. Prefer static-first and local browser processing; do not promise zero cost or local-only processing for functionality that cannot satisfy those constraints.

## 2. Public-site evidence and limits

A limited external review on 2026-12-02 established the following:

| Observation | Evidence / status | Required action |
|---|---|---|
| Brand | `https://vibedesk.si/` returned title “VibeDesk – Everyday Digital Tools, Beautifully Simple” | Preserve brand unless the repository shows an approved replacement. |
| Existing calculator | Search snapshot for `https://vibedesk.si/calculators/average-calculator/` described number-list statistics and local processing | Audit and improve; do not recreate. Preserve route and test actual behavior. |
| Calculator content | Snapshot described count, sum, mean, median, min, max, range, usage, capabilities and FAQs | Check for repetitive sections and excess copy. Verify whether invalid tokens are silently ignored and whether initial sample data is presented as real input. |
| Full live UI and catalogue | Homepage body not readable in the external extraction; direct calculator extraction returned no readable body | Inspect rendered site and raw HTML using real browser and repository access. Do not infer an SPA, rendering bug or missing tool from limited extraction alone. |
| Sitemap and robots | External inspection could not retrieve `https://vibedesk.si/sitemap.xml` or `https://vibedesk.si/robots.txt` | Verify actual HTTP status, content, redirects, hosting and crawler accessibility. This is not proof the files are missing. |
| Other tools and stack | Not verified | Discover from repository, live routes, and build output before implementation. |

This is a bounded public observation, not a source-code audit, full crawl, accessibility audit, or measured keyword study. Treat every other tool listed below as a coverage requirement to reconcile, not a confirmed missing feature. Do not confuse unrelated products named VibeDesk with this domain.

## 3. Phase 0 — Discovery before edits

1. Inspect repository instructions (`AGENTS.md`, README, relevant skill files), package manifests, lockfiles, framework configuration, build and deployment scripts, environment variable examples, and current Git state. Never discard user changes or expose secrets.
2. Identify architecture, routing, generated pages, registry/catalogue, shared UI primitives, translations, calculation and processing modules, worker boundaries, browser compatibility, sitemap generation, metadata, analytics, and advertising integration.
3. Run existing build, lint, type checks and tests. Record baseline failures separately from regressions. Crawl public routes and generated HTML; compare live and repository versions. Capture mobile and desktop screenshots with actual browser automation if available. Inspect no-JS HTML, navigation, redirects, canonicals, indexability, and console/network failures.
4. Create a canonical tool inventory from routes, components, processing functions, presets, translations, sitemap, navigation, and indexed URLs. Include orphan pages and aliases. Use Search Console data only if legitimately available; otherwise mark unknown.
5. Record each tool's ID, canonical route, aliases, category, engine, input/output contracts, user job, supported formats, limits, source/formula version, test status, SEO intent, locale coverage, cost/privacy model and decision.
6. Assign one decision per tool: KEEP (functional), IMPROVE (existing deficiencies), MERGE (same underlying capability), CREATE (genuinely missing), REDIRECT (superseded route), DEFER (not feasible/verified). Include evidence and reason. Preserve useful distinct entry points even if they share an engine.
7. Write the audit and prioritized implementation backlog into existing documentation conventions (or `docs/vibedesk/tool-inventory.md` and `docs/vibedesk/implementation-plan.md`). Then execute the plan in coherent, tested batches. Do not stop at documentation.

Prioritize correctness and existing defects first, then high-intent utilities, low-cost integrations, and differentiated Bangladesh functionality. Use a separate change set for risky migrations; retain rollback paths. Do not deploy to production or alter accounts/billing/DNS unless explicitly authorized.

## 4. Target tool coverage and keyword intent matrix

The following is a candidate coverage map, not a promise to create a page for every phrase. Priority P0/P1/P2 is an editorial implementation proposal based on utility, feasibility and likely intent, not verified Bangladesh search volume. Confirm demand with Bangladesh-filtered Keyword Planner, Trends, Search Console and public SERP research if available. Never invent volumes, CPC, difficulty or rankings. Keep evidence in the backlog; revisit priority after research. English, Bangla and Banglish queries are hypotheses, not exact-match copy requirements.

| Priority | Capability group | Candidate keyword / user intent | Consolidation rule |
|---|---|---|---|
| P0 | Resize image by dimensions or size | image resizer, ছবি ছোট করার টুল, resize image 100kb/50kb/20kb/200kb | One image engine; dimension/byte targets and presets |
| P0 | Job photo and signature | Teletalk photo resizer, 300x300 photo, 300x80 signature, চাকরির ছবির সাইজ | Shared resizer with verified application presets, editable constraints |
| P0 | Image compression and crop | image compressor, compress jpg, crop image | Shared codecs; separate task views only if intent differs |
| P0 | Image conversion | JPG to PNG, PNG to JPG, WebP to JPG, HEIC/AVIF conversion | Shared format conversion engine; only supported formats |
| P0 | PDF assembly and page operations | merge PDF, split PDF, rotate PDF, reorder/extract/delete pages | One page engine; task-specific modes |
| P0 | Images and PDF | JPG to PDF, PDF to JPG/PNG | Shared raster and PDF adapters |
| P0 | PDF compression | compress PDF, PDF size reduce | Verified compression engine; never promise guaranteed byte target |
| P0 | Bangla legacy encoding | Bijoy to Unicode, Unicode to Bijoy, বিজয় টু ইউনিকোড | One bidirectional mapping engine, direction presets |
| P0 | Age and date | age calculator, বয়স ক্যালকুলেটর, date difference | Calendar-aware engine; explicit reference date |
| P0 | Education | SSC GPA, HSC GPA, CGPA calculator, NU CGPA, জিপিএ ক্যালকুলেটর | Versioned grading configurations on shared academic engine |
| P0 | Land | land calculator, কাঠা থেকে শতক, বিঘা, শতাংশ, decimal, acre, sq ft | Shared unit engine; explicit regional assumptions |
| P0 | Job eligibility | government job age calculator, আবেদনের বয়স | Date engine + verified circular-specific cutoff and criteria |
| P1 | PDF office conversion | PDF to Word/Excel/text, Word to PDF | Verify fidelity and support; scanned and text PDFs differ |
| P1 | PDF annotation and protection | PDF editor, watermark, page number, metadata, protect/unlock | Shared PDF modules; unlock only with authorized known password |
| P1 | Image extras | passport photo crop/size, rotate, flip, DPI, metadata view/remove, color picker, Base64 | Shared canvas/codec modules; no biometric appearance alterations |
| P1 | OCR and background removal | image to text, Bangla OCR, remove background | Lazy local model if feasible; explicit accuracy/support limitations |
| P1 | Bangla productivity | বাংলা কিবোর্ড, typing test, word/character count, number to words, Bangla date | Reusable text, date and localization modules |
| P1 | General math | percentage, discount, ratio, fraction, average/median/range, scientific, time, simple/compound interest | Shared validated math primitives; preserve existing average route |
| P1 | Unit conversion | length, area, weight, volume, temperature, speed, time | One dimension-aware unit engine |
| P1 | Government salary | national pay scale, সরকারি বেতন, increment, gross/basic, house rent, festival allowance | Shared policy engine; only official effective rules |
| P1 | Finance | pension, gratuity, provident fund, tax, VAT, EMI, remittance | Versioned rules; user-entered assumptions and dated sources |
| P1 | Business productivity | profit/loss, markup, margin, break-even, invoice, quotation, stock calculator | Shared financial math and document templates |
| P1 | Currency | USD to BDT, SAR to BDT, currency converter | Timestamped lawful data source; manual rate fallback |
| P1 | Text and QR | word count, case convert, sort, deduplicate, clean, QR/barcode generator | Shared text and code libraries; accurate output validation |
| P2 | Developer tools | JSON formatter/validator, URL/Base64 encode/decode, HTML/CSS/JS formatter, UUID, hash, color, regex, Unix timestamp | Shared utility packages, safe execution; no eval for user input |
| P2 | Extended education | marks to grade, credits, weighted marks, attendance, exam marks, percentage to GPA | Academic engine with named institution/policy; no universal conversion |
| P2 | CV and language intelligence | Bangladesh CV maker, Bangla spell checker, English-Bangla translation in both directions | Real templates/models; no fabricated translation or generic output presented as reliable |

Also retain all useful existing categories and tools that are not listed. Do not delete features to match this table. A tool with a distinct purpose may have its own page while sharing internals. For age-sensitive or identity-related features, do not facilitate bypassing age restrictions or identity checks; use legitimate application rules only.

## 5. Architecture and reuse contract

Use the existing stack and patterns. Create or extend a single tool registry rather than introducing a competing registry. Suggested conceptual record (adapt to actual code, not a mandatory new framework):

```ts
type ToolDefinition = {
  id: string;
  categoryId: string;
  canonicalPath: string;
  aliases: string[];
  engineId: string;
  presetId?: string;
  inputSchemaId: string;
  outputSchemaId: string;
  localeKeys: Record<string, string>;
  searchIntentId: string;
  status: 'published' | 'draft' | 'deferred';
  processing: 'local' | 'network' | 'hybrid';
  policyVersion?: string;
};
```

Use existing types, validators and routing where equivalent. Derive catalogue, category navigation, localized routes, sitemap entries and metadata from one trusted source. Validate unique IDs, paths and aliases during build. Detect duplicate intent and engine implementations. Registry metadata must never advertise unsupported capabilities.

Separate domain logic, validation, configuration/presets, view, copy, localization and metadata. Create shared engines only where reuse is real: image, PDF, OCR, Bengali encoding/text, calendar/age, academic grading, unit/land, financial/policy, documents, developer utilities. Prefer pure deterministic functions for math. Avoid generic mega-components and needless abstractions; use task-specific UI composition. Use lazy imports/workers for heavy work; never globally preload OCR/PDF/model bundles.

**Merge examples:** image resize 100 KB and 50 KB are size presets, not independent algorithms; Teletalk photo/signature use the same engine but different official constraints; bidirectional encoding shares tables and fixtures; SSC/HSC/NU grading share a configurable evaluator; age and eligibility share calendar calculations but different policy input; land units share conversion definitions.

Keep existing useful indexed URLs. For true duplicates, choose canonical based on existing value and intent; use permanent redirects only after confirming equivalence. Keep a genuinely useful distinct preset landing page only if users can complete that specific task there with meaningful defaults and context. Avoid chains, redirect loops, mass keyword pages and cannibalization. Do not create all possible KB values, dimension combinations or language spellings as pages.

## 6. Algorithms and accuracy gates

### Image and application presets
- Decode safely, respect EXIF orientation, maintain aspect ratio by default for ordinary resizing, and explicitly distinguish crop, fit and pad. Never silently distort.
- Separate pixels, DPI metadata and physical print dimensions. Explain when changing DPI metadata does not add detail. Handle transparent pixels and format-specific limitations. Preserve or strip metadata according to a clear option and privacy defaults.
- Target byte size: measure actual encoded Blob bytes, search quality within bounded iterations, reduce dimensions only with explicit permission; report the best valid result or infeasibility, never lie about achieved size. Distinguish exact size from maximum size and decimal KB from KiB.
- Job presets: verify the issuing authority and application notice; store source URL, date, dimensions, file type, maximum/minimum bytes, validity period and version. Common dimensions are candidates, not universal rules. Validate the exported file against the selected preset. No fabricated application eligibility claims.

### PDF and documents
- Use reliable licensed libraries with format capability checks. Test page counts, order, rotations, embedded fonts, transparency, encryption handling, corrupted files and actual output opening. Do not label rasterized pages as editable Word documents.
- Office conversion and OCR need explicit quality/fidelity gates; preserve text, tables and layout when supported. Distinguish searchable text and scanned documents. If browser-only conversion is not reliable, defer, or propose a transparent opt-in alternative with cost/privacy review; do not silently upload.
- Protect against ZIP/PDF bombs, malformed files, memory exhaustion and unsupported encryption. Never bypass unknown passwords. For CV/invoice export use actual user data; avoid fake examples in live outputs.

### Bangla and text
- Test Unicode normalization deliberately, conjuncts, vowel ordering, punctuation, numerals, ZWJ/ZWNJ, mixed-script text and legacy font mappings. Round-trip tests for representable text; warn on lossy conversions. Use grapheme-aware counting where needed and disclose counting rules. Date conversion must specify calendar variant and assumptions. Never substitute unverified model output for reliable conversion.

### Calculators and policy tools
- Strictly parse numeric input; mark invalid tokens rather than silently excluding them unless clear opt-in behavior exists. No `NaN`/infinite results; preserve zero/negative cases as appropriate. Do not prefill personal values as if supplied by user. Use exact decimal or rational arithmetic where appropriate; define rounding and formatting at boundaries.
- Age: calculate completed years/months/days via calendar dates, not a fixed 365-day division. Test leap days, month ends, future dates and cutoff dates. Use Bangladesh local date for default when appropriate, with user override.
- Academic: source actual grade tables, credits, optional-subject treatment, fail rules and institution-specific policies. Show selected policy and computed result; do not assume universal CGPA conversion.
- Land: store canonical square-meter/square-foot factors and regional conventions as named versions; distinguish area from length. Show selected regional unit assumptions and never claim survey-grade legal precision.
- Salary/tax/pension/VAT: verify official published rules and effective dates before implementing. Differentiate proposed and effective national pay scales. Store version, jurisdiction, source URL, retrieval date, conditions, slabs, rounding and test vectors. If future rules are unknown, defer or label clearly as hypothetical user-entered scenarios, not official amounts.
- Finance: show assumptions, compounding, fees, rate basis and rounding. Handle zero interest and edge cases. Currency data must show source, timestamp and stale/offline state; no fake live rate. Never make financial outcome guarantees.

## 7. Anti-AI-Slop product design — mandatory review checklist

A tool page is a workspace, not a marketing landing page. Make it feel deliberately designed, not artificially generated. Do not pretend AI-generated code was authored by humans.

- One visible H1, one task workspace, one primary operation at a time. No repeated page title, duplicated action, secondary hero, dashboard inside a simple utility, repeated summaries or separate modules for the same purpose.
- If instant calculation is appropriate, update results automatically; omit Calculate. If upload/drop targets represent one action, make them one accessible control. Combine equivalent Reset/Clear/Start over actions. Show a single download per identical output; multiple real formats may use one format selector or clearly distinct outputs.
- No generic gradient hero, glassmorphism, decorative cards, floating shapes, glowing icons, random emoji, AI badges, fake metrics/reviews, oversized headings, excessive pill controls, repetitive card grids, or boilerplate CTA sections. Use cards only for actual grouping. Preserve brand colors unless accessibility requires adjustment.
- Prefer compact readable typography, consistent baseline/spacing, restrained borders, clear interaction states, contextual feedback, stable result panels, and generous but purposeful touch areas. Never make every tool share an unsuitable layout.
- Remove duplicated “How to use”, “Features”, “Benefits”, “Verified capabilities”, “Supported formats”, “Why choose us”, and FAQs when they repeat the same information. On the existing average calculator specifically inspect repeated explanatory content and whether sample results might confuse users. Keep genuinely useful limitations/formulas/sources.
- Use task-oriented labels, short error messages and concrete terminology. Bangla must be natural for Bangladesh, not literal machine translation. Avoid hype, sales language and unnecessary adjectives. No mandatory SEO word count. Prefer a concise description, brief instruction only where needed, and sourced detail for complex tools.
- On mobile: workspace first, no promotional banner before the task, avoid horizontal overflow and sticky elements obscuring inputs. Allow necessary scroll rather than compressing controls into unusable space. Test 320, 360, 390, 768 and desktop widths, 200% zoom, both locales and long translations. Use native input modes, sensible touch targets, visible focus, accessible labels, reduced motion and screen-reader status updates. Target WCAG 2.2 AA; verify manually as well as with automation.

### Interaction models

| Task family | Minimal flow |
|---|---|
| Simple calculation | Input → immediate validated result → optional copy |
| File conversion | Choose/drop file → necessary options → convert if required → result/download |
| Image resize | Choose image → dimension/size mode or preset → preview → download |
| PDF pages | Choose document(s) → page selection/order → apply operation → download |
| Text conversion | Input → conversion direction → output → copy |
| Complex financial/academic | Essential inputs → result → optional calculation breakdown/source |

Use progressive disclosure for advanced settings, never hide required information. Preserve user input on recoverable failure. Disable primary action only for clear reasons. Show real progress for lengthy processing, cancellation if possible, and recoverable errors. No fake spinners or success messages before work finishes. Avoid surprise uploads or navigation. Design blank, invalid, busy, success and failure states, not just the happy path.

## 8. Information architecture, navigation and accessibility

Retain existing usable navigation and categories. Provide a single search interface with tool names, synonyms, Bangla and Banglish aliases; prioritize matching tools, not keyword pages. Use category pages as curated directories, not empty content templates. Show relevant related tools sparingly, deduplicate cross-category entries and ensure every published tool is reachable by crawlable anchor links. Avoid redundant menus, tab layers and nested category grids. Add no separate login/account workflow solely for utility use.

Use semantic headings, form labels, fieldsets, keyboard-accessible file controls, appropriate aria-live announcements, native buttons/links, accessible error associations and sufficient contrast. Ensure focus returns appropriately after dialogs. Avoid custom controls where native ones work. Do not claim accessibility compliance from an automated score alone.

## 9. Search ranking and AI discovery

Goal: maximize legitimate organic discovery for relevant Bangla, English and Banglish searches in Bangladesh and internationally. Ranking, indexing and AI citations cannot be guaranteed. Prioritize completed user tasks and verifiable usefulness over keyword density or page count.

1. Research each intent cluster using available Bangladesh-filtered Keyword Planner, Trends, Search Console and actual result pages. Record source, date, geography, query, evidence and confidence. Do not confuse Trends' relative scores with search counts. Select one primary canonical destination per intent; map synonyms and distinct intents appropriately.
2. Render meaningful task identity, description, instructions where necessary, supported formats, methodology, limits and source references in initial crawlable HTML. A browser-only processing engine is compatible with a statically rendered page shell. Verify raw response and hydrated rendering. Do not assume all crawlers run complex JavaScript. Avoid hidden crawler-only text or differing content for bots.
3. Provide unique, accurate titles and descriptions; one H1; semantic URLs; correct status codes; canonical URLs; sitemap with only eligible canonical URLs; correct robots directives; crawlable internal links; Open Graph where appropriate. If bilingual, use actual translated routes, correct lang and reciprocal hreflang including self reference, not canonicals pointing all translations to English. Preserve existing localization architecture rather than forcing duplication.
4. Validate homepage, category and tool routes over HTTP. Investigate the limited public extraction observed in Section 2. Confirm sitemap/robots accessibility, CDN/WAF behavior, trailing-slash consistency, canonical host and redirect chains. Ensure invalid routes return 404, not soft-404 shells. Check production HTML for accidental noindex and missing essential metadata.
5. Use applicable WebApplication/SoftwareApplication, BreadcrumbList, WebPage or Organization structured data only when it describes visible content. No fake ratings, review markup, authors, or guarantees. Validate generated JSON-LD. Do not force FAQ markup or special AI markup onto every page.
6. Create genuinely useful content with direct descriptions and real test examples, clear formulas, official source links and material limitations where appropriate. Put it after the workspace. Avoid spun FAQ libraries, near-duplicate preset pages, mass-generated blogs, link schemes and synthetic reviews. Do not invent human expert review or pretend tests were performed.
7. For AI Search (Google AI features, Bing/Copilot, ChatGPT Search, Perplexity and others), prioritize crawlability, indexability, useful text, transparent methodologies, original examples and stable references. Review official crawler guidance and the owner's crawler policy before changing directives. Do not treat `llms.txt`, artificial chunking, AI badges or special schema as ranking requirements. Do not block all search crawlers accidentally when restricting training crawlers; distinguish policies where supported.
8. Create a measurement plan: Search Console impressions, clicks, CTR, query-to-page mapping, index coverage, real-user Web Vitals, privacy-safe tool completion and error rates. Use authorized accounts only. Report observed baselines and post-release changes; never invent metrics or claim ranking before measurement. No sensitive inputs, filenames, document text or photos in telemetry.

### Authoritative SEO references

- Google AI features: https://developers.google.com/search/docs/appearance/ai-features
- Google generative AI search guide: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
- People-first content: https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- Spam policies: https://developers.google.com/search/docs/essentials/spam-policies
- Google guidance on generative AI content: https://developers.google.com/search/docs/fundamentals/using-gen-ai-content/
- Keyword research: https://ads.google.com/home/tools/keyword-planner/ and https://trends.google.com/trends/explore?geo=BD

Re-check official documentation as needed during implementation. These are design constraints, not proof of ranking.

## 10. Performance, privacy, hosting and monetization

Maintain the current deployment and static-first approach when feasible. No mandatory paid services. Prefer browser-native File/Blob, Canvas, Web Workers, WebAssembly and maintained licensed libraries as appropriate. Do not add unnecessary dependencies or load all tools on the homepage. Evaluate license compatibility including fonts, codecs, models and transitive dependencies. Document model assets, size, origin, cache behavior, compatibility and any required network requests.

Performance targets at the 75th percentile for real users: LCP <= 2.5 s, INP <= 200 ms, CLS <= 0.1. Distinguish lab results from field data and target from measured results. Measure baseline and changes under low-end Android/slow-network conditions. Set evidence-based route bundle budgets; prevent regressions. Lazy load heavy engines and models, limit concurrent work, clean object URLs, release workers/memory, provide cancellation, and avoid blocking the UI. Never claim offline operation unless tested after required resources are cached; disclose model downloads.

No upload of user files or sensitive inputs unless the feature explicitly requires it, the data flow is documented, and the user provides informed consent. Local-processing claims must match actual network behavior. Test with browser network interception. Prevent filename/input leaks through logs, URLs, referrers, analytics and third-party ads. Do not store user content without a justified purpose and clear retention. Use safe parsing, input limits, dependency audit, CSP appropriate to existing integrations, sanitized SVG/HTML and safe export filenames. Avoid dynamic eval and unsafe HTML; isolate untrusted workloads and regex evaluation with timeouts. Keep secrets out of client code and version control.

Preserve lawful existing advertising/analytics integration if applicable; do not enable new billing or accounts. Ad placements must be visually distinct from input, result and download controls, reserve layout space, avoid intrusive interstitials and accidental clicks, and comply with relevant privacy, consent and age-related policies. No mandatory ads before result. No claims of guaranteed AdSense approval or revenue. If implementation requires nonzero ongoing cost, document alternatives, limitations, and defer until approved rather than secretly activating a paid service.

## 11. Delivery phases and checkpoints

| Phase | Implement | Exit gate |
|---|---|---|
| 0 | Baseline audit, inventory, keyword hypotheses, screenshots, current routes | Evidence-backed decisions, existing test baseline |
| 1 | Extend shared registry, design tokens, localization, validation and SEO foundation | Existing tools still work; no unintended URL changes |
| 2 | Fix and consolidate existing tools and redundant UX | Regression tests, redirects only where justified |
| 3 | Missing P0 image/PDF/Bangla/age/job capabilities | Real export validation and mobile E2E tests |
| 4 | Missing education/land/salary/finance capabilities | Official rules and golden calculation fixtures |
| 5 | Additional feasible utilities, local models and business/developer tools | Capability, cost, licensing, privacy and performance gates |
| 6 | Search intent content, crawlability, metadata, sitemap, structured data, redirects | Route and indexability audit, no duplicate intent pages |
| 7 | Accessibility, security, performance, cross-browser QA, deployment dry run | All release gates pass or blockers documented |

Execute phases as real code changes, not merely proposals. After each batch update the inventory, run affected and regression tests, inspect diffs and remove unused code. Avoid unrelated changes. If execution context or budget is insufficient, finish a coherent tested batch, record remaining work and blockers in the repository; never mark incomplete work done. Do not publish deferred or failing tools into the navigation/sitemap.

## 12. Testing matrix and release gates

- Unit tests: formula golden vectors, boundary cases, zero, invalid input, rounding, policy versions, dates, regional units, Bengali encoding and text counts. Use official examples or independently calculated fixtures where applicable.
- File tests: representative JPG/PNG/WebP/AVIF/HEIC where supported, transparent/rotated images, corrupt files, high resolution, PDFs with mixed orientations/fonts/text/scans, encrypted fixtures with known passwords, office conversion fixtures. Check actual dimensions, bytes, MIME and magic headers, page count/order, output opening and fidelity. Use synthetic non-sensitive fixtures.
- Integration/E2E: real user flows from tool search/navigation to processing and download/copy. Test mobile and desktop, keyboard, focus, screen reader announcements, failure recovery, cancellation, missing dependencies, offline behavior as applicable and browser differences. Use Chromium, Firefox and WebKit where infrastructure permits; disclose untested browsers.
- UX: manually inspect screenshots for duplicate buttons/headings, unnecessary containers, broken translations, overflow, hidden errors, awkward whitespace, intrusive ads and stable loading. Count primary actions by task state. Verify actual task completion, not only screenshot aesthetics.
- SEO: crawl built output and production if available; verify unique canonical destinations, aliases, statuses, sitemap, robots, metadata, visible structured data, localization, initial HTML and no broken internal links. Keep before/after route mapping.
- Privacy/security: intercept requests during local tasks; test malformed data, limits, dependency risks, no sensitive telemetry, no exposed secrets. Do not publish unsupported or unsafe behavior.
- Run actual repository build, typecheck, lint, unit, integration and E2E commands. Record commands, output summaries, failures and environment. If infrastructure is missing, add minimal appropriate tests or document exact limitations. Never fabricate success.

**Definition of done:** each published tool has a genuine working operation, validated input/output, task-focused UI, accessibility and responsive checks, accurate copy/metadata, a justified canonical route, no redundant implementation, documented privacy/cost model, test evidence, and verified sources where policies apply. Existing valid features and URLs remain intact. Production build passes. Critical security, correctness, and navigation defects block release. Deployment readiness is not deployment success.

## 13. Final deliverables in the repository

Use existing docs locations or adapt the following filenames to repository conventions:

- `docs/vibedesk/tool-inventory.md` — baseline and final KEEP/IMPROVE/MERGE/CREATE/REDIRECT/DEFER decisions with evidence.
- `docs/vibedesk/keyword-intent-map.md` — actual research evidence or unknown status, canonical mapping, priority, locale and rationale.
- `docs/vibedesk/policy-sources.md` — sources, effective dates, rules, fixtures and limitations for official calculations/presets.
- `docs/vibedesk/route-migration.md` — before/after routes, aliases, canonical and redirect decisions.
- `docs/vibedesk/qa-release-report.md` — test commands, measured outcomes, screenshots, known limitations and release blockers.

Provide a concise final completion report: retained/improved/merged/new/deferred tools (counts backed by inventory), shared engines, UI changes, routes, SEO fixes, performance baseline vs actual measurements, accessibility and privacy evidence, tests passed/failed/not run, remaining issues, changed files and deployment/rollback instructions. Distinguish facts from assumptions. Do not claim indexing, AI citations, rankings, deployment, human review or compliance that has not actually been verified.

## Final execution instruction

Start by inspecting the real VibeDesk repository and the existing live site. Reuse before rebuilding. Fix before expanding. Implement the highest-value missing coverage in tested batches. Preserve the current product's strengths, reduce unnecessary UI and copy, make every operation real, and keep the search strategy grounded in genuine user intent and verified facts. The finished product must be comfortable on an affordable mobile device, fast to use, trustworthy in its outputs, and discoverable without spam or artificial ranking tricks.
