# First-Principles UI: agent instructions

This repository ships UI design laws for coding agents, plus tools that measure them. When you build, style or refactor a user interface (in this repo's fixtures or in a project that installed this skill), follow `skills/first-principles-ui/SKILL.md`. The full lessons live at https://chama-x.github.io/first-principles-ui-docs/ and every law is listed in `docs/LAWS.md`.

## The laws in one screen
- **Colour & contrast:** APCA |Lc| ≥ 75 for body text, WCAG ≥ 4.5:1; high-chroma fills ≤ 8% of the viewport; no neon surfaces; bordered pills on dark surfaces.
- **Layout:** one dominant card per group (top two ≥ 48% of area); bento anchor ≥ 35%; grids close with no orphans; cards ≥ 145px at 680px and 390px; no horizontal scroll; no text collisions; working ellipsis; dialogs at 45% of viewport height.
- **Information:** ≤ 4 atoms per compact card; no repeated garnish; no tautological badges; ≤ 6 nav items; ≤ 5 controls per fieldset; no filler copy.
- **Type & data:** ≤ 3 families; sizes ≥ 1.12× apart; display tracking ≤ -0.025em; prose ≤ 65ch; tabular, right-aligned numeric cells; no vertical table borders; inputs ≥ 16px.
- **Interaction:** one boundary cue; concentric radii; padding ≥ 1.35× gap; targets ≥ 36px; transform/opacity transitions ≤ 400ms with easing; gated hover; interruptible overlays.

## Tools
| Command | What it does |
| --- | --- |
| `node scripts/lint.mjs [--json] <files>` | Zero-dependency static scan of HTML/JSX/TSX/Vue/Svelte for substrate defects and AI tells. |
| `node scripts/verify.mjs <url\|file> [--format agent\|json\|human] [--changed] [--max-violations N] [--viewports desktop,split,mobile] [--only id,...] [--fail-on error\|warn]` | Renders the page in Chromium at 1280x800, 680x900 and 390x844 and measures all 56 laws. Compact `agent` output by default off a TTY (see `docs/OUTPUT.md`); `--changed` reports only fixed/new/still since the last run. Exit 1 on violations. |
| `node scripts/verify.mjs --explain <law>` | One law's threshold, escape hatch and docs, without rendering. |
| `node scripts/verify.mjs --list` | Lists every law with its mode (verified/heuristic), severity and threshold. |
| `npm run benchmark` | Runs the verifier over `benchmarks/fixtures/*/{bad,good}.html` and rewrites `benchmarks/RESULTS.md`. |
| `npm test` | Linter tests plus a bad/good page per law. |
| `node scripts/check-ui-ratios.mjs <url\|file>` | Legacy hero-gravity and box-depth probe (kept for compatibility). |

The verifier needs Playwright: `npm install` then `npx playwright install chromium`.

## Working in this repo
1. Keep `scripts/lint.mjs` zero-dependency. Playwright stays an optional peer dependency.
2. One law per module in `scripts/laws/<id>.mjs`, exporting `id, ruleId, name, category, severity, mode, threshold, docsSlug, viewports` and `check(page, ctx)`. The check runs in the page through `page.evaluate`, uses the helpers in `scripts/lib/dom-helpers.js` (`window.__fpui`), and returns violations with `selector`, `measured`, `threshold` and `fix`.
3. Law ids, rule ids, names and thresholds mirror the registry on the docs `/rules` page. Change a threshold only when the docs change.
4. Adding or changing a law: add a bad/good case to `test/law-cases.mjs`, run `npm test`, run `npm run benchmark` (every good fixture must stay at zero violations), and regenerate `docs/LAWS.md` with `npm run docs:laws`.
5. Mark a law `heuristic` when deciding what to measure is a judgement call. Anything a static render cannot prove goes in `scripts/laws/guidance.mjs`, never into a fake check.
