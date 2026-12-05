# Google AI Studio Build prompt — implement the VibeDesk calculator catalogue

## Site language and typography

English is the default across the entire site, including Bangladesh-specific tools. Provide a visible, keyboard-accessible English / বাংলা switch on every page. On a fresh visit to a neutral URL show English regardless of browser language or location. Honour explicit locale URLs; otherwise reuse the user's saved choice across navigation, reloads and subsequent visits. Switching languages keeps the same tool, mode, entered values and result. Changing language is independent of the Bangladesh jurisdiction, units and currency.

Localise the full interface: navigation, search, tool names, inputs, validation, results, dialogs, empty states, accessible names and metadata. Set the document language to en or bn. Write English and Bangla strings in paired locale resources. Bengali keyword data and Bangla UI examples in this brief describe search aliases or the optional Bangla translation. For example the English homepage reads “Tools for files, forms and calculations” and the tool action reads “Merge PDFs”. Search accepts queries in either script in both modes. Keep official form wording where faithful reproduction is required.

Use Source Sans 3 for English and Noto Sans Bengali for Bengali script, including Bengali runs within an English page. Remove Hind Siliguri from styles, imports, preloads, fallbacks and generated interface assets. For generated Bengali PDFs verify embedded glyphs, conjuncts and ৳. Test fresh English, explicit Bangla, persistence, switching back to English, and computed fonts in both languages.

Work in the existing VibeDesk project (AhammadAnsar/VibeDesk, production domain vibedesk.si). Act as the product engineer responsible for shipping usable calculator workflows, the designer responsible for the interaction, and the Bengali editor responsible for every visible word. Implement the actual code and verify it in preview. The project owner expects a complete implementation across batches. A roadmap, design mock or rewritten home page alone is incomplete. Use the tables and embedded design guide below as the product brief. All necessary keyword data is embedded.

## 1. Start from the real application

Inspect AGENTS.md, current branch, package scripts, src/App.tsx, src/data/toolRegistry.ts, tool workspace runners, search, navigation, localisation, analytics, SEO metadata, sitemap generation and existing tests. Follow their present locations if files moved. Match current code to preview, and production when reachable. Record working route, available modes and evidence. Distinguish registered, actually working, and production-verified. Preserve working canonical URLs, data and unrelated modules. Do not push or deploy as part of this prompt.

Previously observed routes include /calculators/age-calculator/, date-calculator, gpa-calculator, land-calculator, salary-calculator, mpo-salary-calculator, brta-driving-licence-fee, electricity-bill-calculator, mutation-fee-calculator, basic-calculator, percentage, loan-calculator, discount-tax-calculator and average-calculator. Unit conversion lives under /converters/unit-converter/. Keep other registered tools, including passport services, discoverable. These are starting observations. The checkout decides which pieces to keep, extend or implement.

## 2. Build a browsable topic structure

Use “Calculators” (বাংলা: “ক্যালকুলেটর”) as the directory. Where several jobs share a main search topic, use the natural main keyword as its category heading and show its relevant tools beneath it. Give a one-tool topic a direct entry. If a strong existing calculator already owns the main keyword, let that page provide the category entry and related tasks, or use a directory anchor. Keep its primary form immediately accessible. Create a dedicated topic URL only when it helps users choose among genuinely different tasks. Index useful substantive destinations. Avoid a duplicate H1, an empty index or a landing page that merely adds one click.

| Main topic in Bangla | Related actions inside it |
|---|---|
| বয়স ক্যালকুলেটর | আজকের বা নির্দিষ্ট দিনের বয়স, চাকরির কাট-অফ, বয়স থেকে জন্মতারিখ, দুজনের বয়সের পার্থক্য |
| জমির হিসাব ক্যালকুলেটর | মাপ ও একক, খতিয়ানের জানা হিস্যা, দলিল রেজিস্ট্রি খরচ, ভূমি উন্নয়ন কর; existing নামজারি fee as related action |
| উত্তরাধিকার ক্যালকুলেটর | প্রযোজ্য উত্তরাধিকার পদ্ধতি, ওয়ারিশ/ফারায়েজ, অর্থ ও জমিতে প্রাপ্য অংশ |
| প্রেগন্যান্সি ক্যালকুলেটর | গর্ভকাল, সপ্তাহ/মাস, সম্ভাব্য প্রসবের তারিখ; related but separate period and ovulation workflow |
| যাকাত ক্যালকুলেটর | নগদ, সোনা–রুপা ও অন্যান্য প্রযোজ্য সম্পদ নিয়ে একটি হিসাব |
| বেতন ক্যালকুলেটর | সরকারি বেতন, MPO, পে ফিক্সেশন, বকেয়া; related পেনশন, GPF, অর্জিত ছুটি, অবসর ও PRL |
| বিআরটিএ ফি ক্যালকুলেটর | লাইসেন্স, যানবাহন রেজিস্ট্রেশন ও ট্যাক্স টোকেন নবায়ন; keep company registration accessible separately |
| জিপিএ ক্যালকুলেটর | SSC/HSC, semester GPA, cumulative CGPA, NU অনার্স/ডিগ্রি/মাস্টার্স ও বর্ষভিত্তিক ফল |
| লোন ক্যালকুলেটর | কিস্তি, repayment breakdown, bank/product selection |
| সঞ্চয় ও মুনাফার হিসাব | সঞ্চয়পত্র, DPS, চক্রবৃদ্ধি মুনাফা; include distinct tasks for আয়কর, ক্যাশ আউট, বাজেট ও ব্যবসায়িক লাভ in the finance directory |
| স্বর্ণের হিসাব ক্যালকুলেটর | ভরি–আনা–গ্রাম, সোনা–রুপার মূল্য, গহনার বিল |
| নির্মাণের হিসাব | কাঠ, ইট, বালু–মাটি, টাইলস, রড, মোট নির্মাণ ব্যয় |
| স্বাস্থ্য ক্যালকুলেটর | BMI, ক্যালরি, বয়সভিত্তিক ওজন, eGFR; put appropriate subgroups on the page |
| সাধারণ হিসাব ও একক | সাধারণ/সায়েন্টিফিক/বাইনারি, শতকরা, তারিখ ও সময়, ওজন ও তাপমাত্রা |
| অন্যান্য নির্দিষ্ট কাজ | Give solar, cattle weight, postal charge, bearing lookup and cricket NRR meaningful searchable names; group only genuinely related jobs |

Search must accept বাংলা/Latin digits, spelling variants, Banglish, English and common typos. Preserve original query text in the coverage ledger. Treat উৎস/brand searches as navigational when appropriate. Avoid false affiliation. Keep years as rule versions or reference dates, except when an archived page has unique verified content. Link directly to the selected mode and support reload, shared URLs and Back. Only the active tool needs to load.

## 3. Inspect current search results before designing each batch

Search Bangla and English for representative queries from every topic being built. Include Bangladesh-specific variants and both desktop/mobile flows where available. Inspect 2–3 credible commonly surfaced tools where available and the relevant primary authority for policy-based tools. Record query, access date, URL, actual inputs/outputs, one observed difficulty and the concrete design or functional response. Do not claim market share from search position. Read the tool itself before claiming a feature gap. Do not copy interface, wording or images. If live browsing is unavailable, mark which comparisons are pending, continue independent work and leave dependent factual claims unpublished. Record evidence outside the user interface.

## 4. Implement in vertical slices

Complete each batch through registry, computation, screen, local search, deep links, errors, tests and screenshot review. Implement the simple slices immediately; research the higher-risk rule sets early so they can proceed in parallel with independent work.

1. **Existing high-use tools.** Age reverse lookup and difference, cutoff dates; land fractions and local units; GPA programme/year presets; salary arrears; time intervals, scientific functions, binary addition and reusable percentage explanations. Compare bank-product presets against the existing EMI workflow. Extend only missing modes. Retain the scoped average, VAT, electricity and converter functions.
2. **Everyday new tasks.** Round and sawn timber; gold and silver weight, jewellery bill with editable dated prices; bricks, tiles, soil/sand, rod weight, house cost roll-up; cash-out, budget, daily profit and compound return. Reuse conversion primitives, not whole forms that impose irrelevant inputs.
3. **Bangladesh public-service and financial tools.** Deed registration, land development tax, BRTA vehicle registration and tax token, pension/gratuity, earned leave, PRL and retirement date, GPF, savings certificates, DPS, personal income tax, postal rates and insurance product premiums. For iBAS distance use an authorised distance table when available. An auditable link to an official lookup is appropriate if inputs cannot yield an authoritative result.
4. **Inheritance, zakat and health.** Implement verified scopes for inheritance, zakat, pregnancy, ovulation/cycle, adult BMI, calorie estimates, age-specific weight and eGFR. Keep separate rule sets for Bangladesh Muslim/Hindu inheritance. Never route unknown law to a default. For children's growth use an appropriate reference and population, never adult thresholds. For cycle estimates avoid a promise of safe contraceptive days. Show applicable population and method beside medical estimates.
5. **Specialist utilities and content.** Rooftop solar sizing, cattle weight estimate, bearing finder, cricket net run rate, birth-date zodiac where method is explicit. Buying guides, permitted exam models, hand calculation, pronunciation/meaning where applicable, real illustrations and install instructions belong in relevant guide entries. Handle branded app, lock/vault, joke, political, dowry and uncertain queries according to the ledger. For game values and entertainment-only queries verify intent and data provenance before considering any public entry. Do not publish placeholder pages to reach a count.
6. **Close the catalogue.** For all 362 ledger entries record final topic, intent, retained canonical route or documented non-tool disposition, mode/anchor, actual status and evidence. Distinguish a missing route from a pending rule source. Reconcile duplicate spellings to the same result. Check counts automatically. The baseline allocation is 108 existing, 51 extensions, 140 new-tool queries and 63 other-intent queries. These count phrases, not calculators. If the current checkout changes a disposition, preserve baseline and explain the change.

## 5. Calculation contracts and source quality

