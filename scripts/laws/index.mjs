// Law manifest: every rule from the First Principles UI registry (56 laws) plus non-law guidance.
// Regenerate docs/LAWS.md with: node scripts/gen-laws-doc.mjs

import * as L0 from './chroma-budget.mjs';
import * as L1 from './apca-contrast.mjs';
import * as L2 from './pill-boundary-saliency.mjs';
import * as L3 from './wcag-contrast.mjs';
import * as L4 from './hk-luminance-surge.mjs';
import * as L5 from './mark-luminance-contrast.mjs';
import * as L6 from './cvd-palette-separability.mjs';
import * as L7 from './zipf-hierarchy.mjs';
import * as L8 from './modulo-zero-grid.mjs';
import * as L9 from './flow-optical-center.mjs';
import * as L10 from './bento-anchor.mjs';
import * as L11 from './mobile-table-crush.mjs';
import * as L12 from './cls-instability.mjs';
import * as L13 from './container-query-mismatch.mjs';
import * as L14 from './mobile-card-crush.mjs';
import * as L15 from './horizontal-overflow.mjs';
import * as L16 from './inline-truncate-noop.mjs';
import * as L17 from './text-ink-collision.mjs';
import * as L18 from './uncontained-ink-bleed.mjs';
import * as L19 from './log-bar-distortion.mjs';
import * as L20 from './truncated-bar-baseline.mjs';
import * as L21 from './bubble-radius-squaring.mjs';
import * as L22 from './viz-label-collision.mjs';
import * as L23 from './stress-data-containment.mjs';
import * as L24 from './fieldset-overload.mjs';
import * as L25 from './card-density.mjs';
import * as L26 from './repeated-garnish.mjs';
import * as L27 from './heading-tautology.mjs';
import * as L28 from './nav-choice.mjs';
import * as L29 from './spaghetti-series.mjs';
import * as L30 from './dual-axis-ambiguity.mjs';
import * as L31 from './zero-bit-copy.mjs';
import * as L32 from './font-family-bloat.mjs';
import * as L33 from './font-scale-ratio.mjs';
import * as L34 from './display-tracking.mjs';
import * as L35 from './standalone-num-align.mjs';
import * as L36 from './table-layout-stability.mjs';
import * as L37 from './tabular-nums.mjs';
import * as L38 from './ios-input-zoom.mjs';
import * as L39 from './bouma-crowding.mjs';
import * as L40 from './orthography.mjs';
import * as L41 from './boundary-exclusivity.mjs';
import * as L42 from './concentric-radius.mjs';
import * as L43 from './header-collision.mjs';
import * as L44 from './alignment-rails.mjs';
import * as L45 from './gestalt-proximity.mjs';
import * as L46 from './target-size.mjs';
import * as L47 from './prose-measure.mjs';
import * as L48 from './transition-duration.mjs';
import * as L49 from './transition-all.mjs';
import * as L50 from './linear-easing.mjs';
import * as L51 from './table-vertical-borders.mjs';
import * as L52 from './hover-capability-gate.mjs';
import * as L53 from './high-freq-motion.mjs';
import * as L54 from './spring-interruptibility.mjs';
import * as L55 from './flip-continuity.mjs';

export const DOCS_BASE = "https://chama-x.github.io/first-principles-ui-docs";

export const LAWS = [L0, L1, L2, L3, L4, L5, L6, L7, L8, L9, L10, L11, L12, L13, L14, L15, L16, L17, L18, L19, L20, L21, L22, L23, L24, L25, L26, L27, L28, L29, L30, L31, L32, L33, L34, L35, L36, L37, L38, L39, L40, L41, L42, L43, L44, L45, L46, L47, L48, L49, L50, L51, L52, L53, L54, L55].map((m) => ({ ...m, docs: `${DOCS_BASE}/${m.docsSlug}` }));

export { GUIDANCE } from './guidance.mjs';

export function selectLaws(only) {
  if (!only || !only.length) return LAWS;
  const want = new Set(only.map((s) => s.trim().toLowerCase()).filter(Boolean));
  const catKeys = (c) => {
    const lc = c.toLowerCase();
    const slug = lc.replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return [lc, slug, lc.split(/[\s&]+/)[0]];
  };
  const keys = (l) => [l.id, l.ruleId.toLowerCase(), l.docsSlug, ...catKeys(l.category)];
  const picked = LAWS.filter((l) => keys(l).some((k) => want.has(k)));
  const known = new Set(LAWS.flatMap(keys));
  const unknown = [...want].filter((w) => !known.has(w));
  if (unknown.length) throw new Error(`Unknown law id(s) or category: ${unknown.join(", ")}`);
  return picked;
}
