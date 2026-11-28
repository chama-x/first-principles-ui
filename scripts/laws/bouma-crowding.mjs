// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_19_BOUMA_CROWDING: Enforces at least 12px horizontal clearance between rendered text in adjacent cells so neighboring columns do not visually merge.
export const id = "bouma-crowding";
export const ruleId = "LAW_19_BOUMA_CROWDING";
export const name = "Give columns breathing room";
export const plainName = "Minimum Horizontal Clearance Between Table Columns";
export const category = "Type & data";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = ">= 12px horizontal clearance between text in adjacent cells";
export const rule = "Separate neighboring columns clearly.";
export const rationale = "Enforces at least 12px horizontal clearance between rendered text in adjacent cells so neighboring columns do not visually merge.";
export const escapeHatch = "padding-inline >= 12px";
export const docsSlug = "ink-disjointness";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const t of H.allVisible('table, [role="table"]')) {
      let worst = null;
      for (const row of t.querySelectorAll('tr, [role="row"]')) {
        const cells = [...row.querySelectorAll(':scope > td, :scope > th, :scope > [role="cell"], :scope > [role="columnheader"]')].filter(H.isVisible);
        const rects = cells.map((c) => H.unionRect([c, ...c.querySelectorAll('*')].flatMap((e) => H.textRects(e))));
        for (let i = 1; i < cells.length; i++) {
          if (!rects[i] || !rects[i - 1]) continue;
          const gap = rects[i].left - rects[i - 1].right;
          if (gap < 12 && (!worst || gap < worst.gap)) worst = { gap, cell: cells[i] };
        }
      }
      if (worst) out.push(H.v(worst.cell, `${worst.gap.toFixed(1)}px between adjacent cell text`, 'Give cells padding-inline >= 12px (6px each side minimum) or widen the column.', '>= 12px'));
    }
    return out;
  }, { vp: ctx.viewport });
}
