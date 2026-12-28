# General Learnings

Lessons that apply across projects and technologies.

<!-- Entries will be added here as you work -->

### Image stretched despite aspect-ratio (2026-12)
**Problem:** An `<img>` with `width`/`height` attributes ignored CSS `aspect-ratio`; the `height` attribute won and the photo was stretched. Scripted checks passed.
**Fix:** Set `img { height: auto }` in the base CSS, and look at screenshots, not only test results.
**Source:** yousef-web-builder
