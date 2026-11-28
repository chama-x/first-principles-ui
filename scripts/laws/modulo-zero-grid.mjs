// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_06_MODULO_ZERO_GRID: Ensures summary and Bento grids (<= 6 cards, unless marked data-catalog) fill all grid columns cleanly without leaving trailing orphan slots.
export const id = "modulo-zero-grid";
export const ruleId = "LAW_06_MODULO_ZERO_GRID";
export const name = "Close the grid";
export const plainName = "Even Column Closure in Summary Grids";
export const category = "Layout";
export const severity = "warn";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "sum(cell spans) mod columns = 0 for grids of <= 6 cards";
export const rule = "Use complete rows for a small summary grid.";
export const rationale = "Ensures summary and Bento grids (<= 6 cards, unless marked data-catalog) fill all grid columns cleanly without leaving trailing orphan slots.";
export const escapeHatch = "[data-catalog], [data-variants]";
export const docsSlug = "bento-grid";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const g of H.allVisible('*')) {
      const s = H.cs(g);
      if (s.display !== 'grid' && s.display !== 'inline-grid') continue;
      if (g.closest('[data-catalog], [data-variants], [role="grid"], table, form, [data-viz]')) continue;
      const kids = [...g.children].filter(H.isVisible);
      if (kids.length < 2 || kids.length > 6 || kids.filter(H.isBoxy).length < kids.length) continue;
      const tracks = s.gridTemplateColumns.split(' ').filter((t) => /px$/.test(t)).map(parseFloat);
      const cols = tracks.length;
      if (cols < 2) continue;
      const gap = parseFloat(s.columnGap) || 0;
      const colW = tracks.reduce((a, b) => a + b, 0) / cols;
      const rowTracks = s.gridTemplateRows.split(' ').filter((t) => /px$/.test(t)).map(parseFloat);
      const rowH = rowTracks.length ? rowTracks.reduce((a, b) => a + b, 0) / rowTracks.length : null;
      const rowGap = parseFloat(s.rowGap) || 0;
      let cells = 0;
      for (const k of kids) {
        const r = k.getBoundingClientRect();
        const cs = Math.max(1, Math.round((r.width + gap) / (colW + gap)));
        const rs = rowH ? Math.max(1, Math.round((r.height + rowGap) / (rowH + rowGap))) : 1;
        cells += cs * rs;
      }
      if (cells % cols !== 0) out.push(H.v(g, `${cells} cells in ${cols} columns leaves ${cols - (cells % cols)} orphan slot(s)`, 'Span the anchor across 2 columns (or remove a card) so every row closes; mark open catalogs with data-catalog.', 'cells mod cols = 0'));
    }
    return out;
  }, { vp: ctx.viewport });
}
