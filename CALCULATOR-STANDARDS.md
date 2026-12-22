# Calculator standards (internal)

How The Medley Group's calculators are built, tested and maintained. This file is excluded from the published site.

## What is reusable

| File | Purpose | Reuse |
|---|---|---|
| `calculators/finance-core-1.0.0.js` | Currency list, amount and percentage entry rules, exact arithmetic, currency and percentage formatting | Every calculator. Works in the browser and in Node. |
| `calculators/finance-ui-1.0.0.js` | Searchable currency selector, amount and percentage fields with safe entry and error messages | Every calculator with a form. |
| `calculators/capital-stack-2.0.0.js` | Capital stack logic, chart and printed summary | This page only. Use its summary code as the pattern for the next one. |
| `.psum` and `@media print` styles in `capital-stack-calculator.html` | One-page Letter and A4 summary layout | Copy for the next calculator. Move to a shared file once two pages use it. |
| `tests/` | Automated tests and the sample PDF generator | Extend for each calculator. |

## Rules that must not change

1. **Money is exact.** Amounts are whole counts of one thousandth of a currency unit (BigInt). Ratios are fractions. Rounding happens only when a figure is displayed. Never use ordinary JavaScript numbers for money.
2. **Never alter what the user typed.** Refuse input that is unclear or beyond the limits and say why. Do not round, truncate or guess. `9.722` could mean 9,722 or 9.722, so the field asks.
3. **Limits.** Up to 999,999,999,999,999 units plus the currency's own decimals (0, 2 or 3). Percentages take four decimals and must be below 1,000.
4. **Changing currency relabels the project. It never converts.** Keep the statement and disclaimer that say so.
5. **Nothing the user enters leaves the browser.** No amounts, percentages, project names or locations in analytics, page title, address, storage, cookies or requests. `tests/browser/extras.test.js` checks this. Analytics receives event names, the currency code and the funding status only.
6. **Released script files are never edited.** Copy to a new version number and update the script tags in the page. Pages can stay cached for ten minutes, so an old page must keep finding the exact script it was written for. Leave old versions in place, including `capital-stack-calculator.js` and `mobile-nav.js`.
7. Listing a currency does not mean The Medley Group arranges financing in every country that uses it. Do not change the advertised coverage because the currency list changed.

## Maintaining the currency list

The source is ISO 4217 List One, published by SIX, the ISO 4217 Maintenance Agency. Check it twice a year, and whenever a country changes currency.

1. Download "List One (XML)": https://www.six-group.com/en/products-services/financial-information/data-standards.html
2. Run `node tools/update-currencies.mjs list-one.xml`. It reports added, removed and changed currencies.
3. If something relevant changed, run it again with `--write 1.0.1` (the next unused version). It creates a new core file and leaves the old one alone.
4. Check new names by hand. New currencies show the code only. Give one a symbol only if the symbol belongs to that currency alone.
5. Point the page and the tests at the new version, update the count in the page text if it changed, then run all tests.

Fund, metal, testing, accounting and settlement codes are excluded.

## Tests

Run from `tests/`. Needs Node 22 and Chrome (`CHROME_PATH` if it is not at `/usr/bin/google-chrome`).

    npm install
    npm test              # exact arithmetic, calculator, print and privacy, header on every page
    npm run samples       # sample PDFs, Letter and A4, into tests/pdf (not committed)
    npm run test:firefox  # needs FIREFOX_DIR with firefox and geckodriver
    npm run test:webkit   # needs WebKitWebDriver and the WebKitGTK MiniBrowser (Linux)

Expected values in `tests/vectors.json` come from `tests/make-vectors.py`, a separate Python program using exact fractions, so the calculator is not checked against itself. WebKitGTK shares Safari's engine but is not Safari. Before a major release, also check a real iPhone, a real Android phone, Safari and Edge, including their print dialogs.

## Header and menu

Header styles live in `tools/site-nav.css`. After editing, run `python3 tools/apply-site-nav.py` from the repository root to write them into every page. New pages need the same step. The compact menu applies below 1,240 pixels.

## Adding calculators (recommended approach)

For DSCR, interest reserve, development profitability and loan payments:

- One page and one versioned page script per calculator, both built on `finance-core` and `finance-ui`. Keep plain JavaScript with no build step.
- Put each calculator's formulas in a pure function that takes exact values and returns exact values, separate from the page, so it can be tested in Node.
- DSCR and development profitability are ratios and sums, which the core already handles exactly.
- Loan payments and interest reserves need powers of a periodic rate. Add a `finance-loans` module that calculates with extra digits, rounds each payment to the currency's smallest unit, and settles the difference in the final payment, as lenders do. State the day-count and rounding convention on the page.
- When the second calculator is built, move the print layout into a shared `finance-print` script and stylesheet. Doing it earlier would mean guessing what they have in common.
