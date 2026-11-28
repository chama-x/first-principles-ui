// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_16_TABLE_LAYOUT_CLS: Requires data tables to use table-layout: fixed, an explicit min-width >= 640px, or a .table-scroll container so columns do not jitter across data updates.
export const id = "table-layout-stability";
export const ruleId = "LAW_16_TABLE_LAYOUT_CLS";
export const name = "Keep columns steady";
export const plainName = "Stable Table Column Layout";
export const category = "Type & data";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "Data tables use table-layout: fixed, min-width >= 640px, or a .table-scroll wrapper";
export const rule = "Reserve column widths before values change.";
export const rationale = "Requires data tables to use table-layout: fixed, an explicit min-width >= 640px, or a .table-scroll container so columns do not jitter across data updates.";
export const escapeHatch = ".table-scroll, table-layout: fixed";
export const docsSlug = "tabular-ergonomics";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const t of H.allVisible('table')) {
      if (t.rows.length < 3 || (t.rows[0] && t.rows[0].cells.length < 3)) continue;
      const s = H.cs(t);
      if (s.tableLayout === 'fixed' || parseFloat(s.minWidth) >= 640) continue;
      let p = t.parentElement, ok = false;
      while (p && p !== document.body) { const ox = H.cs(p).overflowX; if (p.matches('.table-scroll') || ox === 'auto' || ox === 'scroll') { ok = true; break; } p = p.parentElement; }
      if (!ok) out.push(H.v(t, `table-layout: ${s.tableLayout}, min-width: ${s.minWidth}, no scroll container`, 'Add table-layout: fixed with explicit column widths, or wrap in .table-scroll with min-width: 640px.'));
    }
    return out;
  }, { vp: ctx.viewport });
}