- Put calculation logic in typed pure functions with explicit units, validation and rounding. Keep labels and derived display strings separate. Reuse the registry and modular runners. Add verification for each method: ordinary known-answer case, a boundary case and invalid input. Use independently worked examples or published examples for the expected result.
- Distinguish blank, zero and unsupported. Parse both digit sets, grouping separators and decimal inputs deliberately. Treat date-only input as a calendar date; test leap day, month end, reference before birth, and dates near midnight. With a reference date and only completed years, return the possible birth-date interval. Document inclusivity and leap-day convention. For series of money calculations retain precision internally and round according to the applicable method at the correct stage.
- For rates and policies keep publisher, source URL, effective-from/to date, retrieval date, jurisdiction/scheme, assumptions and a worked fixture together. Candidate primary sources include BRTA/BSP, Registration Directorate and relevant statutory schedules, Ministry of Land, Finance Division, pension authority, NBR, National Savings Directorate, individual providers, National University, examination boards, Bangladesh Post and relevant clinical references. Verify the document actually covers the case and date. A registry description or marketing headline is not an official rate. Do not invent a pay gazette, bank tariff or nisab. Show unsupported cases and preserve historical rules where evidenced. Let users enter a market price or rate with a clear label when manual input is valid.
- Land: distinguish surveyed area from a four-side approximation. Use the local unit convention explicitly. Known fractional shares of a plot are a different input from heirs' relationships. Deed fees, mutation and annual land tax need different rules.
- Inheritance: validate eligible relationships, exclusions, blocking, adjustments and estate deductions only within supported law. Track exact fractions and reconcile each person's allocation to the distributable estate, including documented residual handling. Verify representative cases with qualified sources before enabling public results.
- Finance: show effective date and breakdown. Distinguish flat from reducing-balance loans; isolate product-specific terms. Salary arrears compare actual paid and eligible pay by month. Separate take-home amount from gross return. Cash-out must distinguish entered withdrawal from total balance. Jewellery separates weight, purity, quoted rate and fees; avoid applying purity twice.
- Construction and specialist tools: show the required measurement and unit at each field. Round purchasable pieces only after applying chosen waste. Specify the log-volume method. Solar requires explicit yield and usable area assumptions. Cricket must interpret 17.3 overs as 17 overs and 3 balls and account for applicable all-out/competition rules. Distinguish measured from estimated results.
- Keep calculations local where possible. No external AI call, paid API, account or database is required for basic calculation. Keep family relationships, pregnancy dates, salary and health inputs out of analytics and share URLs. Sharing a route or mode should not leak entered values. Offline support and install buttons must reflect tested capabilities.

## 6. Interaction, search and release evidence

Use the embedded design guide to create or update root DESIGN.md before the first visual change. If a design guide already exists, reconcile it into one authoritative guide. Apply all fourteen rules to the final interface. Choose clean workflows before decoration. Default all calculator workflows to English and provide complete Bangla translations. Give every published tool a unique, locale-appropriate title, description and direct link. Keep stable routes in the sitemap and verify canonical metadata and content on direct load. Use existing infrastructure. Avoid mass year/brand pages, keyword stuffing and invented FAQ or review markup.

Run the existing build/lint/typecheck plus targeted calculation and route tests. Open each new or materially changed tool in the actual preview. Capture at least a mobile and desktop screenshot for every changed tool, plus representative empty/input/error/result states per layout. Inspect the images yourself. Log route, viewport, state, visible problem, fix and recapture path. Check clipping of Bangla glyphs, field units, keyboard visibility, duplicate page chrome, misplaced CTA, wrapped numbers, table overflow, focus, contrast, loading shifts and dead links. A build passing is insufficient evidence of a visual pass. If browser automation is unavailable, use actual preview captures through another available browser; if still blocked report “visual QA pending” and never fabricate proof.

Maintain a concise implementation ledger and screenshot index following project conventions. Keep test artifacts out of public bundles. At each batch boundary record completed routes, missing dependencies, last successful commands and next unfinished slice so a new AI Studio session can resume from the real checkout. Continue through all independent work. Do not expose drafts in navigation or production sitemap. Final report in Bengali: existing tools retained, extensions, new working tools, guides/deferred intents, keyword coverage total, formula sources, test outcomes, actual screenshot locations and any specific remaining blocker.

## 7. Embedded project design guide (write into DESIGN.md)

# VibeDesk design guide

Use this as the initial project-wide DESIGN.md. Inspect the actual interface and resolve token/component names against the existing system. Record the final choices here. Apply these rules to the calculator work and future changes across the product. Preserve unrelated working screens.

## Visual language

1. Use paper white for the canvas, dark ink for type and a single restrained action colour. Starting tokens: canvas #FFFFFF, secondary surface #F5F7F6, ink #182B29, secondary text #435652, action #075F53, focus #12649A and error #9D3028. Use a visible control outline on white. Verify foreground/background combinations in the rendered states. Exclude purple, violet, lavender and purple gradients, including focus rings and active tabs.
2. Use Source Sans 3 for English and Noto Sans Bengali for Bangla. Record the actual face, weights, license and fallbacks. Prefer self-hosted WOFF2 where licensing permits. Check conjuncts, ৳, বাংলা digits and ০/0 at real input sizes. Start body/input at 16–18 px, Bangla line height near 1.6. Use tabular figures where supported. Never letter-space Bangla.
3. Show the tool name, the first necessary input and an obvious next action early. Omit decorative hero banners, fake browser frames, badges, redundant introductions, status pills and generic benefit sections. A shell already providing a breadcrumb or title must not render it twice.
4. Choose structure by task. Use searchable section lists for a directory, compact fields with an inline answer for conversion, aligned rows for money, and a progressive questionnaire for dependent questions. Avoid repeated three-card rows. At desktop widths a summary can sit beside a ledger; on mobile it follows the action. Long forms can scroll naturally.
5. Use the existing professional outline icon set for recognised actions. Pair ambiguous icons with visible words. Give icon-only controls accessible names. Decorative icons are hidden from assistive technology. No emoji in interface copy.
6. A calculator generally needs no photograph. Where a real object helps someone use a tool, use a licensed original photograph, for example a ruler against a bearing. Record rights and give relevant alt text. Avoid stock lifestyle photos, AI people, invented seals and official-looking decorations. An accurate labelled measurement diagram is appropriate when it explains more clearly.
7. Write headings around a result people recognise. Examples: “জমি রেজিস্ট্রিতে কত খরচ হবে?”, “কত ঘনফুট কাঠ লাগবে?”, “চাকরির আবেদনের শেষ দিনে আপনার বয়স”. Keep established names such as “বয়স ক্যালকুলেটর” where they are the clearest title. No generic promises or repeated subtitles. Prefer “দলিলের মূল্য”, “রেজিস্ট্রির তারিখ”, “খরচ দেখুন” and “দলিলের মূল্য লিখুন” to vague labels. Format amounts and dates consistently with the active locale.
8. Keep forms visible immediately. Avoid scroll-triggered reveals, parallax, animated counters and staged result animations. Use brief feedback only for an actual state change. Respect reduced motion.
9. Exclude fabricated testimonials, ratings, user counts, awards, official endorsements and unmeasured performance claims.
10. Remove builder credits accidentally left in the UI, template placeholders, dummy results, sample people, lorem ipsum, placeholder buttons and unused blocks. Retain required attribution and real project branding.
11. For each new topic inspect current Bangladesh search results, the relevant primary source and representative tools. Record a specific gap and a design response. Independent design and original English and Bangla copy.
12. Maintain this file as the single project design reference. Add actual shared components, final tokens, page patterns, content decisions and reasons for exceptions as implementation proceeds.
13. Capture actual browser screenshots, inspect them at normal size, log specific issues, fix and recapture the same state. Save a before/after pair for every visual defect. Never fabricate captures or pass status.
14. Make clicks predictable. One primary action per state; pressing Enter should submit where appropriate. Auto-update trivial conversions without a redundant Calculate button. Preserve user input after a validation error and when viewing the result breakdown. Give immediate feedback for copy. Back, keyboard focus, touch and browser navigation must work.

## Three reference screens

- **বয়স ক্যালকুলেটর** — Top line “বয়স ক্যালকুলেটর”; a short mode selector only when needed; label “জন্মতারিখ”; optional “যে তারিখে বয়স জানতে চান”; action “বয়স দেখুন”. Main output “২৫ বছর ৩ মাস ৮ দিন” is an illustration for the specification only. The shipped UI computes the result from input. Reverse lookup accepting completed years alone returns a date range.
- **দলিল রেজিস্ট্রি খরচ** — Choose deed type and locality first where they control rates. Then date and value. Show total and a fee ledger with charge, basis and amount. Put the applicable schedule and effective date directly below. An unsupported locality gets a specific message, never a fabricated zero.
- **উত্তরাধিকার ক্যালকুলেটর** — Select the applicable rule set, enter family relationships, review people and distributable estate, then calculate. Keep earlier answers editable. Use a result table with relation, count, individual share, group share and amount. Distinguish an unsupported case from a valid zero share.

## Review checklist

Inspect at 360×800, 390×844, 768×1024 and 1440×900 on representative layouts. Include 320 px reflow, 200% zoom, real Bangla strings, long values, keyboard-only use, visible focus, touch targets, narrow tables and reduced-motion behaviour. Check labels, light/dark contrast if supported, reading order, live result announcements, and the result when an optional field is blank. Include source and date near rule-dependent results. Ads must never split a label from its input, interrupt a primary action or look like a button.

## 8. Keyword coverage ledger — input data, not interface copy

