# Google Search Console verification

- [x] Add the `google-site-verification` meta tag to `<head>` in `index.html`
- [x] Publish to `main`

## Review

One line added to `index.html`; nothing visible changes. Keep the tag: Google re-checks it periodically.

# Inspiration section title

- [x] Replace the "real homes" title in `#inspo` in both languages
- [x] Publish to `main`

## Review

The section's four photos come from the catalogue, so the title no longer presents them as our installations. Video and photos unchanged.

# Klil cutting calculator (awaiting approval)

Goal: enter window/door sizes, get a cut list per Klil profile and a bar layout with the least waste.
Approach: standalone `cut.html`, separate from the marketing page and not linked from it. No dependencies; data stays in the browser.

- [ ] Get from Yousef: first Klil series, its cut deductions, stock bar length, blade kerf
- [ ] Profiles screen: profile number, colour, bar length, piece formula (width/height minus deduction, count, angle)
- [ ] Order screen: series, width, height, quantity, plus free-form pieces
- [ ] Optimiser: group by profile and colour, use saved offcuts first, account for kerf and end trim
- [ ] Results: bars to buy, layout per bar, waste %, reusable offcuts, print view
- [ ] Backup: export / import data as a file
- [ ] Check: every piece placed once, no bar overfilled, compare with a real past order; both languages, mobile width, offline
