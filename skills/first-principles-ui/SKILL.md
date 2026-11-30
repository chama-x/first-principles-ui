---
name: first-principles-ui
description: Load for any task that builds, styles, or redesigns user-facing UI: web pages, landing pages, consumer flows, dashboards, forms, app screens, components, or mobile layouts. Use even when the user never mentions design.
---

# First-Principles UI

Build UI that passes 56 measurable laws (contrast, hierarchy, density, typography, ergonomics, motion), then prove it with the verifier. Full lessons and thresholds: https://chama-x.github.io/first-principles-ui-docs/ · law table: `docs/LAWS.md`.

If the project already has a design system (theme tokens, Tailwind config, component library), use its tokens and apply **Part 2** and **Part 3**. Otherwise make the 3 decisions in **Part 1** first.

## Part 1: Decide (3 short lines before coding)
1. **Rank 1 and Rank 2.** Pick the single element that gets the largest stage in the first viewport (product visual, live chart, primary metric) and put the main action beside or below it. Everything else is quiet Rank 3.
2. **Mood → `--hue` and `--r`.** Warm/consumer: `--r: 14px`, hue 40–90 or 145–180. SaaS: `--r: 10px`, hue 215–265. Dense data/dev tool: `--r: 6px`, hue 220–250.
3. **Colour balance.** Default 80/15/5: calm `--bg`, soft `--s1` surfaces, vivid `--accent` only on the primary action and the one active exception (high-chroma fills ≤ 8% of the viewport). Editorial launch pages may flood one vivid colour with pure black/white ink (`data-mode="showcase"`, ≤ 22%).

## Part 2: Enforce

### Tokens (OKLCH)
```css
:root {
  --hue: 240; --accent-hue: 250; --r: 10px;
  --bg: oklch(.98 .005 var(--hue)); --s1: oklch(.95 .008 var(--hue)); --s2: oklch(.915 .012 var(--hue));
  --text: oklch(.16 .02 var(--hue)); --muted: oklch(.42 .018 var(--hue)); --line: oklch(.87 .01 var(--hue));
  --accent: oklch(.48 .16 var(--accent-hue)); --on-accent: oklch(.99 0 0); --danger: oklch(.52 .19 25);
  --ease: cubic-bezier(0.22, 1, 0.36, 1);
}
/* Dark: --bg .14/.015  --s1 .19/.02  --s2 .24/.022  --text .96/.01  --muted .88/.015  --line .28/.015  --accent .78/.14  --on-accent .14/.02 */
```

### The laws that matter most (verifier ids in brackets)
- **Colour & contrast:** body text APCA |Lc| ≥ 75 and WCAG ≥ 4.5:1; ≥ 24px text Lc ≥ 45 / 3:1 [`apca-contrast`, `wcag-contrast`]. No surface > 2400px² above C 0.22 (light) / 0.195 (dark) [`hk-luminance-surge`]. Dark-mode pills get a 1px border [`pill-boundary-saliency`].
- **Layout:** one dominant card per group: top two ≥ 48% of the area, largest ≥ 1.12× the third [`zipf-hierarchy`]; bento anchor ≥ 35% and every grid row closes [`bento-anchor`, `modulo-zero-grid`]. Cards ≥ 145px at 680px and 390px; size grids from the container [`mobile-card-crush`, `container-query-mismatch`]. Zero horizontal scroll [`horizontal-overflow`]. No text collisions, no bleeding labels, ellipsis only on block + `overflow: hidden` + `nowrap` [`text-ink-collision`, `uncontained-ink-bleed`, `inline-truncate-noop`]. Dialogs centred at 45% of viewport height [`flow-optical-center`].
- **Information:** ≤ 4 atoms on a compact card (label + figure + delta), ≤ 9 on the anchor [`card-density`]. No identical badge, icon or "Learn more →" on more than 25% of siblings [`repeated-garnish`]. No "Active"/"Current" badge beside a heading [`heading-tautology`]. ≤ 6 items in the primary nav [`nav-choice`]. ≤ 5 controls per fieldset [`fieldset-overload`]. No helper text that restates the label, no "Please note"/"Don't worry" filler [`zero-bit-copy`].
- **Type & data:** ≤ 3 families; adjacent sizes ≥ 1.12× apart (14/16/18/24/32/48, never 13 next to 14) [`font-family-bloat`, `font-scale-ratio`]. Headings ≥ 34px at `letter-spacing ≤ -0.025em` [`display-tracking`]. Prose ≤ 65ch [`prose-measure`]. Numeric `<td>`: `tabular-nums` + right-aligned, no vertical borders, ≥ 12px between cell text, tables wrapped in `.table-scroll` or `table-layout: fixed` [`tabular-nums`, `table-vertical-borders`, `bouma-crowding`, `table-layout-stability`]. Inputs ≥ 16px [`ios-input-zoom`]. Sentence case on ≥ 14px controls; `…` not `...`; no decorative emoji [`orthography`].
- **Interaction & motion:** one boundary cue per box: hairline border *or* soft shadow [`boundary-exclusivity`]. Nested radius = outer − padding [`concentric-radius`]. Card padding ≥ 1.35× its gap [`gestalt-proximity`]. Buttons ≥ 36×36 (44 on touch-first screens; 28 in toolbars/tables) [`target-size`]. Heading ↔ control gap ≥ 14px [`header-collision`]. Transitions: `transform`/`opacity` only, ≤ 400ms, `var(--ease)`, never `all` or `linear` [`transition-*`, `linear-easing`]. Hover effects inside `@media (hover: hover) and (pointer: fine)`; `100dvh`, not `100vh` [`hover-capability-gate`]. Overlays animate with transitions, not `@keyframes`, from scale ≥ 0.95 [`spring-interruptibility`]. Command palettes open instantly [`high-freq-motion`].
- **Charts (`[data-viz]`):** bars start at zero, bubbles scale area (r ∝ √v), labels never overlap or clip, ≤ 5 coloured series, one y-axis, marks ≥ 3:1, palettes distinct under deuteranopia.

### Subtractive razor
Never stack `icon + eyebrow + number + trend pill + subtitle + "Details →"` in one card. Never nest a bordered box in a bordered box. Never add unrequested bells, fake search bars, or helper sentences under self-explanatory headings. Keep every requested field, filter and column.

## Part 3: Verify, fix once, stop
```bash
node scripts/lint.mjs <files>                      # zero-dep static pass (JSX/HTML/Vue/Svelte)
node scripts/verify.mjs <url|file.html>            # 56 laws at 1280x800, 680x900, 390x844 (compact agent output)
node scripts/verify.mjs <url> --changed --only <laws from the "next:" line>   # re-run: only fixed/new/still
node scripts/verify.mjs --explain <law>            # threshold, escape hatch, docs for one law
```
The verifier needs Playwright (`npm i -D playwright && npx playwright install chromium`). Line 1 is the verdict; each `[E]`/`[W]` line gives the law, threshold and fix, and each indented line a selector, the measured value and viewports (`docs/OUTPUT.md`). Fix every `[E]` in **one edit pass**, re-run once with the printed `next:` command, then stop. Heuristic laws can misfire; use the escape hatch listed in `docs/LAWS.md` (e.g. `data-catalog` for a real product catalogue) rather than distorting the design.
