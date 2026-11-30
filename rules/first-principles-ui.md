---
trigger: always_on
description: Mandatory UI quality rules from First Principles UI. Load the skill, follow the 56 measurable laws, and verify before finishing.
---
# UI Design & Quality Mandate

When building or modifying any UI, load `.agents/skills/first-principles-ui/SKILL.md` (or the global `first-principles-ui` skill). Lessons and thresholds: https://chama-x.github.io/first-principles-ui-docs/

- **One focal point:** no flat grids of equal cards. In any card group the top two hold ≥ 48% of the area and the largest is ≥ 1.12× the third; bento anchors hold ≥ 35% and rows close with no orphan slots.
- **Readable colour:** body text APCA |Lc| ≥ 75 and WCAG ≥ 4.5:1. Vivid accent only on the primary action (high-chroma fills ≤ 8% of the viewport).
- **Subtract:** ≤ 4 atoms per compact card; no badge, icon or "Learn more" repeated on more than 25% of siblings; no "Active" badges beside headings; no filler helper text; ≤ 6 primary nav items; ≤ 5 controls per fieldset.
- **One boundary cue:** a hairline border or a soft shadow, never both; nested radius = outer − padding; card padding ≥ 1.35× its gap; whitespace instead of nested bordered boxes.
- **Type:** ≤ 3 families, sizes ≥ 1.12× apart, headings ≥ 34px tracked to ≤ -0.025em, prose ≤ 65ch, numeric table cells `tabular-nums` + right-aligned, inputs ≥ 16px.
- **Responsive:** cards ≥ 145px at 680px and 390px, zero horizontal scroll, no text collisions or broken ellipsis.
- **Ergonomics & motion:** buttons ≥ 36×36 (28 in toolbars); hover gated by `(hover: hover) and (pointer: fine)`; transitions on transform/opacity only, ≤ 400ms, eased, never `all` or `linear`; overlays use interruptible transitions.
- **Use standard primitives:** conventional, accessible buttons, inputs, dialogs and grids. Keep every requested field, filter and column.
- **Verify before you finish:** `node scripts/lint.mjs <files>` then `node scripts/verify.mjs <url|file>`; fix every `[E]` line in one pass, re-run once with the printed `next:` command (`--changed`), stop.
