# Google AI Studio implementation prompt — VibeDesk app catalogue redesign

## Site language and typography

English is the default across the entire site, including Bangladesh-specific tools. Provide a visible, keyboard-accessible English / বাংলা switch on every page. On a fresh visit to a neutral URL show English regardless of browser language or location. Honour explicit locale URLs; otherwise reuse the user's saved choice across navigation, reloads and subsequent visits. Switching languages keeps the same tool, mode, entered values and result. Changing language is independent of the Bangladesh jurisdiction, units and currency.

Localise the full interface: navigation, search, tool names, inputs, validation, results, dialogs, empty states, accessible names and metadata. Set the document language to en or bn. Write English and Bangla strings in paired locale resources. Bengali keyword data and Bangla UI examples in this brief describe search aliases or the optional Bangla translation. For example the English homepage reads “Tools for files, forms and calculations” and the tool action reads “Merge PDFs”. Search accepts queries in either script in both modes. Keep official form wording where faithful reproduction is required.

Use Source Sans 3 for English and Noto Sans Bengali for Bengali script, including Bengali runs within an English page. Remove Hind Siliguri from styles, imports, preloads, fallbacks and generated interface assets. For generated Bengali PDFs verify embedded glyphs, conjuncts and ৳. Test fresh English, explicit Bangla, persistence, switching back to English, and computed fonts in both languages.

Implement this redesign inside the existing AhammadAnsar/VibeDesk checkout. Ship a working preview covering the home page, every category, every published tool, forms, search and supporting pages. Use the calculator master prompt for functionality. Update the existing project-wide DESIGN.md with the decisions below. The category treatment in this brief supersedes the earlier list treatment. Preserve calculations, exports, forms, print layouts, URLs, SEO, analytics and current language support.

## Establish the baseline

Inspect the route/tool registry, Layout, HomeView, CategoryView, ToolPageView, workspace runners, ToolCard, search, forms and ad placements. Capture current mobile and desktop screens and enumerate public routes. Drive the catalogue from published registry entries. New tools must inherit the app identity and discovery patterns. Inspect iLovePDF.com and its Merge PDF page for task grouping; inspect Smallpdf.com and its Compress PDF page for the path from discovery to file selection. Study representative tools in each redesigned family and record an actual usability gap. Use Play Store as a reference for recognising and browsing apps. Author original artwork, layout and Bengali copy. Every card opens the web tool directly.

## Art direction

Make VibeDesk recognisable through deep teal actions, distinctive tool illustrations, precise alignment and easy-to-read results. Give discovery pages generous editorial spacing and workspaces a tighter rhythm. A futuristic feel should come from a responsive image canvas, a sheet that can actually be reordered, and a result that changes as its input changes.

Use paper white, secondary surface #F5F7F6, ink #182B29, action #075F53, focus #12649A. Within thumbnails use muted terracotta, maize and blue accents. Exclude purple, lavender, neon glow, glossy mock devices, generic gradients and glass panels. Use Source Sans 3 for English and Noto Sans Bengali for Bangla. Check conjuncts, ৳, fractions and long Bangla names on real screens. Use outline icons for actions. Avoid emoji, stock lifestyle images, repeated three-card sections, fake ratings, download counts, testimonials, builder leftovers, oversized slogans and scroll-triggered reveal animation. Use original or licensed real photography only where the object itself helps someone complete a task.

## Home page

Use a compact brand header, tool/category navigation and existing language control. Lead with “Tools for files, forms and calculations” (বাংলা: “ফাইল, ফরম ও হিসাবের টুলস”). Give the search field a visible label and an example such as “ছবি ছোট করা”. Show a small selection of working tasks within the first mobile viewport. Desktop can carry one signature composition of folded sheets, a calendar leaf and a crop frame beside search; collapse the artwork first on mobile.

Next show visible entrances to the actual categories, followed by a curated shelf of apps. A single editorial feature may use the live scholarship form's blank digital interface and link straight to it. Show recents only when real device-local history exists. Label an editorial selection “বাছাই করা টুলস”. Reserve popularity claims for measured use. Remove sections that repeat the same tools without shortening a journey. Avoid autoplay carousels.

## Category pages and app thumbnails

Use the main search topic as the heading and place its related tools beneath it. Where an existing tool already owns a topic, deep-link to its actual modes and retain its canonical URL. Example: “বয়স ক্যালকুলেটর” can group exact age, job cutoff and age difference. Filters are useful in long categories; preserve filter and scroll position when the user returns.

Every tool in a category gets a thumbnail card. Give it one recognisable composition, a localised name and a short outcome only when needed. Make the entire card one accessible link. Avoid a redundant Open button inside every card. Use an adaptive grid on wide screens. On phones use two compact cards when titles fit and horizontal thumbnail cards when longer titles need the width. Retain the thumbnail at every size. Compact icons can serve search and recents.

Define a shared thumbnail viewport, for example 320×180, with consistent margins and line weight. Draw a different operation for each app. For PDF merge, show two stacks aligning at one spine. For PDF split, show a numbered strip separating at a cut. For image resize, show a crop frame with a corner handle. For land measurement, draw a measured parcel. For salary, align amounts on a payslip and underline its total. For age, connect two calendar dates with a measured span. Adapt to the real registry. Avoid identical glyph boxes with different colours. Use local, lightweight assets; reserve dimensions and lazy-load below the fold. Do not put critical labels inside thumbnails.

## Working screens

Show the title and first useful control together on direct entry. Choose the structure separately for each task:

- PDF: accessible file picker plus desktop drop target. After selection show real files and reorder/remove controls, including a keyboard alternative. Offer “PDF একত্র করুন” when ready and a working download after success.
- Images: the selected image becomes the canvas. Keep handles and actual dimensions legible. Put settings beside the image on desktop and underneath on mobile. Show real output size after processing.
- Simple calculators/converters: input and unit together; one clearly typeset result. Update conversions immediately. Age can use “বয়স দেখুন”. Keep entered values when users edit or correct errors.
- Salary, tax and fees: use an aligned ledger, total and expandable breakdown. Show relevant source and effective date near a rule-based figure.
- Complex forms: show dependent questions as needed, allow Back without input loss and preserve the printable official format. Use review before finalising.
- Text tools: source and output side by side on desktop or in reading order on mobile. Copy acts on actual output and confirms briefly.

Use concise, idiomatic Bangla. Give a specific recovery action (“আরও একটি PDF বেছে নিন”). Ads and introductory copy must not separate the first input from its action. Use progress indicators only while work runs. Keep private inputs and files out of analytics. Related tools belong after the task. Apply the same type, navigation and spacing to guides, static pages, empty search and missing routes.

## Verify and finish

Implement representative screens first, inspect them and roll out through every published tool. Test home search → calculator mode → result; PDF category → two files → reorder → download; image resize → preview → export; category filter → tool → Back. Verify each card opens its matching tool. Run the project build and relevant tests.

Capture actual mobile and desktop screenshots of changed tools and page families. Inspect at 360/390 px and 1440 px, plus representative tablet, 320 px reflow, 200% zoom, keyboard focus, error and completed states. Check clipping, tap targets, card recognition, long Bangla titles, overflow and duplicate controls. Identify each visual defect, fix it and recapture the same route, size and state. Record screenshot locations and unverified cases honestly. Report in Bangla the routes changed, thumbnail coverage, workflows tested and remaining issues. Complete the redesign in preview; external deployment requires a separate request.