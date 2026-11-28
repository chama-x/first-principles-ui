// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_16_STANDALONE_NUM_ALIGN_LEAK: Prevents .num right-alignment utility classes from leaking onto standalone KPI numbers outside of <table> elements or horizontal key-value summary rows.
export const id = "standalone-num-align";
export const ruleId = "LAW_16_STANDALONE_NUM_ALIGN_LEAK";
export const name = "Align a card value with its label";
export const plainName = "Left-Alignment of Standalone Card Numbers";
export const category = "Type & data";
export const severity = "error";
export const mode = "heuristic";
export const provenance = "heuristic";
export const threshold = "Right-aligned numerals only inside tables or key-value rows";
export const rule = "Keep a standalone value close to its own label.";
export const rationale = "Prevents .num right-alignment utility classes from leaking onto standalone KPI numbers outside of <table> elements or horizontal key-value summary rows.";
export const escapeHatch = "[data-kv], key-value flex row";
export const docsSlug = "tabular-ergonomics";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const el of H.textElements()) {
      if (el.closest('table, [data-kv], [role="table"], [role="grid"]')) continue;
      const t = H.ownText(el);
      if (!H.numericText(t)) continue;
      const s = H.cs(el);
      if (!(s.textAlign === 'right' || s.textAlign === 'end') || s.display === 'inline') continue;
      const p = el.parentElement, ps = H.cs(p);
      const kvRow = (ps.display.includes('flex') && !ps.flexDirection.startsWith('column') || ps.display.includes('grid')) && [...p.children].filter((k) => k !== el && H.isVisible(k) && H.ownText(k)).length >= 1 && H.rowsOf([...p.children].filter(H.isVisible)).length === 1;
      if (kvRow) continue;
      out.push(H.v(el, `standalone "${t}" is text-align: ${s.textAlign}`, 'Left-align KPI figures with their label; reserve right alignment (.num) for table cells and key-value rows.'));
    }
    return out;
  }, { vp: ctx.viewport });
}
