// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_16_MOBILE_TABLE_CRUSH: Flags un-scrolled tables with >= 4 visible columns on mobile when cells crush below 56px wide or wrap past 3 lines.
export const id = "mobile-table-crush";
export const ruleId = "LAW_16_MOBILE_TABLE_CRUSH";
export const name = "Let tables keep their width";
export const plainName = "Mobile Multi-Column Table Compression";
export const category = "Layout";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "Unscrolled tables with >= 4 columns: cells >= 56px wide and <= 3 lines";
export const rule = "Scroll a wide table instead of crushing columns.";
export const rationale = "Flags un-scrolled tables with >= 4 visible columns on mobile when cells crush below 56px wide or wrap past 3 lines.";
export const escapeHatch = ".table-scroll, .col-fold";
export const docsSlug = "tabular-ergonomics";
export const viewports = ["mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const t of H.allVisible('table')) {
      let p = t.parentElement, scrolled = false;
      while (p && p !== document.body) {
        const ox = H.cs(p).overflowX;
        if (ox === 'auto' || ox === 'scroll' || p.matches('.table-scroll, .col-fold')) { scrolled = true; break; }
        p = p.parentElement;
      }
      if (scrolled) continue;
      const row = t.rows[0];
      if (!row) continue;
      const cols = [...row.cells].filter(H.isVisible).length;
      if (cols < 4) continue;
      let worst = null;
      for (const cell of t.querySelectorAll('td, th')) {
        if (!H.isVisible(cell)) continue;
        const r = cell.getBoundingClientRect();
        const s = H.cs(cell);
        const lh = parseFloat(s.lineHeight) || parseFloat(s.fontSize) * 1.25;
        const pad = (parseFloat(s.paddingTop) || 0) + (parseFloat(s.paddingBottom) || 0);
        const lines = Math.round((r.height - pad) / lh);
        if (r.width < 56 || lines > 3) { if (!worst || r.width < worst.w) worst = { cell, w: r.width, lines }; }
      }
      if (worst) out.push(H.v(t, `cell ${worst.w.toFixed(0)}px wide / ${worst.lines} lines in a ${cols}-column table`, 'Wrap the table in .table-scroll (overflow-x: auto) or fold secondary columns on mobile.', '>= 56px, <= 3 lines'));
    }
    return out;
  }, { vp: ctx.viewport });
}
