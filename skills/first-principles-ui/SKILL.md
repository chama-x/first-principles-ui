---
name: first-principles-ui
description: Load for any task that builds, styles, or redesigns user-facing UI: web pages, landing pages, consumer flows, dashboards, forms, app screens, components, or mobile layouts. Use even when the user never mentions design.
---

# First-Principles UI

If the project already has a design system (theme tokens, Tailwind config, component library), use its tokens and apply **Part 2** and **Part 3**. Otherwise, make the 3 decisions in **Part 1** and enforce **Part 2**.

## Part 1: Where to Adapt (Your Creative Judgment)
Before writing code, decide these 3 things in 3 short lines based on the user's task:
1. **Pick Rank 1 (The Hero) & Rank 2 (The Action):** Choose the single element that gets the largest visual stage in the first viewport—a product/photo canvas, a live interactive visual on a dashboard, or a primary metric readout—and place the main user action (booking card, control panel, or primary CTA) directly beside or below it. Everything else is **Rank 3** (quiet baseline).
2. **Match Mood to `--hue` and `--r` (Corner Radius):**
   - *Warm / Hospitality / Consumer:* soft corners (`--r: 14px`), warm or organic hues (`--hue: 40–90` or `145–180`).
   - *Modern Product / SaaS:* balanced corners (`--r: 10px`), clean neutral/cool hues (`--hue: 215–265`).
   - *Dense Data / Finance / Dev Tool:* crisp corners (`--r: 6px`), slate hues (`--hue: 220–250`).
3. **Choose the Color Balance:**
   - *Default (80 / 15 / 5):* 80% calm background (`--bg`), 15% soft card surfaces (`--s1`), 5% vivid `--accent` reserved strictly for the primary CTA and the single active/exception state.
   - *Bold Flood (Editorial / Launch only):* Vivid high-chroma background paired with 100% black or white ink and zero extra accent colors.

## Part 2: What to Enforce (Strict Code Mechanics)

### 1. Start with `:root` Tokens (Adjust `--hue`, `--accent-hue`, `--r`, or switch to Dark)
```css
:root {
  --hue: 240; --accent-hue: 250; --r: 10px;
  --bg: oklch(.98 .005 var(--hue)); --s1: oklch(.95 .008 var(--hue)); --s2: oklch(.915 .012 var(--hue));
  --text: oklch(.16 .02 var(--hue)); --muted: oklch(.45 .018 var(--hue)); --line: oklch(.87 .01 var(--hue));
  --accent: oklch(.48 .16 var(--accent-hue)); --on-accent: oklch(.99 0 0); --danger: oklch(.52 .19 25);
}
/* For Dark UI: --bg:oklch(.14 .015 var(--hue)); --s1:oklch(.19 .02 var(--hue)); --s2:oklch(.24 .022 var(--hue)); --text:oklch(.96 .01 var(--hue)); --muted:oklch(.70 .015 var(--hue)); --line:oklch(.28 .015 var(--hue)); --accent:oklch(.78 .14 var(--accent-hue)); --on-accent:oklch(.14 .02 var(--hue)); */
```

### 2. Five Layout & Density Rules (Always Comply)
- **Hero Dominance (`>= 2x`):** Give Rank 1 at least `2x` the grid span, height, or font size of Rank-2 blocks in the first viewport so the eye lands on it immediately on both desktop (`1280px`) and mobile (`390px`).
- **One Idea Per Card (No Card Soup):** Never build a grid of identical cards that each stack an icon + heading + paragraph. In multi-card or Bento grids:
  1. Give one lead card a `2x` column or row span.
  2. Put at most **2 elements** inside compact stat/feature tiles (1 visual, gauge, or large number + 1 label of 2–6 words).
  3. Vary surface contrast: mix quiet `--s1` tiles with 1–2 dark/inverted or media-filled tiles.
- **Space Over Borders (`>= 2x` Gap Ratio):** Make outer gaps between sections (`32px–64px`) at least `2x` larger than inner gaps between cards (`12px–16px`). Separate cards using `--s1` background contrast on `--bg`—never nest a bordered box inside a bordered box.
- **Task Discipline:** Keep all required user fields, filters, and table columns intact. Never invent unrequested sub-apps or filler widgets, and never draw crude hand-coded `<svg>` cartoons for physical subjects.
- **Ergonomic Floor:** Apply `font-variant-numeric: tabular-nums` to all numbers/tables; set `min-height: 44px` and `font-size: max(16px, 1em)` on all inputs and buttons; maintain `>= 4.5:1` text contrast; ensure zero horizontal scroll at `390px` width.

### 3. Anti-Clutter Subtractive Razor (Prevent RLHF Over-Serving)
- **Max 3 Atoms Per Compact Card:** A stat card or Bento tile holds at most **2–3 elements** (e.g., `Big Number + 2–5 Word Label`, or `Visual + Label`). Never stack `[Icon + Eyebrow + Number + Trend Pill + Subtitle + "Details →"]` in the same card.
- **Max 1 Container Layer:** Never nest a bordered or shaded box inside another bordered or shaded card (`BoxDepth <= 2`).
- **Zero Repeated Garnish:** Never attach decorative `<svg>` icon tiles, colored status/trend pills, or `"Learn more →"` links to every sibling card or table row. Keep normal items plain (`--muted`) and highlight only **1 active exception**.
- **Zero Unrequested Chrome:** Never add unprompted notification bells, fake search bars, or explanatory helper sentences under self-explanatory headings.

## Part 3: One-Pass Check
Inspect the rendered UI at `1280x800` and `390x844` (or run `node check-ui-ratios.mjs <url-or-file>` if present). If Rank 1 does not dominate at first glance, if cards look repetitive, or if mobile overflows, fix it in **one edit pass** by quieting Rank 2/3 or increasing Rank 1 space/scale, then stop.
