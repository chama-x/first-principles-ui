// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_18_CONTAINER_QUERY_MISMATCH: Detects multi-column window-breakpoint grids that crush cards below 145px wide at the 680px split-pane viewport.
export const id = "container-query-mismatch";
export const ruleId = "LAW_18_CONTAINER_QUERY_MISMATCH";
export const name = "Fit the panel, not the window";
export const plainName = "Split-Pane Window Media Query Card Crush";
export const category = "Layout";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "At 680px, multi-column grids keep every card >= 145px";
export const rule = "Respond to the space the component has.";
export const rationale = "Detects multi-column window-breakpoint grids that crush cards below 145px wide at the 680px split-pane viewport.";
export const escapeHatch = "container-type: inline-size";
export const docsSlug = "responsive-layout";
export const viewports = ["split"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const g of H.allVisible('*')) {
      const s = H.cs(g);
      if (s.display !== 'grid' && s.display !== 'flex') continue;
      if (s.display === 'flex' && s.flexDirection.startsWith('column')) continue;
      if (g.closest('[data-toolbar], [data-viz], nav, table, [role="toolbar"]')) continue;
      const kids = [...g.children].filter(H.isBoxy);
      if (kids.length < 2) continue;
      const rows = H.rowsOf(kids);
      if (rows.every((r) => r.items.length === 1)) continue;
      const narrow = kids.map((k) => ({ k, w: k.getBoundingClientRect().width })).filter((x) => x.w < 145).sort((a, b) => a.w - b.w)[0];
      if (narrow) out.push(H.v(g, `card ${narrow.w.toFixed(0)}px wide at 680px (${Math.max(...rows.map((r) => r.items.length))} per row)`, 'Size the grid from its container (container-type: inline-size + @container, or repeat(auto-fit, minmax(160px, 1fr))) instead of window breakpoints.', '>= 145px'));
    }
    return out;
  }, { vp: ctx.viewport });
}
