// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_16_TUFTE_VERTICAL_BORDERS: Disallows vertical cell borders inside data tables (except on a sticky first column inside a horizontally scrollable container).
export const id = "table-vertical-borders";
export const ruleId = "LAW_16_TUFTE_VERTICAL_BORDERS";
export const name = "Let space separate columns";
export const plainName = "No Unnecessary Vertical Table Cell Borders";
export const category = "Interaction";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "No interior vertical cell borders (except a sticky first column in a scroll container)";
export const rule = "Remove borders that do not help you read.";
export const rationale = "Disallows vertical cell borders inside data tables (except on a sticky first column inside a horizontally scrollable container).";
export const escapeHatch = "sticky first column in .table-scroll";
export const docsSlug = "tabular-ergonomics";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const t of H.allVisible('table')) {
      let hit = null;
      for (const row of t.rows) {
        const cells = [...row.cells];
        cells.forEach((c, i) => {
          if (hit) return;
          const s = H.cs(c);
          const sides = H.borderSides(s);
          const right = sides[1].visible && i < cells.length - 1;
          const left = sides[3].visible && i > 0;
          if (!right && !left) return;
          if (i === 0 && s.position === 'sticky') return;
          if (i === 1 && left && H.cs(cells[0]).position === 'sticky') return;
          hit = c;
        });
        if (hit) break;
      }
      if (!hit && H.cs(t).borderCollapse === 'collapse') { /* collapsed borders resolve on cells; nothing else to check */ }
      if (hit) out.push(H.v(hit, 'vertical border between columns', 'Remove border-left/right on cells; separate columns with padding and right-aligned numbers.'));
    }
    return out;
  }, { vp: ctx.viewport });
}
