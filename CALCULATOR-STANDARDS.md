# Calculator standards (internal)

How The Medley Group's calculators are built, tested and maintained. This file is excluded from the published site.

## What is reusable

| File | Purpose | Reuse |
|---|---|---|
| `calculators/finance-core-1.0.1.js` | Currency list, amount and percentage entry rules, exact arithmetic, currency and percentage formatting | Every calculator. Works in the browser and in Node. |
| `calculators/finance-loans-1.0.0.js` | Loan payment, interest-only, balloon, schedule, mezzanine and DSCR formulas. Pure functions, no page code | Every calculator with debt in it. Works in the browser and in Node. |
| `calculators/finance-ui-1.2.0.js` | Searchable currency selector, amount and percentage fields with safe entry and error messages | Every calculator with a form. The capital stack page still uses 1.1.1, which is unchanged. |
| `calculators/finance-form-1.0.0.js` | Runs a calculator page: choices, required entries, clearing results, print protection, reset, printed summary, analytics events | The mezzanine, loan payment and DSCR pages, and any new one. |
| `calculators/mezzanine-1.1.0.js`, `loan-payment-1.2.0.js`, `dscr-1.1.0.js` | Fields, rules and wording for one page each | Pattern for the next calculator. |
| `calculators/capital-stack-2.2.0.js` | Capital stack logic, chart and printed summary | This page only. New calculators use `finance-form` instead. |
| `.psum` and `@media print` styles in `capital-stack-calculator.html` | One-page Letter and A4 summary layout | The three newer pages carry the same styles. Keep them in step. |
| `tests/` | Automated tests and the sample PDF generator | Extend for each calculator. |

## Rules that must not change

1. **Money is exact.** Amounts are whole counts of one thousandth of a currency unit (BigInt). Ratios are fractions. Rounding happens only when a figure is displayed. Never use ordinary JavaScript numbers for money.
2. **Never alter what the user typed.** Refuse input that is unclear or beyond the limits and say why. Do not round, truncate or guess. `12.345` could mean 12,345 or 12.345, so the field asks.
3. **Limits.** Up to 999,999,999,999,999 units plus the currency's own decimals (0, 2 or 3). Percentages take four decimals and must be below 1,000.
4. **Changing currency relabels the project. It never converts.** Keep the statement and disclaimer that say so.
5. **Nothing the user enters leaves the browser.** No amounts, percentages, project names or locations in analytics, page title, address, storage, cookies or requests. `tests/browser/extras.test.js` checks this. Analytics receives event names, the currency code and the funding status only.
6. **Released script files are never edited.** Copy to a new version number and update the script tags in the page. Pages can stay cached for ten minutes, so an old page must keep finding the exact script it was written for. Leave old versions in place, including `capital-stack-calculator.js` and `mobile-nav.js`. The one exception is wording that must be removed for confidentiality, with Fred's approval. Change the wording only, never the behavior.
7. Listing a currency does not mean The Medley Group arranges financing in every country that uses it. Do not change the advertised coverage because the currency list changed.

## Loan conventions

State these on the page, and do not change them without a new library version and new test values.

- Fixed rate, fully funded at closing, equal months. Each month is one twelfth of the annual rate. No day count.
- Payment = P × i ÷ (1 − (1 + i)^−n). At 0% it is P ÷ n. Interest-only is P × i, exact.
- Compounding uses forty decimal places. Each result is rounded once, to the currency's smallest unit. A servicer who rounds every month will differ by a few cents, and the loan page shows that difference.
- Amortization shorter than the maturity is refused. The page explains what to change and never adjusts it silently.
- A required entry that is blank is not zero. The page asks for it and shows no result.
- Mezzanine is cash-pay interest-only. Principal is never added to financing cost. The visitor says whether the origination fee is already in the project cost. PIK and deferred interest are not modeled.
- DSCR = NOI ÷ annual scheduled debt service. No debt service gives "Not applicable", never infinity. The target is the visitor's own and starts blank. A ratio is never rounded up to a target it misses: 1.2499 shows as "<1.25x".
- The illustrative maximum loan rounds down, so the target is still met.
- Never show a rate, fee or ratio as a market figure or a lender requirement.

## Wording: modeled, never committed

Nothing a visitor types is verified, so results must not read as committed capital. Use "modeled" for every total: "Total modeled capital", "No modeled funding gap", "Modeled capital equals total project cost", "Modeled funding surplus". Do not use "identified", "secured", "committed", "fully funded" or "excess funding" for results. (The analytics status values `fully_funded` and `overfunded` are internal and stay, so reports remain comparable.)

Every printed summary carries, directly under its title, "Illustrative Financing Scenario | For Discussion Purposes Only", plus the page's disclaimer, which states that amounts entered do not represent verified or committed capital, and the note that rounded percentages may not add up exactly.

Say what a figure leaves out when a reader could assume otherwise:

- The modeled project funding gap excludes financing costs payable separately.
- Principal plus exit fee excludes the final interest payment due the same day.
- A balloon is in addition to the final scheduled payment. Show the total due on the maturity date, which is the two added together.
- Scheduled debt service excludes a balloon or other principal due at maturity.
- Total interest, fees and costs excludes principal.

A printed summary never carries the reviewer credit. Fred reviewed the method, not the visitor's figures.

## Printing