ID | Original query | Baseline disposition | Target family | Existing slug or handling note
---|---|---|---|---
1 | ক্যালকুলেটর | বিদ্যমান | সাধারণ হিসাব | basic-calculator
2 | ক্যালকুলেটর ডাউনলোড | ইনস্টল নির্দেশনা | ক্যালকুলেটর ইনস্টল বা অফলাইন ব্যবহার | প্রকৃত ইনস্টল সুবিধা যাচাই করুন
3 | ক্যালকুলেটর লক | ভিন্ন পণ্য | Calculator Lock বা ব্যক্তিগত ভল্ট | স্বতন্ত্র অ্যাপ খোঁজার উদ্দেশ্য
4 | ক্যালকুলেটর অ্যাপ | ইনস্টল নির্দেশনা | ক্যালকুলেটর ইনস্টল বা অফলাইন ব্যবহার | প্রকৃত ইনস্টল সুবিধা যাচাই করুন
5 | ক্যালকুলেটর হিসাব | বিদ্যমান | সাধারণ হিসাব | basic-calculator
6 | ক্যালকুলেটর এর দাম কত | গাইড | বাংলাদেশে ক্যালকুলেটরের দাম ও মডেল | মডেল ও বাজারদরের তারিখ দিন
7 | ক্যালকুলেটর কে আবিষ্কার করেন | গাইড | ইতিহাস, বাংলা অর্থ, বানান ও প্রকারভেদ | বিষয়ভিত্তিক সংক্ষিপ্ত উত্তর
8 | ক্যালকুলেটরে পার্সেন্টেজ বের করার নিয়ম | বিদ্যমান | শতকরা ও হাতে হিসাবের উদাহরণ | percentage
9 | ক্যালকুলেটর বয়স | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
10 | ক্যালকুলেটর লক অ্যাপ | ভিন্ন পণ্য | Calculator Lock বা ব্যক্তিগত ভল্ট | স্বতন্ত্র অ্যাপ খোঁজার উদ্দেশ্য
11 | ক্যালকুলেটর সফটওয়্যার | ইনস্টল নির্দেশনা | ক্যালকুলেটর ইনস্টল বা অফলাইন ব্যবহার | প্রকৃত ইনস্টল সুবিধা যাচাই করুন
12 | ক্যালকুলেটর অ্যাপ ডাউনলোড | ইনস্টল নির্দেশনা | ক্যালকুলেটর ইনস্টল বা অফলাইন ব্যবহার | প্রকৃত ইনস্টল সুবিধা যাচাই করুন
13 | ক্যালকুলেটর লক ডাউনলোড | ভিন্ন পণ্য | Calculator Lock বা ব্যক্তিগত ভল্ট | স্বতন্ত্র অ্যাপ খোঁজার উদ্দেশ্য
14 | ক্যালকুলেটর পিক | গাইড | ক্যালকুলেটরের লেবেলযুক্ত ছবি ও ডিজাইন | নিজস্ব ছবি
15 | ক্যালকুলেটর বয়স হিসাব | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
16 | ক্যালকুলেটর এর ছবি | গাইড | ক্যালকুলেটরের লেবেলযুক্ত ছবি ও ডিজাইন | নিজস্ব ছবি
17 | ক্যালকুলেটর অফ করার নিয়ম | গাইড | মডেল অনুযায়ী বন্ধ করার নিয়ম | মডেল নির্বাচন
18 | বয়স ক্যালকুলেটর | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
19 | বয়সের ক্যালকুলেটর | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
20 | উত্তরাধিকার ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
21 | বয়স ক্যালকুলেটর ২০২৫ | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
22 | বয়স ক্যালকুলেটর 2026 | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
23 | প্রেগনেন্সি ক্যালকুলেটর | নতুন | গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ | সপ্তাহ, মাস, শেষ মাসিক ও আনুমানিক তারিখ
24 | যাকাত ক্যালকুলেটর | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
25 | ওয়ারিশ ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
26 | জন্ম তারিখ বের করার ক্যালকুলেটর | সম্প্রসারণ | বয়স থেকে জন্মতারিখ | age-calculator; পূর্ণ বয়স বা সম্ভাব্য পরিসর
27 | বয়স বের করার ক্যালকুলেটর | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
28 | জমি রেজিস্ট্রি খরচ ক্যালকুলেটর 2026 | নতুন | জমি ও ফ্ল্যাটের দলিল রেজিস্ট্রি খরচ | এলাকা, দলিল ও কার্যকর তারিখ
29 | বি আর টি এ ফি ক্যালকুলেটর | সম্প্রসারণ | BRTA সেবা ও যানবাহন ফি | brta-driving-licence-fee; মোটরযান ও টোকেন আলাদা মোড
30 | পেনশন হিসাব ক্যালকুলেটর | নতুন | সরকারি পেনশন ও আনুতোষিক | সেবাকাল, শেষ বেতন ও নিয়মের সংস্করণ
31 | জমির পরিমাপ শতাংশ হিসাব ক্যালকুলেটর | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
32 | প্রেগন্যান্সি ক্যালকুলেটর নিন বাংলা | নতুন | গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ | সপ্তাহ, মাস, শেষ মাসিক ও আনুমানিক তারিখ
33 | কাঠের হিসাব ক্যালকুলেটর | নতুন | কাঠের আয়তন | গোল ও চেরাই কাঠের পৃথক পদ্ধতি
34 | জন্ম তারিখ ক্যালকুলেটর | সম্প্রসারণ | বয়স থেকে জন্মতারিখ | age-calculator; পূর্ণ বয়স বা সম্ভাব্য পরিসর
35 | জমির হিসাব ক্যালকুলেটর | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
36 | উত্তরাধিকার সম্পত্তি বন্টন ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
37 | ট্যাক্স টোকেন নবায়ন ফি ক্যালকুলেটর | সম্প্রসারণ | BRTA সেবা ও যানবাহন ফি | brta-driving-licence-fee; মোটরযান ও টোকেন আলাদা মোড
38 | বয়স বের করার ক্যালকুলেটর ২০২৪ | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
39 | যাকাতের ক্যালকুলেটর | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
40 | ডেলিভারি ডেট ক্যালকুলেটর | নতুন | গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ | সপ্তাহ, মাস, শেষ মাসিক ও আনুমানিক তারিখ
41 | বয়স ক্যালকুলেটর ২০২৪ | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
42 | মুসলিম উত্তরাধিকার আইন ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
43 | সাইন্টিফিক ক্যালকুলেটর | সম্প্রসারণ | সায়েন্টিফিক হিসাব | basic-calculator; বৈজ্ঞানিক মোড
44 | bsp ফি ক্যালকুলেটর | সম্প্রসারণ | BRTA সেবা ও যানবাহন ফি | brta-driving-licence-fee; মোটরযান ও টোকেন আলাদা মোড
45 | রাশি নির্ণয় ক্যালকুলেটর | নতুন | জন্মতারিখ থেকে রাশি | পদ্ধতি উল্লেখ
46 | মুসলিম উত্তরাধিকার ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
47 | সম্পত্তি বন্টন ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
48 | দলিল ফি ক্যালকুলেটর | নতুন | জমি ও ফ্ল্যাটের দলিল রেজিস্ট্রি খরচ | এলাকা, দলিল ও কার্যকর তারিখ
49 | সাইন্টিফিক ক্যালকুলেটর প্রাইস ইন বাংলাদেশ | গাইড | বাংলাদেশে ক্যালকুলেটরের দাম ও মডেল | মডেল ও বাজারদরের তারিখ দিন
50 | গর্ভাবস্থা ক্যালকুলেটর | নতুন | গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ | সপ্তাহ, মাস, শেষ মাসিক ও আনুমানিক তারিখ
51 | জমি মাপার ক্যালকুলেটর | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
52 | ডেট ক্যালকুলেটর | বিদ্যমান | দুই তারিখের ব্যবধান | date-calculator
53 | স্বর্ণের হিসাব ক্যালকুলেটর | নতুন | সোনা ও রুপার ওজন, দর ও গহনার বিল | গ্রাম–ভরি–আনা, বিশুদ্ধতা, মজুরি
54 | ট্যাক্স টোকেন নবায়ন ফি ক্যালকুলেটর 2026 | সম্প্রসারণ | BRTA সেবা ও যানবাহন ফি | brta-driving-licence-fee; মোটরযান ও টোকেন আলাদা মোড
55 | আনা গন্ডা কড়া ক্রান্তি তিলের হিসাব ক্যালকুলেটর | সম্প্রসারণ | খতিয়ানের অংশ ও জমির হিস্যা | land-calculator; পূর্বনির্ধারিত অংশ থেকে জমি
56 | মুসলিম সম্পত্তি বন্টন ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
57 | বিআরটিএ ফ্রি ক্যালকুলেটর | সম্প্রসারণ | BRTA সেবা ও যানবাহন ফি | brta-driving-licence-fee; মোটরযান ও টোকেন আলাদা মোড
58 | জমি বন্টন ক্যালকুলেটর | সম্প্রসারণ | খতিয়ানের অংশ ও জমির হিস্যা | land-calculator; পূর্বনির্ধারিত অংশ থেকে জমি
59 | এজ ক্যালকুলেটর | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
60 | চাকরির বয়স বের করার ক্যালকুলেটর | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
61 | উত্তরাধিকার ক্যালকুলেটর ডাউনলোড | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
62 | সহায় প্রেগন্যান্সি ক্যালকুলেটর | নতুন | গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ | সপ্তাহ, মাস, শেষ মাসিক ও আনুমানিক তারিখ
63 | দলিল রেজিস্ট্রেশন ফি ক্যালকুলেটর 2026 | নতুন | জমি ও ফ্ল্যাটের দলিল রেজিস্ট্রি খরচ | এলাকা, দলিল ও কার্যকর তারিখ
64 | প্রেগন্যান্সি ক্যালকুলেটর | নতুন | গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ | সপ্তাহ, মাস, শেষ মাসিক ও আনুমানিক তারিখ
65 | দিন ক্যালকুলেটর | বিদ্যমান | দুই তারিখের ব্যবধান | date-calculator
66 | বিআরটিএ ক্যালকুলেটর | সম্প্রসারণ | BRTA সেবা ও যানবাহন ফি | brta-driving-licence-fee; মোটরযান ও টোকেন আলাদা মোড
67 | বয়স ক্যালকুলেটর ২০২৬ | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
68 | জন্ম ক্যালকুলেটর | সম্প্রসারণ | বয়স থেকে জন্মতারিখ | age-calculator; পূর্ণ বয়স বা সম্ভাব্য পরিসর
69 | মুসলিম ফারায়েজ ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
70 | নবম পে স্কেল বেতন ক্যালকুলেটর | বিদ্যমান | সরকারি বেতন ও পে ফিক্সেশন | salary-calculator; নিয়ম ও সাল যাচাই
71 | অনলাইন উত্তরাধিকার ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
72 | বয়স নির্ণয় ক্যালকুলেটর | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
73 | ক্যালকুলেটর দাম | গাইড | বাংলাদেশে ক্যালকুলেটরের দাম ও মডেল | মডেল ও বাজারদরের তারিখ দিন
74 | বয়স হিসাব করার ক্যালকুলেটর | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
75 | বয়স ক্যালকুলেটর 2025 | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
76 | প্রেগনেন্সি উইক ক্যালকুলেটর | নতুন | গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ | সপ্তাহ, মাস, শেষ মাসিক ও আনুমানিক তারিখ
77 | জন্ম তারিখ দিয়ে বয়স ক্যালকুলেটর | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
78 | ক্যালরি ক্যালকুলেটর | নতুন | দৈনিক ক্যালরি চাহিদা | বয়স, উচ্চতা, ওজন, সক্রিয়তা
79 | দলিল রেজিস্ট্রেশন ফি ক্যালকুলেটর | নতুন | জমি ও ফ্ল্যাটের দলিল রেজিস্ট্রি খরচ | এলাকা, দলিল ও কার্যকর তারিখ
80 | বসয় ক্যালকুলেটর | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
81 | ব্র্যাক ব্যাংক লোন ক্যালকুলেটর | সম্প্রসারণ | ব্যাংকভিত্তিক ঋণের শর্ত | loan-calculator; পণ্যভিত্তিক যাচাইকৃত হার বা নিজস্ব ইনপুট
82 | ফ্রি ক্যালকুলেটর | বিদ্যমান | সাধারণ হিসাব | basic-calculator
83 | মায়ের সম্পত্তি বন্টন ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
84 | উত্তরাধিকার ক্যালকুলেটর app | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
85 | হিন্দু উত্তরাধিকার ক্যালকুলেটর | নতুন | হিন্দু উত্তরাধিকার | বাংলাদেশের প্রযোজ্য আইন পৃথক যাচাই
86 | লোন ক্যালকুলেটর | বিদ্যমান | লোন ও EMI | loan-calculator
87 | বেতন নির্ধারণ ২০২৬ ক্যালকুলেটর | বিদ্যমান | সরকারি বেতন ও পে ফিক্সেশন | salary-calculator; নিয়ম ও সাল যাচাই
88 | এসএসসি পরীক্ষায় কোন ক্যালকুলেটর ব্যবহার করা যাবে | গাইড | পরীক্ষায় অনুমোদিত ক্যালকুলেটর | বোর্ড, বিসিএস, সাল ও বিজ্ঞপ্তি
89 | ইটের হিসাব ক্যালকুলেটর | নতুন | ইটের পরিমাণ | দেয়ালের মাপ ও খোলা অংশ
90 | দলিল ফিস ক্যালকুলেটর | নতুন | জমি ও ফ্ল্যাটের দলিল রেজিস্ট্রি খরচ | এলাকা, দলিল ও কার্যকর তারিখ
91 | বিএমআই নির্ণয় ক্যালকুলেটর | নতুন | BMI ও ওজনের পরিসর | বয়সভিত্তিক পদ্ধতি পৃথক
92 | সিটি ব্যাংক লোন ক্যালকুলেটর | সম্প্রসারণ | ব্যাংকভিত্তিক ঋণের শর্ত | loan-calculator; পণ্যভিত্তিক যাচাইকৃত হার বা নিজস্ব ইনপুট
93 | গর্ভাবস্থার শেষ মাসিকের তারিখ ক্যালকুলেটর বাংলা | নতুন | গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ | সপ্তাহ, মাস, শেষ মাসিক ও আনুমানিক তারিখ
94 | bmi ক্যালকুলেটর | নতুন | BMI ও ওজনের পরিসর | বয়সভিত্তিক পদ্ধতি পৃথক
95 | যাকাত ক্যালকুলেটর ২০২৫ | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
96 | অর্জিত ছুটির হিসাব ক্যালকুলেটর | নতুন | অর্জিত ছুটি, অবসর ও PRL | তারিখ ও ছুটির পৃথক হিসাব
97 | সাইন্টিফিক ক্যালকুলেটর এর দাম কত | গাইড | বাংলাদেশে ক্যালকুলেটরের দাম ও মডেল | মডেল ও বাজারদরের তারিখ দিন
98 | আনা গন্ডা ক্যালকুলেটর | সম্প্রসারণ | খতিয়ানের অংশ ও জমির হিস্যা | land-calculator; পূর্বনির্ধারিত অংশ থেকে জমি
99 | ডাচ বাংলা ব্যাংক লোন ক্যালকুলেটর | সম্প্রসারণ | ব্যাংকভিত্তিক ঋণের শর্ত | loan-calculator; পণ্যভিত্তিক যাচাইকৃত হার বা নিজস্ব ইনপুট
100 | সঞ্চয়পত্র ক্যালকুলেটর | নতুন | সঞ্চয়পত্রের মুনাফা | স্কিম ও ক্রয়ের তারিখ
101 | সোনালী লাইফ প্রিমিয়াম ক্যালকুলেটর | নতুন | বীমা প্রিমিয়াম | যাচাইকৃত জীবন বা স্বাস্থ্যবীমা পণ্যের রেট টেবিল
102 | নতুন পে স্কেল ক্যালকুলেটর | বিদ্যমান | সরকারি বেতন ও পে ফিক্সেশন | salary-calculator; নিয়ম ও সাল যাচাই
103 | বিকাশ ক্যাশ আউট চার্জ ক্যালকুলেটর | নতুন | মোবাইল ব্যাংকিং ক্যাশ আউট | বিকাশ ও নগদ, চ্যানেলভিত্তিক চার্জ
104 | জায়গা জমির হিসাব ক্যালকুলেটর | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
105 | দিন গণনা ক্যালকুলেটর | বিদ্যমান | দুই তারিখের ব্যবধান | date-calculator
106 | পে ফিক্সেশন ক্যালকুলেটর ২০২৬ | বিদ্যমান | সরকারি বেতন ও পে ফিক্সেশন | salary-calculator; নিয়ম ও সাল যাচাই
107 | জমি রেজিস্ট্রি খরচ ক্যালকুলেটর 2025 | নতুন | জমি ও ফ্ল্যাটের দলিল রেজিস্ট্রি খরচ | এলাকা, দলিল ও কার্যকর তারিখ
108 | বছর ক্যালকুলেটর | বিদ্যমান | দুই তারিখের ব্যবধান | date-calculator
109 | যাকাতের হিসাব ক্যালকুলেটর | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
110 | জিপিএফ হিসাব ক্যালকুলেটর | নতুন | জিপিএফ হিসাব | স্থিতি, জমা, উত্তোলন ও প্রযোজ্য হার
111 | জমির অংশ বের করার ক্যালকুলেটর | সম্প্রসারণ | খতিয়ানের অংশ ও জমির হিস্যা | land-calculator; পূর্বনির্ধারিত অংশ থেকে জমি
112 | গোল কাঠের হিসাব ক্যালকুলেটর | নতুন | কাঠের আয়তন | গোল ও চেরাই কাঠের পৃথক পদ্ধতি
113 | মাটির হিসাব ক্যালকুলেটর | নতুন | মাটি ও বালুর আয়তন | গর্ত, ভরাট ও ট্রাকের মাপ
114 | পে ফিক্সেশন ক্যালকুলেটর | বিদ্যমান | সরকারি বেতন ও পে ফিক্সেশন | salary-calculator; নিয়ম ও সাল যাচাই
115 | এইচএসসি জিপিএ ক্যালকুলেটর | বিদ্যমান | SSC/HSC GPA ও বিশ্ববিদ্যালয় CGPA | gpa-calculator
116 | ভূমি উত্তরাধিকার ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
117 | ইসলামিক ফাউন্ডেশন যাকাত ক্যালকুলেটর | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
118 | পে স্কেল ক্যালকুলেটর | বিদ্যমান | সরকারি বেতন ও পে ফিক্সেশন | salary-calculator; নিয়ম ও সাল যাচাই
119 | জমির ক্যালকুলেটর | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
120 | সোনালী ব্যাংক লোন ক্যালকুলেটর | সম্প্রসারণ | ব্যাংকভিত্তিক ঋণের শর্ত | loan-calculator; পণ্যভিত্তিক যাচাইকৃত হার বা নিজস্ব ইনপুট
121 | হিস্যা ক্যালকুলেটর | সম্প্রসারণ | খতিয়ানের অংশ ও জমির হিস্যা | land-calculator; পূর্বনির্ধারিত অংশ থেকে জমি
122 | নগদ ক্যাশ আউট চার্জ ক্যালকুলেটর | নতুন | মোবাইল ব্যাংকিং ক্যাশ আউট | বিকাশ ও নগদ, চ্যানেলভিত্তিক চার্জ
123 | জমি পরিমাপ ক্যালকুলেটর | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
124 | বেতন ক্যালকুলেটর ২০২৬ | বিদ্যমান | সরকারি বেতন ও পে ফিক্সেশন | salary-calculator; নিয়ম ও সাল যাচাই
125 | জিপিএ ক্যালকুলেটর | বিদ্যমান | SSC/HSC GPA ও বিশ্ববিদ্যালয় CGPA | gpa-calculator
126 | মোটরসাইকেল রেজিস্ট্রেশন ফি ক্যালকুলেটর | সম্প্রসারণ | BRTA সেবা ও যানবাহন ফি | brta-driving-licence-fee; মোটরযান ও টোকেন আলাদা মোড
127 | উত্তরাধিকার ক্যালকুলেটর bd | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
128 | ট্যাক্স টোকেন ক্যালকুলেটর | সম্প্রসারণ | BRTA সেবা ও যানবাহন ফি | brta-driving-licence-fee; মোটরযান ও টোকেন আলাদা মোড
129 | বয়স গণনা ক্যালকুলেটর | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
130 | ক্যালকুলেটর কি | গাইড | ইতিহাস, বাংলা অর্থ, বানান ও প্রকারভেদ | বিষয়ভিত্তিক সংক্ষিপ্ত উত্তর
131 | বিএমআই ক্যালকুলেটর | নতুন | BMI ও ওজনের পরিসর | বয়সভিত্তিক পদ্ধতি পৃথক
132 | ফারায়েজ ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
133 | ডেইলি প্রফিট ক্যালকুলেটর | নতুন | দৈনিক লাভ | ব্যবসার আয়-খরচ অথবা বিনিয়োগের হার নির্বাচন
134 | ইসলামিস্ট ক্যালকুলেটর | অনির্দিষ্ট | সার্চ ফল দেখে উদ্দেশ্য নির্ধারণ | স্বয়ংক্রিয় পেজ নয়
135 | ফ্ল্যাট রেজিস্ট্রেশন ফি ক্যালকুলেটর বাংলাদেশ | নতুন | জমি ও ফ্ল্যাটের দলিল রেজিস্ট্রি খরচ | এলাকা, দলিল ও কার্যকর তারিখ
136 | নরমাল ক্যালকুলেটর দাম | গাইড | বাংলাদেশে ক্যালকুলেটরের দাম ও মডেল | মডেল ও বাজারদরের তারিখ দিন
137 | সিজিপিএ ক্যালকুলেটর | বিদ্যমান | SSC/HSC GPA ও বিশ্ববিদ্যালয় CGPA | gpa-calculator
138 | পি আর এল ক্যালকুলেটর | নতুন | অর্জিত ছুটি, অবসর ও PRL | তারিখ ও ছুটির পৃথক হিসাব
139 | জমি রেজিস্ট্রি খরচ ক্যালকুলেটর | নতুন | জমি ও ফ্ল্যাটের দলিল রেজিস্ট্রি খরচ | এলাকা, দলিল ও কার্যকর তারিখ
140 | ছোট ক্যালকুলেটর দাম | গাইড | বাংলাদেশে ক্যালকুলেটরের দাম ও মডেল | মডেল ও বাজারদরের তারিখ দিন
141 | জমির খাজনা ক্যালকুলেটর | নতুন | ভূমি উন্নয়ন কর ও খাজনা | নামজারি ফি থেকে পৃথক
142 | ৯ম পে স্কেল ২০২৬ বেতন ক্যালকুলেটর | বিদ্যমান | সরকারি বেতন ও পে ফিক্সেশন | salary-calculator; নিয়ম ও সাল যাচাই
143 | বয়স হিসাব ক্যালকুলেটর | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
144 | এসএসসি জিপিএ ক্যালকুলেটর | বিদ্যমান | SSC/HSC GPA ও বিশ্ববিদ্যালয় CGPA | gpa-calculator
145 | গরুর ওজন মাপার ক্যালকুলেটর | নতুন | গরুর আনুমানিক ওজন | বুকের বেড় ও দেহের দৈর্ঘ্য
146 | তারিখ ক্যালকুলেটর | বিদ্যমান | দুই তারিখের ব্যবধান | date-calculator
147 | বিএমআই ক্যালকুলেটর কেজি | নতুন | BMI ও ওজনের পরিসর | বয়সভিত্তিক পদ্ধতি পৃথক
148 | রুফটপ সোলার ক্যালকুলেটর | নতুন | রুফটপ সোলার | ছাদের ব্যবহারযোগ্য জায়গা ও বিদ্যুৎ চাহিদা
149 | জমির হিস্যা ক্যালকুলেটর | সম্প্রসারণ | খতিয়ানের অংশ ও জমির হিস্যা | land-calculator; পূর্বনির্ধারিত অংশ থেকে জমি
150 | মায়ের সম্পত্তি ভাগের ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
151 | দলিল রেজিস্ট্রেশন ফি ক্যালকুলেটর 2025 | নতুন | জমি ও ফ্ল্যাটের দলিল রেজিস্ট্রি খরচ | এলাকা, দলিল ও কার্যকর তারিখ
152 | গুগল ক্যালকুলেটর | বিদ্যমান | সাধারণ হিসাব | basic-calculator
153 | বেতন ক্যালকুলেটর | বিদ্যমান | সরকারি বেতন ও পে ফিক্সেশন | salary-calculator; নিয়ম ও সাল যাচাই
154 | উচ্চতা অনুযায়ী ওজন ক্যালকুলেটর | নতুন | BMI ও ওজনের পরিসর | বয়সভিত্তিক পদ্ধতি পৃথক
155 | কম্পাউন্ডিং ক্যালকুলেটর | নতুন | চক্রবৃদ্ধি মুনাফা | মূলধন, হার, চক্র ও মেয়াদ
156 | এস ক্যালকুলেটর | অনির্দিষ্ট | সার্চ ফল দেখে উদ্দেশ্য নির্ধারণ | স্বয়ংক্রিয় পেজ নয়
157 | সঞ্চয়পত্র মুনাফা ক্যালকুলেটর | নতুন | সঞ্চয়পত্রের মুনাফা | স্কিম ও ক্রয়ের তারিখ
158 | বয়স ক্যালকুলেটর ডাউনলোড | সম্প্রসারণ | বয়স টুলের ইনস্টল নির্দেশনা | age-calculator; সমর্থিত হলেই ইনস্টল বিকল্প
159 | পেনশন ক্যালকুলেটর | নতুন | সরকারি পেনশন ও আনুতোষিক | সেবাকাল, শেষ বেতন ও নিয়মের সংস্করণ
160 | বকেয়া বেতন ক্যালকুলেটর | সম্প্রসারণ | বকেয়া বেতন | salary-calculator; মাসভিত্তিক প্রাপ্য ও পরিশোধিত বেতনের পার্থক্য
161 | অগ্রণী ব্যাংক লোন ক্যালকুলেটর | সম্প্রসারণ | ব্যাংকভিত্তিক ঋণের শর্ত | loan-calculator; পণ্যভিত্তিক যাচাইকৃত হার বা নিজস্ব ইনপুট
162 | বাংলা বয়স ক্যালকুলেটর | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
163 | ভূমি ক্যালকুলেটর | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
164 | সেলসিয়াস থেকে ফারেনহাইট ক্যালকুলেটর | বিদ্যমান | সাধারণ একক রূপান্তর | unit-converter
165 | ইনকাম ট্যাক্স ক্যালকুলেটর বাংলাদেশ | নতুন | বাংলাদেশের ব্যক্তিগত আয়কর | করবর্ষভিত্তিক স্ল্যাব ও রেয়াত
166 | বয়স ক্যালকুলেটর 2024 | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
167 | ভূমি জরিপ ক্যালকুলেটর | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
168 | সম্পত্তি বন্টন ক্যালকুলেটর online | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
169 | ওয়ারিশ বন্টন ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
170 | নবম পে স্কেল ক্যালকুলেটর | বিদ্যমান | সরকারি বেতন ও পে ফিক্সেশন | salary-calculator; নিয়ম ও সাল যাচাই
171 | ডিপিএস ক্যালকুলেটর | নতুন | ডিপিএস | মাসিক জমা ও মেয়াদ শেষে প্রাপ্তি
172 | অনার্স সিজিপিএ ক্যালকুলেটর | সম্প্রসারণ | NU অনার্স, ডিগ্রি ও মাস্টার্স ফল | gpa-calculator; প্রোগ্রাম ও বর্ষের নিয়ম
173 | ওভুলেশন ক্যালকুলেটর বাংলা | নতুন | পিরিয়ড ও সম্ভাব্য ডিম্বস্ফোটন | সেফ পিরিয়ড প্রশ্নে সীমাবদ্ধতা বোঝান
174 | পে স্কেল ক্যালকুলেটর ২০২৬ | বিদ্যমান | সরকারি বেতন ও পে ফিক্সেশন | salary-calculator; নিয়ম ও সাল যাচাই
175 | নগদ যাকাত ক্যালকুলেটর | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
176 | গর্ভবতী ক্যালকুলেটর | নতুন | গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ | সপ্তাহ, মাস, শেষ মাসিক ও আনুমানিক তারিখ
177 | যাকাতের হিসাব ক্যালকুলেটর ২০২৬ | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
178 | বিয়ারিং সাইজ ক্যালকুলেটর | নতুন | বিয়ারিং সাইজ ফাইন্ডার | ভেতর, বাইরের ব্যাস ও প্রস্থ
179 | সেফ পিরিয়ড ক্যালকুলেটর | নতুন | পিরিয়ড ও সম্ভাব্য ডিম্বস্ফোটন | সেফ পিরিয়ড প্রশ্নে সীমাবদ্ধতা বোঝান
180 | দিন হিসাব ক্যালকুলেটর | বিদ্যমান | দুই তারিখের ব্যবধান | date-calculator
181 | টাইলস পরিমাপ ক্যালকুলেটর | নতুন | টাইলসের পরিমাণ | ক্ষেত্রফল, টাইলসের মাপ ও অপচয়
182 | ibas দূরত্ব ক্যালকুলেটর | নির্দেশিকা | iBAS দূরত্ব | অনুমোদিত দূরত্বতালিকা পেলে হিসাব
183 | ক্যালকুলেটর ছাড়া বর্গমূল করার নিয়ম | গাইড | হাতে বর্গমূল | ধাপে ধাপে উদাহরণ
184 | সময় ক্যালকুলেটর | সম্প্রসারণ | ঘণ্টা ও মিনিটের ব্যবধান | date-calculator
185 | ডিজিটাল ক্যালকুলেটর | বিদ্যমান | সাধারণ হিসাব | basic-calculator
186 | শতকরা বের করার ক্যালকুলেটর | বিদ্যমান | শতকরা ও হাতে হিসাবের উদাহরণ | percentage
187 | পিরিয়ড সাইকেল ক্যালকুলেটর | নতুন | পিরিয়ড ও সম্ভাব্য ডিম্বস্ফোটন | সেফ পিরিয়ড প্রশ্নে সীমাবদ্ধতা বোঝান
188 | এসএসসি পরীক্ষায় কোন ক্যালকুলেটর ব্যবহার করা যাবে 2026 | গাইড | পরীক্ষায় অনুমোদিত ক্যালকুলেটর | বোর্ড, বিসিএস, সাল ও বিজ্ঞপ্তি
189 | বি এম আই ক্যালকুলেটর | নতুন | BMI ও ওজনের পরিসর | বয়সভিত্তিক পদ্ধতি পৃথক
190 | বিএমআই ক্যালকুলেটর বাংলা | নতুন | BMI ও ওজনের পরিসর | বয়সভিত্তিক পদ্ধতি পৃথক
191 | নন প্রোগ্রামেবল ক্যালকুলেটর লিস্ট ২০২৪ | গাইড | পরীক্ষায় অনুমোদিত ক্যালকুলেটর | বোর্ড, বিসিএস, সাল ও বিজ্ঞপ্তি
192 | স্কয়ার ফিট ক্যালকুলেটর | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
193 | এইচ ক্যালকুলেটর | অনির্দিষ্ট | সার্চ ফল দেখে উদ্দেশ্য নির্ধারণ | স্বয়ংক্রিয় পেজ নয়
194 | লাস্ট পিরিয়ড ক্যালকুলেটর ফর প্রেগন্যান্সি | নতুন | গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ | সপ্তাহ, মাস, শেষ মাসিক ও আনুমানিক তারিখ
195 | দেশ নেতার চাঁদা ক্যালকুলেটর | অনির্দিষ্ট | সার্চ ফল দেখে উদ্দেশ্য নির্ধারণ | স্বয়ংক্রিয় পেজ নয়
196 | ইসলামী ব্যাংক লোন ক্যালকুলেটর | সম্প্রসারণ | ব্যাংকভিত্তিক ঋণের শর্ত | loan-calculator; পণ্যভিত্তিক যাচাইকৃত হার বা নিজস্ব ইনপুট
197 | brta ক্যালকুলেটর | সম্প্রসারণ | BRTA সেবা ও যানবাহন ফি | brta-driving-licence-fee; মোটরযান ও টোকেন আলাদা মোড
198 | যাকাতের হিসাব ক্যালকুলেটর ২০২৪ | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
199 | দেশনেতার চাঁদার ক্যালকুলেটর | অনির্দিষ্ট | সার্চ ফল দেখে উদ্দেশ্য নির্ধারণ | স্বয়ংক্রিয় পেজ নয়
200 | পেগনেট ক্যালকুলেটর | নতুন | গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ | সপ্তাহ, মাস, শেষ মাসিক ও আনুমানিক তারিখ
201 | ব্যাংক লোন ক্যালকুলেটর | বিদ্যমান | লোন ও EMI | loan-calculator
202 | উত্তরাধিকার বাংলা ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
203 | স্বর্ণের দাম ক্যালকুলেটর | নতুন | সোনা ও রুপার ওজন, দর ও গহনার বিল | গ্রাম–ভরি–আনা, বিশুদ্ধতা, মজুরি
204 | ক্যালকুলেটর ছবি | গাইড | ক্যালকুলেটরের লেবেলযুক্ত ছবি ও ডিজাইন | নিজস্ব ছবি
205 | কমিউনিটি ব্যাংক লোন ক্যালকুলেটর | সম্প্রসারণ | ব্যাংকভিত্তিক ঋণের শর্ত | loan-calculator; পণ্যভিত্তিক যাচাইকৃত হার বা নিজস্ব ইনপুট
206 | গ্রাম থেকে ভরি ক্যালকুলেটর | নতুন | সোনা ও রুপার ওজন, দর ও গহনার বিল | গ্রাম–ভরি–আনা, বিশুদ্ধতা, মজুরি
207 | চাদা ক্যালকুলেটর | অনির্দিষ্ট | সার্চ ফল দেখে উদ্দেশ্য নির্ধারণ | স্বয়ংক্রিয় পেজ নয়
208 | ssc gpa ক্যালকুলেটর | বিদ্যমান | SSC/HSC GPA ও বিশ্ববিদ্যালয় CGPA | gpa-calculator
209 | বিআরটিএ ক্যালকুলেটর 2025 | সম্প্রসারণ | BRTA সেবা ও যানবাহন ফি | brta-driving-licence-fee; মোটরযান ও টোকেন আলাদা মোড
210 | ক্যাসিও ক্যালকুলেটর | গাইড | বাংলাদেশে ক্যালকুলেটরের দাম ও মডেল | মডেল ও বাজারদরের তারিখ দিন
211 | সাইন্টিফিক ক্যালকুলেটর কোনটা ভালো | গাইড | বাংলাদেশে ক্যালকুলেটরের দাম ও মডেল | মডেল ও বাজারদরের তারিখ দিন
212 | কাঠা থেকে শতাংশ ক্যালকুলেটর | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
213 | এইজ ক্যালকুলেটর | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
214 | স্বর্ণের দাম হিসাব ক্যালকুলেটর | নতুন | সোনা ও রুপার ওজন, দর ও গহনার বিল | গ্রাম–ভরি–আনা, বিশুদ্ধতা, মজুরি
215 | অযুতাংশ থেকে শতাংশ ক্যালকুলেটর | সম্প্রসারণ | খতিয়ানের অংশ ও জমির হিস্যা | land-calculator; পূর্বনির্ধারিত অংশ থেকে জমি
216 | গ্রাম থেকে আনা ক্যালকুলেটর | নতুন | সোনা ও রুপার ওজন, দর ও গহনার বিল | গ্রাম–ভরি–আনা, বিশুদ্ধতা, মজুরি
217 | সাধারণ ক্যালকুলেটর ছবি | গাইড | ক্যালকুলেটরের লেবেলযুক্ত ছবি ও ডিজাইন | নিজস্ব ছবি
218 | বেতন হিসাব ক্যালকুলেটর | বিদ্যমান | সরকারি বেতন ও পে ফিক্সেশন | salary-calculator; নিয়ম ও সাল যাচাই
219 | গর্ভবতী ক্যালকুলেটর এপ | নতুন | গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ | সপ্তাহ, মাস, শেষ মাসিক ও আনুমানিক তারিখ
220 | casio ক্যালকুলেটর এর দাম | গাইড | বাংলাদেশে ক্যালকুলেটরের দাম ও মডেল | মডেল ও বাজারদরের তারিখ দিন
221 | রূপালী ব্যাংক লোন ক্যালকুলেটর | সম্প্রসারণ | ব্যাংকভিত্তিক ঋণের শর্ত | loan-calculator; পণ্যভিত্তিক যাচাইকৃত হার বা নিজস্ব ইনপুট
222 | বয়স ক্যালকুলেটর online | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
223 | শাহবাগী ক্যালকুলেটর | অনির্দিষ্ট | সার্চ ফল দেখে উদ্দেশ্য নির্ধারণ | স্বয়ংক্রিয় পেজ নয়
224 | ওয়ারিশ সম্পত্তি বন্টন ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
225 | অনলাইন ক্যালকুলেটর | বিদ্যমান | সাধারণ হিসাব | basic-calculator
226 | বিদ্যুৎ বিল ক্যালকুলেটর | বিদ্যমান | বিদ্যুৎ বিল | electricity-bill-calculator
227 | মানি ম্যানেজমেন্ট ক্যালকুলেটর | নতুন | ব্যক্তিগত বাজেট | আয়, ব্যয় ও সঞ্চয়
228 | ইএমআই ক্যালকুলেটর | বিদ্যমান | লোন ও EMI | loan-calculator
229 | যাকাত ক্যালকুলেটর বাংলাদেশ | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
230 | বয়স বের করার ক্যালকুলেটর অনলাইন | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
231 | এসএসসি পরীক্ষায় ক্যালকুলেটর ব্যবহারের নির্দেশনা ২০২৪ | গাইড | পরীক্ষায় অনুমোদিত ক্যালকুলেটর | বোর্ড, বিসিএস, সাল ও বিজ্ঞপ্তি
232 | ডিম্বস্ফোটন ক্যালকুলেটর | নতুন | পিরিয়ড ও সম্ভাব্য ডিম্বস্ফোটন | সেফ পিরিয়ড প্রশ্নে সীমাবদ্ধতা বোঝান
233 | সরকারি বেতন ক্যালকুলেটর | বিদ্যমান | সরকারি বেতন ও পে ফিক্সেশন | salary-calculator; নিয়ম ও সাল যাচাই
234 | দেশনেতার চাদা ক্যালকুলেটর | অনির্দিষ্ট | সার্চ ফল দেখে উদ্দেশ্য নির্ধারণ | স্বয়ংক্রিয় পেজ নয়
235 | জনতা ব্যাংক লোন ক্যালকুলেটর | সম্প্রসারণ | ব্যাংকভিত্তিক ঋণের শর্ত | loan-calculator; পণ্যভিত্তিক যাচাইকৃত হার বা নিজস্ব ইনপুট
236 | বয়সের সাথে বিএমআই ক্যালকুলেটর কেজি | নতুন | BMI ও ওজনের পরিসর | বয়সভিত্তিক পদ্ধতি পৃথক
237 | ট্যাক্স টোকেন নবায়ন ফি ক্যালকুলেটর 2025 | সম্প্রসারণ | BRTA সেবা ও যানবাহন ফি | brta-driving-licence-fee; মোটরযান ও টোকেন আলাদা মোড
238 | জাতীয় বিশ্ববিদ্যালয়ের সিজিপিএ ক্যালকুলেটর | সম্প্রসারণ | NU অনার্স, ডিগ্রি ও মাস্টার্স ফল | gpa-calculator; প্রোগ্রাম ও বর্ষের নিয়ম
239 | সাধারণ ক্যালকুলেটর | বিদ্যমান | সাধারণ হিসাব | basic-calculator
240 | লাভ ক্যালকুলেটর নাম | বিনোদন | নাম দিয়ে লাভ ক্যালকুলেটর | অর্থ অস্পষ্ট; প্রেমের স্কোর হলে বিনোদন
241 | প্রেগন্যান্সি মন্থ ক্যালকুলেটর | নতুন | গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ | সপ্তাহ, মাস, শেষ মাসিক ও আনুমানিক তারিখ
242 | জমি রেজিস্ট্রি খরচ ক্যালকুলেটর 2024 | নতুন | জমি ও ফ্ল্যাটের দলিল রেজিস্ট্রি খরচ | এলাকা, দলিল ও কার্যকর তারিখ
243 | চক্রবৃদ্ধি মুনাফার ক্যালকুলেটর | নতুন | চক্রবৃদ্ধি মুনাফা | মূলধন, হার, চক্র ও মেয়াদ
244 | গর্ভাবস্থার মাস ক্যালকুলেটর | নতুন | গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ | সপ্তাহ, মাস, শেষ মাসিক ও আনুমানিক তারিখ
245 | নেট রান রেট ক্যালকুলেটর | নতুন | ক্রিকেট নেট রান রেট | স্কোরকার্ড দিয়ে হিসাব
246 | পাউন্ড টু কেজি ক্যালকুলেটর | বিদ্যমান | সাধারণ একক রূপান্তর | unit-converter
247 | স্বর্ণের যাকাত ক্যালকুলেটর | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
248 | বয়স ক্যালকুলেটর age calculator | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
249 | সঞ্চয়পত্র মুনাফা ক্যালকুলেটর 2025 | নতুন | সঞ্চয়পত্রের মুনাফা | স্কিম ও ক্রয়ের তারিখ
250 | ডাক মাশুল ক্যালকুলেটর | নতুন | ডাক মাশুল | গন্তব্য, ওজন ও পরিষেবার ধরন
251 | সোনার হিসাব ক্যালকুলেটর | নতুন | সোনা ও রুপার ওজন, দর ও গহনার বিল | গ্রাম–ভরি–আনা, বিশুদ্ধতা, মজুরি
252 | জিএফআর ক্যালকুলেটর | নতুন | eGFR | ক্লিনিক্যাল সূত্র ও প্রযোজ্য বয়স যাচাই
253 | ফি ক্যালকুলেটর ক্ষেত্র | অনির্দিষ্ট | সার্চ ফল দেখে উদ্দেশ্য নির্ধারণ | স্বয়ংক্রিয় পেজ নয়
254 | ক্যালকুলেটর এর বাংলা কি | গাইড | ইতিহাস, বাংলা অর্থ, বানান ও প্রকারভেদ | বিষয়ভিত্তিক সংক্ষিপ্ত উত্তর
255 | উত্তরাধিকার ক্যালকুলেটর online | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
256 | হিসাব করার ক্যালকুলেটর | বিদ্যমান | সাধারণ হিসাব | basic-calculator
257 | প্রেগন্যান্সি ক্যালকুলেটর বাংলা | নতুন | গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ | সপ্তাহ, মাস, শেষ মাসিক ও আনুমানিক তারিখ
258 | পে স্কেল বকেয়া ক্যালকুলেটর | সম্প্রসারণ | বকেয়া বেতন | salary-calculator; মাসভিত্তিক প্রাপ্য ও পরিশোধিত বেতনের পার্থক্য
259 | বকেয়া বেতন হিসাব ক্যালকুলেটর | সম্প্রসারণ | বকেয়া বেতন | salary-calculator; মাসভিত্তিক প্রাপ্য ও পরিশোধিত বেতনের পার্থক্য
260 | ক্যালরি ক্যালকুলেটর বাংলা | নতুন | দৈনিক ক্যালরি চাহিদা | বয়স, উচ্চতা, ওজন, সক্রিয়তা
261 | জমির হিসাব ক্যালকুলেটর অনলাইন | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
262 | ক্যালকুলেটর শব্দের অর্থ কি | গাইড | ইতিহাস, বাংলা অর্থ, বানান ও প্রকারভেদ | বিষয়ভিত্তিক সংক্ষিপ্ত উত্তর
263 | ক্যালকুলেটর ডিজাইন | গাইড | ক্যালকুলেটরের লেবেলযুক্ত ছবি ও ডিজাইন | নিজস্ব ছবি
264 | অবসর গ্রহণের তারিখ ক্যালকুলেটর | নতুন | অর্জিত ছুটি, অবসর ও PRL | তারিখ ও ছুটির পৃথক হিসাব
265 | ওভুলেশন ক্যালকুলেটর | নতুন | পিরিয়ড ও সম্ভাব্য ডিম্বস্ফোটন | সেফ পিরিয়ড প্রশ্নে সীমাবদ্ধতা বোঝান
266 | দলিল ক্যালকুলেটর | নতুন | জমি ও ফ্ল্যাটের দলিল রেজিস্ট্রি খরচ | এলাকা, দলিল ও কার্যকর তারিখ
267 | খাজনা ক্যালকুলেটর | নতুন | ভূমি উন্নয়ন কর ও খাজনা | নামজারি ফি থেকে পৃথক
268 | জমির পরিমাপ শতাংশ ক্যালকুলেটর | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
269 | সাইনটি ফিক ক্যালকুলেটর দাম | গাইড | বাংলাদেশে ক্যালকুলেটরের দাম ও মডেল | মডেল ও বাজারদরের তারিখ দিন
270 | দলিল রেজিস্ট্রেশন ফিস ক্যালকুলেটর | নতুন | জমি ও ফ্ল্যাটের দলিল রেজিস্ট্রি খরচ | এলাকা, দলিল ও কার্যকর তারিখ
271 | বৈজ্ঞানিক ক্যালকুলেটর | সম্প্রসারণ | সায়েন্টিফিক হিসাব | basic-calculator; বৈজ্ঞানিক মোড
272 | বালু মাপার ক্যালকুলেটর | নতুন | মাটি ও বালুর আয়তন | গর্ত, ভরাট ও ট্রাকের মাপ
273 | গর্ভধারণ ক্যালকুলেটর | নতুন | গর্ভকাল ও সম্ভাব্য প্রসবের তারিখ | সপ্তাহ, মাস, শেষ মাসিক ও আনুমানিক তারিখ
274 | ভূমি পরিমাপ ক্যালকুলেটর online | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
275 | জন্ম তারিখ বের করার ক্যালকুলেটর 2026 | সম্প্রসারণ | বয়স থেকে জন্মতারিখ | age-calculator; পূর্ণ বয়স বা সম্ভাব্য পরিসর
276 | উত্তরাধিকার ক্যালকুলেটর অনলাইন | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
277 | জমির অংশ হিসাব ক্যালকুলেটর | সম্প্রসারণ | খতিয়ানের অংশ ও জমির হিস্যা | land-calculator; পূর্বনির্ধারিত অংশ থেকে জমি
278 | যাকাত ক্যালকুলেটর আস সুন্নাহ | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
279 | শতক থেকে কাঠা ক্যালকুলেটর | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
280 | পিআরএল ক্যালকুলেটর | নতুন | অর্জিত ছুটি, অবসর ও PRL | তারিখ ও ছুটির পৃথক হিসাব
281 | বয়স ক্যালকুলেটর ২০২৩ | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
282 | সোনার দাম ক্যালকুলেটর | নতুন | সোনা ও রুপার ওজন, দর ও গহনার বিল | গ্রাম–ভরি–আনা, বিশুদ্ধতা, মজুরি
283 | অনলাইন বয়স ক্যালকুলেটর | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
284 | রুপার হিসাব ক্যালকুলেটর | নতুন | সোনা ও রুপার ওজন, দর ও গহনার বিল | গ্রাম–ভরি–আনা, বিশুদ্ধতা, মজুরি
285 | লোভে ক্যালকুলেটর নাম | বিনোদন | নাম দিয়ে লাভ ক্যালকুলেটর | অর্থ অস্পষ্ট; প্রেমের স্কোর হলে বিনোদন
286 | ভূমি উন্নয়ন কর ক্যালকুলেটর | নতুন | ভূমি উন্নয়ন কর ও খাজনা | নামজারি ফি থেকে পৃথক
287 | জমির মাপ ক্যালকুলেটর | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
288 | জিপিএ ক্যালকুলেটর এইচএসসি | বিদ্যমান | SSC/HSC GPA ও বিশ্ববিদ্যালয় CGPA | gpa-calculator
289 | রডের হিসাব ক্যালকুলেটর | নতুন | রডের ওজন ও পরিমাণ | ব্যাস, দৈর্ঘ্য ও সংখ্যা
290 | সাইন্টিফিক ক্যালকুলেটর 100ms | গাইড | বাংলাদেশে ক্যালকুলেটরের দাম ও মডেল | মডেল ও বাজারদরের তারিখ দিন
291 | শাহবাগী স্কোর ক্যালকুলেটর | অনির্দিষ্ট | সার্চ ফল দেখে উদ্দেশ্য নির্ধারণ | স্বয়ংক্রিয় পেজ নয়
292 | ক্যালকুলেটর অর্থ কি | গাইড | ইতিহাস, বাংলা অর্থ, বানান ও প্রকারভেদ | বিষয়ভিত্তিক সংক্ষিপ্ত উত্তর
293 | ক্যালকুলেটর দাম কত | গাইড | বাংলাদেশে ক্যালকুলেটরের দাম ও মডেল | মডেল ও বাজারদরের তারিখ দিন
294 | ক্যালকুলেটর কত প্রকার | গাইড | ইতিহাস, বাংলা অর্থ, বানান ও প্রকারভেদ | বিষয়ভিত্তিক সংক্ষিপ্ত উত্তর
295 | নন প্রোগ্রামেবল ক্যালকুলেটর লিস্ট | গাইড | পরীক্ষায় অনুমোদিত ক্যালকুলেটর | বোর্ড, বিসিএস, সাল ও বিজ্ঞপ্তি
296 | আস সুন্নাহ ফাউন্ডেশন যাকাত ক্যালকুলেটর | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
297 | বর্গফুট থেকে শতাংশ ক্যালকুলেটর | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
298 | ইটের হিসাব ক্যালকুলেটর apps | নতুন | ইটের পরিমাণ | দেয়ালের মাপ ও খোলা অংশ
299 | গোল্ড ক্যালকুলেটর বাংলা | নতুন | সোনা ও রুপার ওজন, দর ও গহনার বিল | গ্রাম–ভরি–আনা, বিশুদ্ধতা, মজুরি
300 | রাশি ক্যালকুলেটর | নতুন | জন্মতারিখ থেকে রাশি | পদ্ধতি উল্লেখ
301 | ক্যালকুলেটর এর বাংলা অর্থ কি | গাইড | ইতিহাস, বাংলা অর্থ, বানান ও প্রকারভেদ | বিষয়ভিত্তিক সংক্ষিপ্ত উত্তর
302 | যান্ত্রিক ক্যালকুলেটর কে আবিষ্কার করেন | গাইড | ইতিহাস, বাংলা অর্থ, বানান ও প্রকারভেদ | বিষয়ভিত্তিক সংক্ষিপ্ত উত্তর
303 | বোর্ড অনুমোদিত ক্যালকুলেটর | গাইড | পরীক্ষায় অনুমোদিত ক্যালকুলেটর | বোর্ড, বিসিএস, সাল ও বিজ্ঞপ্তি
304 | বাড়ি নির্মাণ ক্যালকুলেটর | নতুন | বাড়ি নির্মাণ ব্যয় | উপকরণের হিসাব পুনর্ব্যবহার
305 | ক্যালকুলেটর কত প্রকার ও কি কি | গাইড | ইতিহাস, বাংলা অর্থ, বানান ও প্রকারভেদ | বিষয়ভিত্তিক সংক্ষিপ্ত উত্তর
306 | বয়স বের করার ক্যালকুলেটর ২০২৩ | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
307 | কোন ক্যালকুলেটর সবচেয়ে ভালো | গাইড | বাংলাদেশে ক্যালকুলেটরের দাম ও মডেল | মডেল ও বাজারদরের তারিখ দিন
308 | বাইনারি যোগ ক্যালকুলেটর | সম্প্রসারণ | বাইনারি যোগ | basic-calculator; প্রোগ্রামার মোড
309 | বয়স বের করার ক্যালকুলেটর ২০২৫ | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
310 | খতিয়ান ক্যালকুলেটর | সম্প্রসারণ | খতিয়ানের অংশ ও জমির হিস্যা | land-calculator; পূর্বনির্ধারিত অংশ থেকে জমি
311 | ক্যালকুলেটর ছাড়া পার্সেন্টেজ বের করার নিয়ম | বিদ্যমান | শতকরা ও হাতে হিসাবের উদাহরণ | percentage
312 | বয়স ক্যালকুলেটর বাংলা | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
313 | জমি হিসাব ক্যালকুলেটর | বিদ্যমান | জমি পরিমাপ, ক্ষেত্রফল ও একক | land-calculator
314 | পার্সেন্ট ক্যালকুলেটর | বিদ্যমান | শতকরা ও হাতে হিসাবের উদাহরণ | percentage
315 | বয়স ক্যালকুলেটর অনলাইন | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
316 | কনভার্টার ক্যালকুলেটর | বিদ্যমান | সাধারণ একক রূপান্তর | unit-converter
317 | বয়স ক্যালকুলেটর অ্যাপ | সম্প্রসারণ | বয়স টুলের ইনস্টল নির্দেশনা | age-calculator; সমর্থিত হলেই ইনস্টল বিকল্প
318 | আয়কর ক্যালকুলেটর | নতুন | বাংলাদেশের ব্যক্তিগত আয়কর | করবর্ষভিত্তিক স্ল্যাব ও রেয়াত
319 | বিসিএস পরীক্ষায় কি ক্যালকুলেটর ব্যবহার করা যায় | গাইড | পরীক্ষায় অনুমোদিত ক্যালকুলেটর | বোর্ড, বিসিএস, সাল ও বিজ্ঞপ্তি
320 | পার্সেন্টেজ ক্যালকুলেটর | বিদ্যমান | শতকরা ও হাতে হিসাবের উদাহরণ | percentage
321 | বয়স ক্যালকুলেটর ২০২6 | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
322 | অনার্স জিপিএ ক্যালকুলেটর | সম্প্রসারণ | NU অনার্স, ডিগ্রি ও মাস্টার্স ফল | gpa-calculator; প্রোগ্রাম ও বর্ষের নিয়ম
323 | জাকাত ক্যালকুলেটর বিডি | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
324 | ssc gpa ক্যালকুলেটর 2026 | বিদ্যমান | SSC/HSC GPA ও বিশ্ববিদ্যালয় CGPA | gpa-calculator
325 | বয়স ক্যালকুলেটর গুগল | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
326 | চাকরির বয়স ক্যালকুলেটর | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
327 | যাকাত ক্যালকুলেটর আস সুন্নাহ ফাউন্ডেশন | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
328 | ক্যাসিও ক্যালকুলেটর বাংলাদেশ | গাইড | বাংলাদেশে ক্যালকুলেটরের দাম ও মডেল | মডেল ও বাজারদরের তারিখ দিন
329 | বয়সের ক্যালকুলেটর 2026 | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
330 | যাকাত ক্যালকুলেটর বাংলাদেশ ২০২৬ | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
331 | ক্যালকুলেটর আবিষ্কারের সম্পূর্ণ ইতিহাস | গাইড | ইতিহাস, বাংলা অর্থ, বানান ও প্রকারভেদ | বিষয়ভিত্তিক সংক্ষিপ্ত উত্তর
332 | blox ফলের মূল্য ক্যালকুলেটর | বিনোদন | Blox Fruits ট্রেড ভ্যালু | তারিখসহ গেম আইটেম ভ্যালু
333 | বয়স ক্যালকুলেটর ২০২৫ বাংলা | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
334 | যাকাত ক্যালকুলেটর টাকা | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
335 | বয়সের পার্থক্য ক্যালকুলেটর | সম্প্রসারণ | দুজনের বয়সের পার্থক্য | age-calculator ও date-calculator
336 | বয়স অনুযায়ী ওজন ক্যালকুলেটর | নতুন | BMI ও ওজনের পরিসর | বয়সভিত্তিক পদ্ধতি পৃথক
337 | বয়সের ক্যালকুলেটর ২০২৫ | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
338 | ডিগ্রি জিপিএ ক্যালকুলেটর | সম্প্রসারণ | NU অনার্স, ডিগ্রি ও মাস্টার্স ফল | gpa-calculator; প্রোগ্রাম ও বর্ষের নিয়ম
339 | বয়সের ক্যালকুলেটর ২০২৪ | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
340 | ক্যালকুলেটর আবিষ্কার হয় কত সালে | গাইড | ইতিহাস, বাংলা অর্থ, বানান ও প্রকারভেদ | বিষয়ভিত্তিক সংক্ষিপ্ত উত্তর
341 | ক্যালকুলেটর বড় | বিদ্যমান | সাধারণ হিসাব | basic-calculator
342 | বয়স ক্যালকুলেটর বের করো | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
343 | এসএসসি জিপিএ ক্যালকুলেটর 2025 | বিদ্যমান | SSC/HSC GPA ও বিশ্ববিদ্যালয় CGPA | gpa-calculator
344 | সোনার গহনার বিল ক্যালকুলেটর | নতুন | সোনা ও রুপার ওজন, দর ও গহনার বিল | গ্রাম–ভরি–আনা, বিশুদ্ধতা, মজুরি
345 | অনার্স ২য় বর্ষের সিজিপিএ ক্যালকুলেটর | সম্প্রসারণ | NU অনার্স, ডিগ্রি ও মাস্টার্স ফল | gpa-calculator; প্রোগ্রাম ও বর্ষের নিয়ম
346 | যাকাত ক্যালকুলেটর 2025 | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
347 | ওয়ারিশ সম্পত্তি বণ্টন ক্যালকুলেটর | নতুন | উত্তরাধিকার ও ফারায়েজ | আইন নির্বাচন ও যাচাইকৃত হিস্যা
348 | ডিগ্রি সিজিপিএ ক্যালকুলেটর | সম্প্রসারণ | NU অনার্স, ডিগ্রি ও মাস্টার্স ফল | gpa-calculator; প্রোগ্রাম ও বর্ষের নিয়ম
349 | ক্যালকুলেটর বানান | গাইড | ইতিহাস, বাংলা অর্থ, বানান ও প্রকারভেদ | বিষয়ভিত্তিক সংক্ষিপ্ত উত্তর
350 | যাকাত ক্যালকুলেটর ২০২৬ | নতুন | যাকাত | নগদ, সোনা ও অন্যান্য সম্পদ; প্রতিষ্ঠানের নাম থাকলে অফিসিয়াল উৎসের লিংক
351 | ট্যাক্স ক্যালকুলেটর বাংলাদেশ | নতুন | বাংলাদেশের ব্যক্তিগত আয়কর | করবর্ষভিত্তিক স্ল্যাব ও রেয়াত
352 | ssc gpa ক্যালকুলেটর 2025 | বিদ্যমান | SSC/HSC GPA ও বিশ্ববিদ্যালয় CGPA | gpa-calculator
353 | বয়সের হিসাব ক্যালকুলেটর | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
354 | যৌতুক ক্যালকুলেটর অ্যাপ | তথ্যপাতা | যৌতুক বিষয়ে সহায়তা | বিয়ের স্বেচ্ছা ব্যয়ের বাজেট আলাদা উদ্দেশ্য
355 | যৌতুক ক্যালকুলেটর টুল | তথ্যপাতা | যৌতুক বিষয়ে সহায়তা | বিয়ের স্বেচ্ছা ব্যয়ের বাজেট আলাদা উদ্দেশ্য
356 | স্বাস্থ্য বীমা প্রিমিয়াম ক্যালকুলেটর | নতুন | বীমা প্রিমিয়াম | যাচাইকৃত জীবন বা স্বাস্থ্যবীমা পণ্যের রেট টেবিল
357 | গহনার বিল ক্যালকুলেটর | নতুন | সোনা ও রুপার ওজন, দর ও গহনার বিল | গ্রাম–ভরি–আনা, বিশুদ্ধতা, মজুরি
358 | বয়স ক্যালকুলেটর হিসাব | বিদ্যমান | বয়স ও চাকরির কাট-অফ | age-calculator
359 | জিপিএ ক্যালকুলেটর এসএসসি | বিদ্যমান | SSC/HSC GPA ও বিশ্ববিদ্যালয় CGPA | gpa-calculator
360 | মাস্টার্স সিজিপিএ ক্যালকুলেটর | সম্প্রসারণ | NU অনার্স, ডিগ্রি ও মাস্টার্স ফল | gpa-calculator; প্রোগ্রাম ও বর্ষের নিয়ম
361 | সরকারি চাকরিজীবীদের জন্য পেনশন ক্যালকুলেটর ব্যবহার গাইড | নতুন | সরকারি পেনশন ও আনুতোষিক | সেবাকাল, শেষ বেতন ও নিয়মের সংস্করণ
362 | ডিগ্রী সিজিপিএ ক্যালকুলেটর | সম্প্রসারণ | NU অনার্স, ডিগ্রি ও মাস্টার্স ফল | gpa-calculator; প্রোগ্রাম ও বর্ষের নিয়ম

Begin with the live checkout audit, write DESIGN.md, then implement the first vertical slice and continue.
