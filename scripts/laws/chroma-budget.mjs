// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_01_CHROMA_BUDGET: Limits high-chroma accent fills (OKLCH C > 0.12) to at most 8% of viewport area in workspace mode (22% in showcase/expressive modes).
export const id = "chroma-budget";
export const ruleId = "LAW_01_CHROMA_BUDGET";
export const name = "One accent for the main action";
export const plainName = "High-Chroma Focal Area Budget";
export const category = "Color & contrast";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "High-chroma fills (OKLCH C > 0.12) <= 8% of the viewport (22% with data-mode=\"showcase\")";
export const rule = "Save the strongest color for the main action.";
export const rationale = "Limits high-chroma accent fills (OKLCH C > 0.12) to at most 8% of viewport area in workspace mode (22% in showcase/expressive modes).";
export const escapeHatch = "data-mode=\"showcase\", [data-viz]";
export const docsSlug = "surface-chroma";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(({ vp }) => {
    const H = window.__fpui;
    const showcase = !!document.querySelector('[data-mode="showcase"], [data-mode="expressive"]');
    const cap = showcase ? 0.22 : 0.08;
    const vpArea = vp.width * vp.height;
    const counted = [];
    let area = 0;
    for (const el of document.body.querySelectorAll('*')) {
      if (el.closest('[data-viz], svg')) continue;
      if (counted.some((c) => c.contains(el))) continue;
      const s = H.cs(el);
      const bg = H.parseColor(s.backgroundColor);
      if (bg[3] < 0.5) continue;
      if (H.toOklch(bg).C <= 0.12) continue;
      if (!H.isVisible(el)) continue;
      const r = el.getBoundingClientRect();
      const w = Math.max(0, Math.min(r.right, vp.width) - Math.max(r.left, 0));
      const h = Math.max(0, Math.min(r.bottom, vp.height) - Math.max(r.top, 0));
      if (w * h <= 0) continue;
      counted.push(el);
      area += w * h;
    }
    const share = area / vpArea;
    if (share <= cap) return [];
    const top = counted.sort((a, b) => { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return rb.width * rb.height - ra.width * ra.height; })[0];
    return [H.v(top, `${(share * 100).toFixed(1)}% of first viewport is high-chroma fill (${counted.length} surfaces)`,
      'Keep vivid accent for the primary action; move large surfaces to neutral tokens (C <= 0.04).', `<= ${cap * 100}%`)];
  }, { vp: ctx.viewport });
}
