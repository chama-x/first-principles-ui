---
name: first-principles-ui
description: Universal design restraint, focal gravity, and anti-slop principles. Teaches human visual hierarchy, breathing room, and intentional craft without rigid layout archetypes.
---

# First-Principles UI Design Mandate

AI models default to cluttered, noisy screens or flat grids of identical boxes.
Design with human restraint, visual hierarchy, and intentional breathing room on every screen.

---

## 1. Core Visual Principles

1. **Focal Gravity & Sub-Second Recognition:**
   Every screen must communicate its subject and purpose in under one second. The viewer must consciously and subconsciously recognize what the screen is through an authoritative display title on the canvas paired with an authentic, uncompromised centerpiece. Reject artificial, stylized, or ambiguous 80%-looking approximations that fail the reality test—represent the subject in its genuine, complete, uncropped form. Respect spatial sovereignty: every primary element requires its own dedicated spatial boundary, free from colliding overlays or occluding layers. Secondary controls and metadata must remain visually quiet and subordinate.

2. **Viewport Harmony & Composition:**
   Compose for the screen as a complete frame. The primary subject and its core action must feel intentional and grounded within the initial viewport, never awkwardly cut in half by the fold or adrift in disconnected voids.

3. **Whitespace as Structure (Canvas Over Cards):**
   Let content breathe on the open canvas. Use whitespace and typography to separate groups before reaching for bordered boxes, background cards, or dividing lines. Use a container only when an element represents a discrete, interactive physical unit.

4. **Information Restraint & Calm Subordination:**
   Show only what the user needs for the immediate task. Secondary settings, deep specifications, and extended forms belong in triggered drawers or modals, keeping the main view serene and confident.

5. **Aesthetic & Typographic Integrity (Legibility & Contrast):**
   Avoid cliché AI aesthetics: ban synthetic cream/terracotta defaults, fake glow orbs, decorative badge inflation, and italicized display headings. Ensure uncompromising legibility: all text and interactive controls must maintain definitive contrast against their immediate substrate across all surface transitions, sized comfortably for human visual acuity, with tabular alignment for numbers and metrics.

6. **Effort in Craft, Not Clutter (Single-Screen Discipline):**
   High-quality design is subtractive. Channel deep effort into perfecting typography, precise spatial balance, micro-interaction states, and visual focal weight—never into appending unrequested modules, redundant widgets, or decorative borders.
   - **Stop at the Core Feature:** Solve the prompt completely within the initial screen frame. Unless multi-section scrolling or long-form reading is explicitly requested, fit the entire experience within a single 100vh viewport (`1440×900px`) with zero vertical page scroll. Never append unprompted secondary modules (e.g. route directories, checklists, or feature grids) below the fold.
   - **No Outer Container Wrappers:** Never wrap the entire viewport stage or multi-column layout in an outer bordered card container. The bare background canvas itself is the ground.
   - **Single Interaction Pattern:** Never build duplicate controls for the same user intent (e.g. adjacent preset pill buttons right next to an interactive timeline scrubber). One decisive control suffices.

---

## 2. Assembly Flow

- **Step 1: Ground & Accent:** Inspect existing project tokens/components first, then establish a clean neutral canvas ground and a single purposeful action accent.
- **Step 2: Minimal Navigation:** Keep the header quiet (Brand mark, optional context/search, primary action). Max 3 items. Never substitute the header for the primary canvas title.
- **Step 3: Define Intentional Hierarchy:** Before writing markup, clearly decide:
  - *What is the authoritative canvas title and core purpose?*
  - *What is the single authentic centerpiece, and how does it command primary visual scale without being shrunken or cropped?*
  - *What is the single primary user action?*
- **Step 4: Subtractive Polish:** Remove any decorative pill badge, unwired icon/chrome, outer container wrapper, duplicate control, redundant border, fake metric, or unprompted below-the-fold section that does not directly serve the core user action.
