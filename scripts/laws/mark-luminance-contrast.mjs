// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_23_MARK_LUMINANCE_CONTRAST: Requires graphical data marks (bars, lines, points) inside [data-viz] to maintain at least 3.0:1 luminance contrast against their underlying surface in both light and dark modes.
export const id = "mark-luminance-contrast";
export const ruleId = "LAW_23_MARK_LUMINANCE_CONTRAST";
export const name = "Visible chart marks";
export const plainName = "Graphical Data Mark Luminance Contrast";
export const category = "Color & contrast";
export const severity = "error";
export const mode = "verified";
export const provenance = "standard";
export const threshold = "Data marks inside [data-viz] >= 3:1 against their surface";
export const rule = "Make the data stand out from the plot.";
export const rationale = "Requires graphical data marks (bars, lines, points) inside [data-viz] to maintain at least 3.0:1 luminance contrast against their underlying surface in both light and dark modes.";
export const escapeHatch = "[data-gridline], .gridline, [data-area-fill]";
export const docsSlug = "data-viz";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const el of document.querySelectorAll('[data-viz] rect, [data-viz] path, [data-viz] circle, [data-viz] line, [data-viz] polyline, [data-viz] ellipse')) {
      if (el.closest('[data-gridline], .gridline, [data-area-fill], defs, clipPath, mask')) continue;
      if (!H.isVisible(el)) continue;
      const s = H.cs(el);
      const svg = el.ownerSVGElement || el.closest('svg');
      const bg = H.effectiveBg(svg || el.parentElement);
      if (!bg) continue;
      const paints = [s.fill, s.stroke].filter((p) => p && p !== 'none' && !p.startsWith('url'));
      const strokeW = parseFloat(s.strokeWidth) || 0;
      let best = 0, seen = false;
      for (const p of paints) {
        if (p === s.stroke && strokeW <= 0) continue;
        const c = H.parseColor(p);
        if (c[3] === 0) continue;
        seen = true;
        best = Math.max(best, H.wcagRatio(H.blend(c, bg), bg));
      }
      if (seen && best < 3) out.push(H.v(el, `${best.toFixed(2)}:1`, 'Darken (light mode) or lighten (dark mode) the series colour until marks clear 3:1.', '>= 3:1'));
    }
    return out;
  }, { vp: ctx.viewport });
}
