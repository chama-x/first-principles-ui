// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_11_HK_LUMINANCE_SURGE: Blocks oversaturated raw neon backgrounds (OKLCH C > 0.195 in dark mode or C > 0.22 in light mode) on surfaces larger than 2400px2.
export const id = "hk-luminance-surge";
export const ruleId = "LAW_11_HK_LUMINANCE_SURGE";
export const name = "Calmer surfaces";
export const plainName = "Oversaturated Surface Chroma Cap";
export const category = "Color & contrast";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "Surfaces > 2400px² must stay at OKLCH C <= 0.22 (light) / <= 0.195 (dark)";
export const rule = "Keep large backgrounds less saturated.";
export const rationale = "Blocks oversaturated raw neon backgrounds (OKLCH C > 0.195 in dark mode or C > 0.22 in light mode) on surfaces larger than 2400px2.";
export const escapeHatch = "[role=\"alert\"], [data-viz]";
export const docsSlug = "surface-chroma";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const dark = H.isDarkPage();
    const cap = dark ? 0.195 : 0.22;
    const out = [];
    for (const el of document.body.querySelectorAll('*')) {
      if (el.closest('[role="alert"], [data-viz], svg')) continue;
      const bg = H.parseColor(H.cs(el).backgroundColor);
      if (bg[3] < 0.5) continue;
      const C = H.toOklch(bg).C;
      if (C <= cap || !H.isVisible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.width * r.height <= 2400) continue;
      out.push(H.v(el, `C ${C.toFixed(3)} on ${Math.round(r.width * r.height)}px²`, 'Drop chroma below the cap (e.g. oklch(L 0.16 h)); keep neon for small marks only.', `C <= ${cap}`));
    }
    return out;
  }, { vp: ctx.viewport });
}
