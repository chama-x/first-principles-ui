# First-Principles UI

> Asymmetric focal gravity, OKLCH design tokens, and mechanical anti-clutter linters for AI coding agents.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Zero Dependencies](https://img.shields.io/badge/Linter%20Deps-Zero-success.svg)](./scripts/lint.mjs)
[![agentskills.io](https://img.shields.io/badge/Standard-agentskills.io-purple.svg)](https://agentskills.io)
[![AAIF AGENTS.md](https://img.shields.io/badge/Standard-AGENTS.md-brightgreen.svg)](https://agents.md)

---

## The Problem

AI coding assistants default to predictable, cluttered UI patterns ("AI slop"):
- **Card Soup:** Symmetric 3x3 grids where every card has identical weight, an SVG icon in a colored tile, an eyebrow, a number, a trend badge, and a "Learn more &rarr;" link.
- **Nested Box Inception:** Bordered cards nested inside bordered containers with uncalibrated padding.
- **Badge Explosions:** Every status, tag, or metric wrapped in a high-contrast pill badge.
- **Missing Focal Point:** No clear visual hierarchy; the user's eye wanders with no obvious primary action or hero element.

**First-Principles UI** enforces human-grade taste, asymmetric focal gravity, and strict subtractive razors through agent skills and deterministic validation tools.

---

## Core Principles

### 1. Asymmetric Focal Gravity
Reject flat grids of equal-weight cards. Establish one dominant **Centerpiece stage (Rank 1)** commanding 40%–50% of visual weight in the first viewport.
- **Hero Dominance (&ge; 2x):** Give Rank 1 at least 2x the grid span, height, or font size of Rank 2 blocks.
- **Action Proximity:** Place the primary user action (Rank 2) directly beside or below the hero stage.

### 2. The 80 / 15 / 5 Color Balance
- **80% Background (`--bg`):** Quiet canvas surface with subtle warmth or tint.
- **15% Surfaces (`--s1`, `--s2`):** Calm container backgrounds providing soft contrast without heavy borders.
- **5% Vivid Accent (`--accent`):** Reserved strictly for primary call-to-action buttons and active exception states.

```css
:root {
  --hue: 240; --accent-hue: 250; --r: 10px;
  --bg: oklch(.98 .005 var(--hue));
  --s1: oklch(.95 .008 var(--hue));
  --s2: oklch(.915 .012 var(--hue));
  --text: oklch(.16 .02 var(--hue));
  --muted: oklch(.45 .018 var(--hue));
  --line: oklch(.87 .01 var(--hue));
  --accent: oklch(.48 .16 var(--accent-hue));
  --on-accent: oklch(.99 0 0);
  --danger: oklch(.52 .19 25);
}
```

### 3. Anti-Clutter Subtractive Razor
- **Max 3 Atoms Per Card:** A stat card holds at most 2–3 elements (e.g., `Big Number + 2–5 Word Label`).
- **Max 1 Container Layer:** Never nest a bordered or shaded card inside another bordered container (`BoxDepth <= 2`).
- **Zero Decorative Badges:** Max 1 plain indicator per card/view. Never wrap plain metadata in pill chips.
- **Space Over Borders (&ge; 2x Gap Ratio):** Outer gaps between sections (`32px–64px`) must be at least 2x larger than inner gaps (`12px–16px`).
- **Max 3 Header Items:** Navigation bars strictly contain Brand (left), Search/Context (center), and Primary Action (right).

---

## Tooling Included

### 1. Zero-Dependency Static Linter (`scripts/lint.mjs`)
Scans TSX, JSX, and HTML files for visual defects, layout anti-patterns, nested container violations, and banned utility combinations.

```bash
node scripts/lint.mjs src/components/Hero.tsx src/pages/Index.tsx
```

### 2. Headless Playwright Ratio Detector (`scripts/check-ui-ratios.mjs`)
Launches headless Chromium, evaluates computed DOM bounding boxes across desktop (`1280x800`) and mobile (`390x844`), and calculates:
- First-viewport Hero Gravity Ratio (&ge; 2x requirement)
- Box nesting depth (`BoxDepth <= 2`)
- Pill/badge density per viewport
- Horizontal overflow detection on mobile (`390px`)

```bash
node scripts/check-ui-ratios.mjs http://localhost:5173
# Or run with JSON output for CI
node scripts/check-ui-ratios.mjs ./dist/index.html --json
```

### 3. Concrete Pattern Reference (`references/polish-and-craft.md`)
Visual and code walkthroughs comparing common AI failure modes with human-crafted alternatives across headers, Bento grids, typography, and interactive controls.

---

## Repository Structure

```text
first-principles-ui/
├── skills/
│   └── first-principles-ui/
│       └── SKILL.md            # Portable skill (agentskills.io spec)
├── rules/
│   └── first-principles-ui.md   # Antigravity & Gemini rule
├── scripts/
│   ├── lint.mjs                # Zero-dependency static code linter
│   ├── check-ui-ratios.mjs     # Playwright DOM gravity & clutter detector
│   └── scan-all-benchmarks.mjs # Multi-task benchmark verification script
├── references/
│   └── polish-and-craft.md     # In-depth bad vs good markup patterns
├── archive/                    # Historical snapshots and earlier revisions
├── AGENTS.md                   # AAIF agent instruction standard
└── package.json
```

---

## Usage with AI Coding Harnesses

### Google Antigravity & Gemini CLI
Copy `rules/first-principles-ui.md` to `~/.gemini/config/rules/first-principles-ui.md` or place `skills/first-principles-ui/` in your workspace `.agents/skills/`.

### Claude Code & Cursor
Place `skills/first-principles-ui/SKILL.md` into your `.agents/skills/first-principles-ui/` or configure your project's `AGENTS.md`.

---

## Contributing

1. Keep static checks zero-dependency in `scripts/lint.mjs`.
2. Ensure browser assertions in `scripts/check-ui-ratios.mjs` test both desktop (`1280x800`) and mobile (`390x844`).
3. Maintain documentation integrity.

---

## License

[MIT](./LICENSE) &copy; 2026 Chamath Thiwanka
