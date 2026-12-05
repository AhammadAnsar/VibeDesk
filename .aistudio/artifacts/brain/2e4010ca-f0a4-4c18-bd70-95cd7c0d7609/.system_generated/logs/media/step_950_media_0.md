# VibeDesk design guide

## Site language and typography

English is the default across the entire site, including Bangladesh-specific tools. Provide a visible, keyboard-accessible English / বাংলা switch on every page. On a fresh visit to a neutral URL show English regardless of browser language or location. Honour explicit locale URLs; otherwise reuse the user's saved choice across navigation, reloads and subsequent visits. Switching languages keeps the same tool, mode, entered values and result. Changing language is independent of the Bangladesh jurisdiction, units and currency.

Localise the full interface: navigation, search, tool names, inputs, validation, results, dialogs, empty states, accessible names and metadata. Set the document language to en or bn. Write English and Bangla strings in paired locale resources. Bengali keyword data and Bangla UI examples in this brief describe search aliases or the optional Bangla translation. For example the English homepage reads “Tools for files, forms and calculations” and the tool action reads “Merge PDFs”. Search accepts queries in either script in both modes. Keep official form wording where faithful reproduction is required.

Use Source Sans 3 for English and Noto Sans Bengali for Bengali script, including Bengali runs within an English page. Remove Hind Siliguri from styles, imports, preloads, fallbacks and generated interface assets. For generated Bengali PDFs verify embedded glyphs, conjuncts and ৳. Test fresh English, explicit Bangla, persistence, switching back to English, and computed fonts in both languages.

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
