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

# Split the gallery into entrance and interior doors

- [x] Split `#gallery` into two titled blocks: entrance doors (308, not polymer) and interior polymer doors (50)
- [x] Keep the style filters (HPL, aluminium, laser, windows, classic) in the entrance block only; drop the "interior" filter
- [x] Show the first 12 entrance doors with a "show all" button, so the interior block is reachable
- [x] Point the "interior models" button at the interior block; collection cards keep opening their filter
- [x] Correct the HPL card text that says entrance doors are made of polymer
- [x] Check in the browser: both languages, desktop and mobile, filters, links, lightbox
- [ ] Publish to `main` (waiting for the owner)

## Review

`#gallery` now holds the 308 entrance doors and the new `#interior` section holds the 50 polymer doors. Both use `renderGrid`, and the split comes from the existing `c:"interior"` value, so new doors land in the right section by themselves. Choosing a filter collapses the list back to 12. The entrance door material is not stated anywhere, because the owner has not specified it.
