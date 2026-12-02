# First Principles UI

> **Taste, as math.** 56 measurable UI laws for AI coding agents, plus a browser verifier that proves your interface obeys them.

[![CI](https://github.com/chama-x/first-principles-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/chama-x/first-principles-ui/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Laws](https://img.shields.io/badge/laws-56-black.svg)](./docs/LAWS.md)
[![Benchmarks](https://img.shields.io/badge/benchmarks-14%2F14-success.svg)](./benchmarks/RESULTS.md)
[![agentskills.io](https://img.shields.io/badge/standard-agentskills.io-purple.svg)](https://agentskills.io)

**[Lessons, demos & calculators →](https://chama-x.github.io/first-principles-ui-docs/)**

```bash
npx skills add chama-x/first-principles-ui
```

---

## Why

AI agents design by vibes, so they all ship the same page: a flat grid of identical cards, an icon tile, an eyebrow, a number, a trend pill and a "Learn more →" on every one, boxes nested in boxes, and no clear place for the eye to land.

Prompts that say "make it look premium" don't fix that. **Numbers do.** Every rule here is a threshold you can measure in a rendered page:

| Instead of… | First Principles UI says… |
| --- | --- |
| "Make the hero stand out" | Rank 1 owns ≥ 2× the area of Rank 2 (Zipf-Lorenz dominance) |
| "Use colour sparingly" | High-chroma fills (OKLCH C > 0.12) ≤ 8% of the viewport |
| "Make text readable" | APCA \|Lc\| ≥ 75 for body text, ≥ 60 for large text |
| "Don't clutter cards" | ≤ 3 atoms per compact card; no box nested in a box |
| "Keep it responsive" | Zero horizontal scroll and cards ≥ 145px at 1280, 680 and 390px |
| "Nice corners" | Nested radius: outer = inner + padding |
| "Smooth motion" | No `transition: all`, no layout-property animation, no motion on high-frequency actions |

## What the verifier tells you

It opens the page in Chromium at desktop (1280×800), split-pane (680×900) and mobile (390×844), and every violation comes back with the element, the measured value, the threshold and the fix:

```text
✖ error apca-contrast LAW_07_APCA_CONTRAST · Color & contrast · verified
  Readable text. threshold: |Lc| >= 75
  • main > div.grid > div.card:nth-of-type(1) > span.eyebrow "Revenue" [desktop]
    measured: Lc 49.8 at 13px/400
    fix: Darken the text (or lighten the surface) to reach Lc 75; use the step-11/12 text token.
```

That output is something an agent can act on in one pass, and something CI can fail on.

## The 56 laws

Five families, each linked to an interactive lesson. Full table with thresholds: **[docs/LAWS.md](./docs/LAWS.md)**.

- **Color & contrast (7):** APCA and WCAG contrast, OKLCH chroma budgets, Helmholtz-Kohlrausch luminance surge, dark-mode pill saliency, chart mark contrast, colour-blind-safe palettes.
- **Layout (17):** Zipf hierarchy, bento anchor ≥ 35% with modulo-zero span closure, optical centring, card and table crush, horizontal overflow, ink collisions, truncation, layout shift, honest chart baselines and bubble areas.
- **Information (8):** card density, repeated garnish, heading tautology, zero-bit copy, nav choice cap, fieldset chunking, spaghetti charts, dual axes.
- **Type & data (9):** font-scale ratio, font-family bloat, display tracking, tabular numerals, table layout stability, iOS input zoom, orthography.
- **Interaction (15):** target size, concentric radius, border/shadow exclusivity, alignment rails, proximity, prose measure, transition duration and easing, `transition: all`, hover capability gating, high-frequency motion, FLIP continuity.

Each law is labelled by how it is checked:

- **verified (37):** measured directly against the threshold.
- **heuristic (19):** the measurement is exact, but choosing what to measure (which box is a card, which text is a label) involves judgement.
- Behaviour that can't be read from a rendered page (gesture tracking, optimistic updates, spring physics) is written up as guidance and never reported as a violation.

## Install

### As an agent skill (Claude Code, Cursor, Codex, Gemini CLI, Antigravity)

```bash
npx skills add chama-x/first-principles-ui
```

Or copy `skills/first-principles-ui/` into your project's `.agents/skills/` (or `.claude/skills/`). For Antigravity / Gemini rules, copy `rules/first-principles-ui.md` into your rules folder. `AGENTS.md` works with any harness that reads it.

### As a CLI

```bash
git clone https://github.com/chama-x/first-principles-ui
cd first-principles-ui && npm install && npx playwright install chromium

node scripts/verify.mjs http://localhost:5173          # live dev server
node scripts/verify.mjs ./dist/index.html --json       # CI-friendly JSON (schema fpui-verify/1)
node scripts/verify.mjs page.html --changed            # only what you fixed / broke since the last run
node scripts/verify.mjs --explain target-size          # one law, no browser
node scripts/verify.mjs page.html --viewports mobile --only type
node scripts/verify.mjs --list                         # every law and threshold
```

| Flag | Meaning |
| --- | --- |
| `--format agent\|json\|human` | Output format. Default: compact `agent` off a TTY, `human` on one ([docs/OUTPUT.md](docs/OUTPUT.md)) |
| `--json` | Same as `--format json` (add `--pretty` to indent) |
| `--changed` | Report only the delta since the last run on this target: fixed, new, still |
| `--max-violations N` | Cap agent-format group lines (default 30, `0` = all) |
| `--explain <law>` | Print one law's threshold, basis, escape hatch and docs |
| `--viewports desktop,split,mobile` | Pick viewports (default: all three) |
| `--only <id\|LAW_id\|slug\|category>` | Run a subset of laws, e.g. `--only layout,target-size` |
| `--fail-on error\|warn` | Exit non-zero on errors only, or on warnings too (default) |

Exit codes: `0` pass, `1` violations, `2` usage or runtime error.

### As a GitHub Action (agent CI loop)

```yaml
- uses: actions/checkout@v4
- uses: chama-x/first-principles-ui@main   # pin a tag or sha for stability
  with:
    target: dist/index.html        # or an http(s) URL of a preview deploy
    fail-on: error                 # error | warn (default warn)
```

Inputs: `target`, `fail-on`, `only`, `viewports`, `max-violations`. The compact agent-format report is printed in the log and the job summary, so a coding agent reading the failed run gets the fix list directly.

### Static linter (zero dependencies)

A fast pre-render pass over TSX, JSX, HTML, Vue and Svelte for the most common tells: box-in-box nesting, flat `grid-cols-4`, missing `tabular-nums`, `overflow-x: hidden` on the root, tiny text, glow orbs, `transition: all`.

```bash
node scripts/lint.mjs src/**/*.tsx [--json]
```

It's a heuristic first pass. The verifier is the real gate.

## Benchmarks

14 fixture pairs, each a `bad.html` written the way AI-generated UI usually comes out and a `good.html` that fixes it: SaaS dashboard, pricing, settings form, landing hero, data table, bento grid, modal, mobile app screen, dark status board, charts, article, app header, command palette and KPI strip.

**14/14 pass.** Bad pages trip 243 violations; good pages trip 0 at every viewport, and every one of the 56 laws fires on at least one bad page. See **[benchmarks/RESULTS.md](./benchmarks/RESULTS.md)**, or run it yourself:

```bash
npm run benchmark
```

The fixtures were written alongside the checks, so treat them as regression tests rather than an independent score. Real sites will surface more heuristic warnings.

## How it fits with other skills

First Principles UI is a verification layer, so it pairs well with skills that set a visual direction:

- **Anthropic frontend-design** picks the aesthetic; this checks the result holds up.
- **Impeccable** gives you critique and polish commands; this adds perceptual measurements in a real browser.
- **Vercel web-design-guidelines** audits code against a checklist; this measures the rendered output.

## Repository layout

```text
skills/first-principles-ui/SKILL.md   portable agent skill (agentskills.io)
rules/first-principles-ui.md          Antigravity / Gemini rule
AGENTS.md                             AGENTS.md instructions
scripts/verify.mjs                    Playwright verifier (56 laws)
scripts/laws/                         one module per law
scripts/lint.mjs                      zero-dependency static linter
scripts/check-ui-ratios.mjs           v1 hero-gravity checker (kept for compatibility)
scripts/scan-all-benchmarks.mjs       benchmark runner
benchmarks/                           fixtures and RESULTS.md
docs/LAWS.md                          generated law table
references/polish-and-craft.md        bad-vs-good markup patterns
test/                                 node:test suite
```

## Contributing

- One law per module in `scripts/laws/`, with `id`, `threshold`, `docsSlug` and a `check()` that returns the selector, measured value and fix.
- Every new law needs a bad/good test page in `test/` and should fire on a benchmark fixture.
- Regenerate the law table with `npm run docs:laws`; CI checks it is current.
- Keep `scripts/lint.mjs` dependency-free.
- `npm test` must pass on Node 18, 20 and 22.

## License

[MIT](./LICENSE) © 2026 Chamath Thiwanka
