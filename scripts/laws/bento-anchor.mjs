// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_12_BENTO_ANCHOR: Requires the primary cell in a [data-bento] grid (>= 4 cells) to occupy at least 35% of the grid area.
export const id = "bento-anchor";
export const ruleId = "LAW_12_BENTO_ANCHOR";
export const name = "One clear anchor";
export const plainName = "Primary Cell Dominance in Bento Grids";
export const category = "Layout";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "Primary cell of a [data-bento] grid (>= 4 cells) >= 35% of cell area";
export const rule = "Give the main card more room.";
export const rationale = "Requires the primary cell in a [data-bento] grid (>= 4 cells) to occupy at least 35% of the grid area.";
export const escapeHatch = "omit [data-bento]";
export const docsSlug = "bento-grid";
export const viewports = ["desktop", "split"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const g of H.allVisible('[data-bento]')) {
      const kids = [...g.children].filter(H.isVisible);
      if (kids.length < 4) continue;
      if (H.rowsOf(kids).every((r) => r.items.length === 1)) continue; // collapsed to one column
      const areas = kids.map((k) => { const r = k.getBoundingClientRect(); return { k, a: r.width * r.height }; }).sort((a, b) => b.a - a.a);
      const total = areas.reduce((s, x) => s + x.a, 0);
      const share = areas[0].a / total;
      if (share < 0.35) out.push(H.v(areas[0].k, `anchor holds ${(share * 100).toFixed(1)}% of ${kids.length}-cell bento`, 'Span the anchor 2x2 (or 2 columns x 2 rows) so it holds at least 35% of the grid.', '>= 35%'));
    }
    return out;
  }, { vp: ctx.viewport });
}
