// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_01_ZIPF_HIERARCHY_FLATNESS: Requires the two largest top-level regions in <main> to account for at least 48% of total stage area (with top-3 scale differentiation >= 1.12x) so the page does not render as a flat grid of identical boxes.
export const id = "zipf-hierarchy";
export const ruleId = "LAW_01_ZIPF_HIERARCHY_FLATNESS";
export const name = "Give the page a focus";
export const plainName = "Top-Level Visual Hierarchy Contrast";
export const category = "Layout";
export const severity = "error";
export const mode = "heuristic";
export const provenance = "heuristic";
export const threshold = "Top-2 cards >= 48% of group area and largest/3rd-largest >= 1.12x";
export const rule = "Let the most important region be larger.";
export const rationale = "Requires the two largest top-level regions in <main> to account for at least 48% of total stage area (with top-3 scale differentiation >= 1.12x) so the page does not render as a flat grid of identical boxes.";
export const escapeHatch = "[data-catalog]";
export const docsSlug = "zipf-hierarchy";
export const viewports = ["desktop"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const { parent, cards } of H.cardGroups(3)) {
      if (parent.closest('[data-catalog], [data-variants], [role="grid"]')) continue;
      if (H.rowsOf(cards).every((r) => r.items.length === 1)) continue; // stacked list, not a grid
      const areas = cards.map((c) => { const r = c.getBoundingClientRect(); return r.width * r.height; }).sort((a, b) => b - a);
      const total = areas.reduce((a, b) => a + b, 0);
      const top2 = (areas[0] + areas[1]) / total;
      const diff = areas[0] / areas[2];
      if (top2 < 0.48 || diff < 1.12) out.push(H.v(parent, `top-2 share ${(top2 * 100).toFixed(0)}%, largest/3rd ${diff.toFixed(2)}x across ${cards.length} cards`,
        'Give one anchor card a 2-column (or 2-row) span or clearly larger scale; quiet the rest. Mark true catalogs with data-catalog.', '>= 48% and >= 1.12x'));
    }
    return out;
  }, { vp: ctx.viewport });
}
