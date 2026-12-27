# YOUSEF.DOORS

Bilingual (Hebrew / Arabic) marketing site and door catalogue for Yousef Doors.
Live at https://seafan1900-ctrl.github.io/YOUSEF.DOORS/ (GitHub Pages, public repo).

## Tech stack

- One static page: plain HTML, CSS and JavaScript, all inline in `index.html`. No framework, dependencies or build step.
- PWA: `manifest.json` and a service worker, `sw.js`.
- Google Fonts: Heebo / Frank Ruhl Libre (Hebrew), Cairo / Amiri (Arabic).

## Structure

- `index.html`: styles in `<head>`, then the page sections, then the main script (`series`, `doors`, `labels`, gallery, lightbox, menu, install bar)
- `img/door/`: entrance door photos, named by lowercase model number
- `img/p/`: interior door photos
- `video/`: site videos
- `icons/`: favicon and app icons
- `sitemap.xml`

## Running

- Local: `python3 -m http.server 8000`, then open http://localhost:8000
- Build: none. Tests: none; check changes in the browser, in both languages and at mobile width.

## Conventions

- Every visible text needs both languages: `<span data-ar>…</span><span data-he>…</span>`. Hebrew is the default; both are RTL.
- A door is one entry in `doors`: `img` (path under `img/`, no `.jpg`), `n` (model number) or `he` + `ar` names, `c` (a key of `labels`), `s` (index into `series`), optional `l:1` (adds the `life` class). Never reorder `series`.
- Colours and fonts come from the CSS variables in `:root`.
- `sw.js` serves images cache-first. When replacing a file under the same name, bump `CACHE` or returning visitors keep the old one.
- The phone / WhatsApp number is repeated across `index.html` (meta tags, JSON-LD, links, `WA`). Change every occurrence.

---

# Working Instructions

## Core Workflow

1. **Plan first.** Before writing any code, read relevant files, think through the problem, and write a plan to `tasks/todo.md` with checkable items.
2. **Check in before starting.** Present the plan to me for verification before writing any code. Never assume — always confirm.
3. **Work the checklist.** Execute todo items one at a time, checking them off as completed.
4. **Narrate progress.** Give a high-level explanation of each change as you make it. Don't go silent.
5. **Simplicity above all.** Every change should be as small and simple as possible. Touch as little code as possible.
6. **No laziness. No shortcuts.** Find root causes. No temporary fixes. No "quick hacks." You are a senior developer.
7. **Minimal blast radius.** Changes should only touch code relevant to the task. The goal is zero introduced bugs.
8. **Write a review.** After completing work, add a review section to `tasks/todo.md` summarizing what changed and anything I should know.
9. **Learn and log.** If something non-obvious was learned, log it to `.claude/learnings/` (see Learning System below).

---

## Principles

- **Verify before acting.** Always check what exists before proposing changes. Don't assume state.
- **Ask, don't guess.** If something is ambiguous, ask me. A 30-second question saves 30 minutes of wrong work.
- **One thing at a time.** Don't combine unrelated changes. Each commit, each PR, each task — one purpose.
- **No over-engineering.** Don't add abstractions, helpers, or features beyond what the task requires. Three similar lines are better than a premature abstraction.
- **No unnecessary comments.** Only comment when the WHY is non-obvious. Well-named code documents itself.
- **Security first.** Never introduce vulnerabilities. Validate at boundaries. Never commit secrets.

---

## Learning System

I maintain a learning log at `.claude/learnings/`. These are lessons from real bugs and discoveries.

### How It Works

- **Before starting work:** Check if any existing learnings in `.claude/learnings/` are relevant to the current task.
- **After completing work:** If you encountered a non-obvious bug, discovered a useful pattern, or learned something reusable — log it.

### Logging a Learning

Add to the appropriate file in `.claude/learnings/` (create if needed):

```
### Title (YYYY-MM)
**Problem:** What went wrong or was confusing.
**Fix:** The solution or correct approach.
**Source:** project-name
```

Categories: `general.md`, `frontend.md`, `backend.md`, `database.md`, `deployment.md`, `apis.md`, `git.md`, `styling.md`

Rules:
- Only log things that would save time if encountered again. No obvious stuff.
- Max 30 entries per file. When full, archive oldest to `archive.md`.
- Tell me what was logged: "Added learning about X to `.claude/learnings/<file>.md`"
