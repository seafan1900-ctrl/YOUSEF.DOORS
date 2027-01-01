# Styling Learnings

### `hidden` has no effect on `.btn` (2027-01)
**Problem:** `.btn` sets `display:inline-flex`, which overrides the browser's `[hidden]` rule, so a button with `hidden` stays visible.
**Fix:** Add an explicit `[hidden]{display:none}` rule for that button, as `.film-play` and `.gal-more` do.
**Source:** YOUSEF.DOORS