1. **Print only what matches the screen.** While any entry is invalid, unfinished or missing its project cost, the print button is off, the reason is shown beside it, and pressing it moves to the entry to fix.
2. **The browser's own print command cannot be blocked,** so the printed page itself must hold back every figure and say why. Keep that state current on every change, not only at print time.
3. An invalid entry is never dropped by switching between Amount and Percent.
4. Anything with light text on a dark shape is drawn in SVG, not made with a CSS background, so it survives printing without background graphics and in black and white. Never let color alone carry a meaning.
5. Do not rely on focus and blur events for correctness. They do not arrive when the window is not in front. An entry is applied once, when typed, and never again at print time.
6. One page on Letter and A4, including the largest amounts, long names, and browser headers and footers.
7. Every page after the first carries The Medley Group's name, the summary title, the project name if entered, the currency and a page number. Split long tables into one table per page in the script. Do not rely on the browser to repeat headings or number pages.
8. The PDF filename is the page title. Never put a project name in the title or address to change it.

`tests/browser/print-guard.test.js` enforces 1 to 3 and 5. `tests/browser/print-scenarios.js` covers 4 and 6 and saves PDFs to look at. `tests/browser/financial-tools.test.js` covers the other three pages. A loan schedule, or amounts in the trillions, may take more pages, but no figure may break across lines.

## Fonts and layout shift

Fraunces and Inter are served from `/fonts` under the SIL Open Font License. Keep the license files beside them. `python3 tools/apply-site-fonts.py` writes the font block into every page; run it for new pages. Only the two files every page uses are preloaded. Stand-in fonts already on the visitor's device are scaled to match, so text barely moves when the web fonts arrive. A short script holds the first paint until both fonts are in, for 0.3 seconds at most. The target is a layout shift of 0.10 or less on every page: run `npm run test:cls`. Run it again after any change near the top of a page. Text that can wrap onto another line scores worst, so keep breadcrumbs on one line and give bylines fixed line breaks on phones. The slow case varies between runs: repeat it three times.

GitHub Pages sets a ten-minute browser cache on every file and does not let us change it. After that the browser asks again and gets a short "not changed" answer.

## Search and AI visibility (permanent)

Every calculator page follows "Search and AI visibility" in `CONTENT-STANDARDS.md`. For calculators that also means: formulas with every variable defined, at least one labeled hypothetical example, conventions, limitations and sources, all in the HTML and readable without JavaScript. A calculator with thin or missing methodology text is not finished.

## Accessibility

WCAG 2.2 AA. Links inside text and breadcrumbs are underlined or bold. Tables that scroll sideways take keyboard focus. Run the checks in `npm test` and use the keyboard yourself.

## Maintaining the currency list

The source is ISO 4217 List One, published by SIX, the ISO 4217 Maintenance Agency. Check it twice a year, and whenever a country changes currency.

1. Download "List One (XML)": https://www.six-group.com/en/products-services/financial-information/data-standards.html
2. Run `node tools/update-currencies.mjs list-one.xml`. It reports added, removed and changed currencies.
3. If something relevant changed, run it again with `--write 1.0.2` (the next unused version). It creates a new core file and leaves the old one alone.
4. Check new names by hand. New currencies show the code only. Give one a symbol only if the symbol belongs to that currency alone.
5. Point the page and the tests at the new version, update the count in the page text if it changed, then run all tests.

Fund, metal, testing, accounting and settlement codes are excluded.

## Tests

Run from `tests/`. Needs Node 22 and Chrome (`CHROME_PATH` if it is not at `/usr/bin/google-chrome`).

    npm install
    npm test              # exact arithmetic, loans, all calculators, privacy, print protection, accessibility and header on every page
    npm run test:cls      # layout shift, every page and width (slow; needs Python with fonttools and brotli)
    npm run scenarios     # print variations, into tests/pdf
    npm run samples       # sample PDFs, Letter and A4, into tests/pdf (not committed)
    npm run test:firefox  # needs FIREFOX_DIR with firefox and geckodriver
    npm run test:webkit   # needs WebKitWebDriver and the WebKitGTK MiniBrowser (Linux)

Every amount, name and place in the tests and samples is invented. Keep it that way: see "Transaction and client confidentiality" in `CONTENT-STANDARDS.md`.

Expected values in `tests/vectors.json` come from `tests/make-vectors.py`, a separate Python program using exact fractions, so the calculator is not checked against itself. `tests/loan-vectors.json` comes from `tests/make-loan-vectors.py` in the same way. WebKitGTK shares Safari's engine but is not Safari. Before a major release, also check a real iPhone, a real Android phone, Safari and Edge, including their print dialogs.

## Header and menu

Header styles live in `tools/site-nav.css`. After editing, run `python3 tools/apply-site-nav.py` from the repository root to write them into every page. New pages need the same step. The compact menu applies below 1,240 pixels.

## Adding a calculator

1. Put the formulas in a pure function that takes and returns exact values, in `finance-loans` (new version) or a new module, and test it in Node against values from a separate program.
2. Write one page script that describes its fields, rules and results to `finance-form`.
3. Write the page so that the formulas, worked example and limits are in the HTML and readable without JavaScript. Examples are labeled hypothetical, and their figures come from the tested library.
4. Run `tools/apply-site-nav.py` and `tools/apply-site-fonts.py`.
5. Add it to `financial-calculators.html`, `sitemap.xml`, `llms.txt` and the category list in `analytics.js`, and link it from related service pages and articles.
6. Add it to `tests/browser/financial-tools.test.js`, then run all tests.

Structured data on calculator pages: WebPage, WebApplication and BreadcrumbList. No ratings or reviews. Name a reviewer only if that person has reviewed the page.
