// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_19_UNCONTAINED_INK_BLEED: Detects table headers, cells, badges, pills, or buttons whose text content overflows its allocated box width.
export const id = "uncontained-ink-bleed";
export const ruleId = "LAW_19_UNCONTAINED_INK_BLEED";
export const name = "Let content fit";
export const plainName = "Text Overflow Inside Cells, Badges, and Buttons";
export const category = "Layout";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "Text in cells, badges, pills and buttons fits its box (scrollWidth <= clientWidth)";
export const rule = "Wrap long labels inside their container.";
export const rationale = "Detects table headers, cells, badges, pills, or buttons whose text content overflows its allocated box width.";
export const escapeHatch = "overflow-x: hidden/auto";
export const docsSlug = "ink-disjointness";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const el of H.allVisible('th, td, button, [role="button"], a, span, small, label, [class*="badge"], [class*="pill"], [class*="chip"]')) {
      if (el.closest('svg, [data-viz]')) continue;
      const s = H.cs(el);
      if (s.display === 'inline') continue;
      if (s.overflowX !== 'visible' || s.overflow !== 'visible') continue;
      const tr = H.unionRect(H.textRects(el));
      const r = el.getBoundingClientRect();
      const over = Math.max(el.scrollWidth - el.clientWidth, tr ? tr.right - r.right : 0, tr ? r.left - tr.left : 0);
      if (over > 1.5) out.push(H.v(el, `text bleeds ${over.toFixed(0)}px past its box`, 'Allow wrapping (white-space: normal; overflow-wrap: anywhere), widen the column, or truncate with a working ellipsis.', '0px'));
    }
    return out;
  }, { vp: ctx.viewport });
}
