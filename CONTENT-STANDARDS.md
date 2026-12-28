# The Medley Group: Internal Content Standards

Internal reference for anyone (or any AI assistant) editing themedleygroup.net.
Not public-facing, not linked from the site, and excluded from sitemap.xml.

## Four approved business credibility statements

Use these consistently across visible content, metadata, structured data, and llms.txt. Do not alter the figures or add others.

1. $10M–$400M+ Commercial Real Estate Debt & Equity Financing
2. 100+ Years of Combined Industry Experience
3. 50+ Lending Partners
4. All 50 U.S. States. The Caribbean & Europe

## Experience terminology (permanent)

Approved wording: **100+ Years of Combined Industry Experience**

- Stat cards, banners, short-form: 100+ Years of Combined Industry Experience
- Narrative: 100+ years of combined industry experience across our team's professional careers.
- Full sentence: Our team brings more than 100 years of combined industry experience.

This describes the combined professional experience of the whole team across their careers. It must never imply that The Medley Group itself has operated for more than 100 years.

Do NOT use: "collective industry experience", "collective experience", "collective expertise", "combined expertise", or any similar variant.

## Performance claims

Publish no success, closing, approval or funding rate, and no other performance percentage, in any form: visible copy, page titles, meta descriptions, social tags, structured data, llms.txt, accessibility labels or HTML comments. The four statements above are the only approved credibility figures. A new one needs written support and Fred's approval first.

## Transaction and client confidentiality (permanent)

1. **Never use figures from an actual or prospective client transaction** in anything public without Fred's explicit authorization for that use. This covers pages, code, comments, error messages, placeholders, automated tests, test data, sample reports, screenshots, file names and commit messages. It includes amounts, ratios or gaps worked out from those figures, and a real structure with the numbers slightly changed.
2. **Use invented figures and generic names.** Label examples as hypothetical. Do not pair an example with a city, country or property type that could point to a real project.
3. **Figures supplied in an assignment may be real.** If the source is not stated, ask before using them.
4. **Client names, companies, quotes and transaction amounts** appear only with the client's permission and Fred's approval. A case study needs documents that support each figure.
5. If a real figure is found, replace it everywhere, including older script versions still being served, and tell Fred privately. Do not describe it in a commit message or in this file.

## Voice and editorial standards (permanent)

These apply to every article, case study, calculator page and piece written for an outside publication.

1. **Answer the title's main question in the first two sentences.**
2. **Write in Fred Medley's own voice:** how he would explain a financing situation to a developer or investor in conversation. Include practical financial insight, and plain "parking lot" commentary where it fits.
3. **No recognizable AI writing patterns,** generic language or unnecessary promotion. **Never use em dashes** anywhere public: page text, titles, meta descriptions, structured data, calculators, printed summaries, alt text or code comments, including encoded forms. Use the punctuation the sentence needs, or restructure it. Do not just swap in a hyphen. The one exception is an original client testimonial or third-party quotation, which is never altered. Run `node --test tests/em-dash.test.js` before publishing.
4. **Verify every calculation and factual claim** independently before publishing. Date any market figure.
5. **Include one natural link in the body to the calculator that fits best.** In outside publications, follow the publisher's rules.
6. **Improve, do not rewrite.** Keep good content, published URLs, original publication dates and useful links. Change a modification date only when the content changes.
7. **Byline:** Fred Medley, Founder & CEO, The Medley Group, linked to about.html, where the attribution is accurate.
8. **Case studies:** describe the firm's role exactly. Never invent obstacles, rates, lender names, timelines, conversations or outcomes. Each one needs Fred's approval before it is published.
9. **Legal and licensing statements** need the primary source and Fred's approval of the exact wording.

## Search and AI visibility (permanent)

Traditional SEO and visibility in AI search are permanent considerations in everything published on themedleygroup.net. Every new or substantially changed page must meet this list before it goes live.

1. **Answer first.** On every article and calculator page, the first two sentences directly answer the main question asked or implied by the title, in about 40 to 60 words. Each main section also opens with its answer.
2. **Readable without JavaScript.** Text, formulas, worked examples, assumptions and limitations are in the page HTML. No text is hidden from people and shown only to search engines or AI tools.
3. **One clear purpose.** A unique title, meta description, H1 and canonical URL. Published URLs do not change without a redirect plan and Fred's approval.
4. **Structured data that matches the page.** Use only supported types that apply. No invented ratings, reviews, credentials or experimental markup.
5. **Contextual internal links.** Link from and to related service pages, articles and calculators, on words that read naturally. Articles, case studies and underwriting analyses link to the calculator that fits the topic, where one does. The same applies to work offered to outside publications, within their rules.
6. **Images.** Photographs of people and service must be genuine. A photo beside a transaction either shows the actual property, with permission, or carries the caption "Illustrative property image." Alt text describes what the photo shows, not the deal.
7. **Primary sources.** Support factual and regulatory statements with the original source, checked on the day of writing.
8. **Sitemap and llms.txt.** Add new pages. Change a sitemap date only when the content really changed. Keep llms.txt in its Markdown structure.
9. **Crawler access.** Do not change crawler permissions in robots.txt, or add noindex or snippet limits, without Fred's approval. Keep its comments accurate: search crawlers (OAI-SearchBot, Claude-SearchBot, PerplexityBot) and training crawlers (GPTBot, ClaudeBot) do different jobs.
10. **No keyword stuffing,** and no promise that a change will produce rankings, AI citations or inquiries. Report what was implemented separately from what it may achieve.

When measuring, compare equal periods and keep these separate: organic search impressions, AI mentions, referral visits and qualified financing inquiries.

## Reviewer credit

"Reviewed by Fred Medley, Founder & CEO", with a date and a link to about.html, may appear only on a page he has personally reviewed. The date is the date of his review. It changes only when he reviews again, not when the page is edited. The visible text and the structured data (`reviewedBy`, `lastReviewed`) must match. Add no licenses, designations or credentials that are not on about.html. If a financial method on a reviewed page changes, ask him to review it before publishing.

As of 2026-12-25 it applies to the capital stack, mezzanine, loan payment and DSCR calculators.

## Guardrails

- Add no unsupported performance statistics, financing guarantees, or additional numerical claims.
- Preserve answer-first editorial style, professional tone, and boutique, relationship-driven positioning.
- Keep structured data valid and consistent with the visible content on the same page.
- Geographic coverage (United States, the Caribbean, Europe) must not imply physical offices, licenses, or completed transactions in every country. Individual transactions remain subject to lender criteria, jurisdictional requirements, underwriting, and capital availability.
- No em dashes and no keyword stuffing.

Last updated: 2026-12-27

## Case studies and completed transactions

- The "Commercial Real Estate Financing Case Studies & Completed Transactions" section on `projects.html` lists published case studies. Add a transaction only when its page is finished, verified and approved by Fred. Never publish an empty or placeholder transaction page.
- Use only figures and facts Fred has confirmed and the client has permitted. Don't supply missing rates, lender names, timelines, obstacles or conversations.
- Each case study links in its body to the service page, article and calculator that fit, and those pages link back to it. Add it to `sitemap.xml` and `llms.txt`.
- Case studies appear on this site first. An article for an outside publication is written separately and is never a copy.
