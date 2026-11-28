// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_21_BUBBLE_RADIUS_SQUARING: Requires variable-radius SVG <circle data-value='...'> marks to scale radius by the square root of value (log(r)/log(v) slope in [0.42, 0.58]) so visual area is never squared.
export const id = "bubble-radius-squaring";
export const ruleId = "LAW_21_BUBBLE_RADIUS_SQUARING";
export const name = "Scale bubble area";
export const plainName = "Area-Proportional Bubble Radius Scaling";
export const category = "Layout";
export const severity = "error";
export const mode = "verified";
export const provenance = "research";
export const threshold = "log(r)/log(value) slope in [0.42, 0.58] for circle[data-value]";
export const rule = "Make area, not radius, proportional to value.";
export const rationale = "Requires variable-radius SVG <circle data-value='...'> marks to scale radius by the square root of value (log(r)/log(v) slope in [0.42, 0.58]) so visual area is never squared.";
export const escapeHatch = "r = k * sqrt(data-value)";
export const docsSlug = "data-viz";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const viz of document.querySelectorAll('[data-viz]')) {
      const cs = [...viz.querySelectorAll('circle[data-value]')].map((c) => ({ v: parseFloat(c.dataset.value), r: c.getBoundingClientRect().width / 2 })).filter((x) => x.v > 0 && x.r > 0);
      if (new Set(cs.map((x) => x.v)).size < 3) continue;
      const fit = H.linReg(cs.map((x) => Math.log(x.v)), cs.map((x) => Math.log(x.r)));
      if (fit.slope < 0.42 || fit.slope > 0.58) out.push(H.v(viz, `radius ∝ value^${fit.slope.toFixed(2)}`, 'Scale radius by sqrt(value) so area, not radius, encodes the number: r = k * Math.sqrt(v).', '0.42–0.58'));
    }
    return out;
  }, { vp: ctx.viewport });
}
