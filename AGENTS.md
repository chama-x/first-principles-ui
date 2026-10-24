# First-Principles UI Design Guidelines

When building, styling, or refactoring user interfaces, adhere to the following principles:

## 1. Asymmetric Focal Gravity
- Reject flat grids of equal-weight cards. Establish one dominant Centerpiece stage (Rank 1) commanding 40%–50% of the first viewport.
- Hero Dominance (>= 2x): Rank 1 must have at least 2x the grid span, height, or typographic scale of Rank 2 blocks.

## 2. Token Architecture & Color Balance
- Always start with clean `:root` tokens using OKLCH.
- Apply the 80 / 15 / 5 balance: 80% calm background (`--bg`), 15% soft card surfaces (`--s1`), 5% vivid `--accent` reserved strictly for primary CTA and active exception states.

## 3. Anti-Clutter Subtractive Razor
- Max 3 Atoms Per Compact Card: Never stack `[Icon + Eyebrow + Number + Trend Pill + Subtitle + Details Link]` together.
- Max 1 Container Layer: Never nest a bordered or shaded card inside another bordered card (`BoxDepth <= 2`).
- Zero Decorative Badges: Max 1 plain indicator per card/view. Never wrap metadata in colored pill chips.
- Whitespace Over Borders: Separate sections with padding (`p-6` to `p-8`) rather than nested outline borders. Outer gaps (`32px–64px`) must be >= 2x inner gaps (`12px–16px`).
- Max 3 Header Items: Navigation bars contain strictly Brand (left), Search/Context (center), and Primary Action (right).

## 4. Mechanical Validation
- Run `node scripts/lint.mjs <file>` for fast AST/regex static checks on JSX/HTML files.
- Run `node scripts/check-ui-ratios.mjs <url-or-file>` to measure hero gravity ratios and viewport overflow across desktop (1280x800) and mobile (390x844).
