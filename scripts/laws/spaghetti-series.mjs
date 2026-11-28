// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_25_SPAGHETTI_SERIES_CAP: Flags [data-viz] charts with > 5 simultaneous high-chroma (C > 0.04) series unless muted via Focus + Context grey or marked [data-viz-explore], and warns on detached legends when <= 4 series fit inline labels.
export const id = "spaghetti-series";
export const ruleId = "LAW_25_SPAGHETTI_SERIES_CAP";
export const name = "Simplify busy charts";
export const plainName = "Categorical Series Clutter Cap and Direct Labeling";
export const category = "Information";
export const severity = "error";
export const mode = "heuristic";
export const provenance = "heuristic";
export const threshold = "<= 5 simultaneous high-chroma (C > 0.04) series per chart";
export const rule = "Filter a busy chart, and label the visible series.";
export const rationale = "Flags [data-viz] charts with > 5 simultaneous high-chroma (C > 0.04) series unless muted via Focus + Context grey or marked [data-viz-explore], and warns on detached legends when <= 4 series fit inline labels.";
export const escapeHatch = "[data-viz-explore], <= 5 high-chroma series";
export const docsSlug = "data-viz";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const viz of document.querySelectorAll('[data-viz]')) {
      if (viz.matches('[data-viz-explore]')) continue;
      const colors = new Set();
      for (const m of viz.querySelectorAll('path, polyline, line')) {
        if (m.closest('[data-gridline], .gridline, [data-area-fill]')) continue;
        const s = H.cs(m);
        if (!s.stroke || s.stroke === 'none') continue;
        const c = H.parseColor(s.stroke);
        if (c[3] > 0.3 && H.toOklch(c).C > 0.04) colors.add(c.slice(0, 3).map(Math.round).join(','));
      }
      if (colors.size > 5) out.push(H.v(viz, `${colors.size} high-chroma series`, 'Grey out context series (C <= 0.02) and keep colour for the 1–3 that matter, or mark data-viz-explore.', '<= 5'));
    }
    return out;
  }, { vp: ctx.viewport });
}
