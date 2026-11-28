// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_07_PILL_BOUNDARY_SALIENCY: Requires status badges and pills on dark surfaces (L < 0.35) to have either sufficient background lightness contrast or a visible 1px border.
export const id = "pill-boundary-saliency";
export const ruleId = "LAW_07_PILL_BOUNDARY_SALIENCY";
export const name = "Visible status pills";
export const plainName = "Dark-Mode Status Pill Border Visibility";
export const category = "Color & contrast";
export const severity = "error";
export const mode = "heuristic";
export const provenance = "heuristic";
export const threshold = "Pills on dark surfaces (L < 0.35) need ΔL >= 0.08 vs surface or a visible 1px border";
export const rule = "Give a dark pill a visible edge.";
export const rationale = "Requires status badges and pills on dark surfaces (L < 0.35) to have either sufficient background lightness contrast or a visible 1px border.";
export const escapeHatch = "[data-avatar], .status-dot";
export const docsSlug = "pill-saliency";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const el of H.allVisible('span, a, div, li, small, mark, [class*="badge"], [class*="pill"], [class*="chip"], [class*="tag"]')) {
      if (el.closest('[data-avatar], .status-dot')) continue;
      const r = el.getBoundingClientRect();
      if (r.height > 32 || r.width > 220 || r.width < 16 || !H.ownText(el)) continue;
      const s = H.cs(el);
      const rad = parseFloat(s.borderTopLeftRadius) || 0;
      if (rad < r.height / 2 - 2) continue;
      const surface = H.parentBg(el);
      if (!surface || H.toOklch(surface).L >= 0.35) continue;
      const bg = H.parseColor(s.backgroundColor);
      const fill = bg[3] > 0 ? H.blend(bg, surface) : surface;
      const dL = Math.abs(H.toOklch(fill).L - H.toOklch(surface).L);
      const border = H.borderSides(s).filter((b) => b.visible && Math.abs(H.toOklch(H.blend(b.color, surface)).L - H.toOklch(surface).L) >= 0.08).length >= 4;
      if (dL < 0.08 && !border) out.push(H.v(el, `ΔL ${dL.toFixed(3)} vs dark surface, no visible border`, 'Add a 1px hairline border (e.g. oklch(L+0.12 C h)) or lift the pill fill by >= 0.08 L.'));
    }
    return out;
  }, { vp: ctx.viewport });
}
