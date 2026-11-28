// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_20_LOG_BAR_DISTORTION: Forbids <rect> bar marks on logarithmic y-axes (where R²_log > 0.99 and R²_lin < 0.90) because log(0) is undefined, making bar length arbitrary.
export const id = "log-bar-distortion";
export const ruleId = "LAW_20_LOG_BAR_DISTORTION";
export const name = "Do not use log-scaled bars";
export const plainName = "No Bar Marks on Logarithmic Axes";
export const category = "Layout";
export const severity = "error";
export const mode = "heuristic";
export const provenance = "research";
export const threshold = "No <rect> bars on a log y-axis (R²_log > 0.99 and R²_lin < 0.90)";
export const rule = "Bar length needs a linear scale.";
export const rationale = "Forbids <rect> bar marks on logarithmic y-axes (where R²_log > 0.99 and R²_lin < 0.90) because log(0) is undefined, making bar length arbitrary.";
export const escapeHatch = "use point/line mark on log scale";
export const docsSlug = "data-viz";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const svg of document.querySelectorAll('[data-viz] svg, svg[data-viz]')) {
      if (!H.isVisible(svg)) continue;
      const { left, svgRect } = H.axisColumns(svg);
      if (!left) continue;
      const t = left.ticks.filter((x) => x.v > 0);
      if (t.length < 3) continue;
      const lin = H.linReg(left.ticks.map((x) => x.v), left.ticks.map((x) => x.y));
      const log = H.linReg(t.map((x) => Math.log10(x.v)), t.map((x) => x.y));
      const bars = [...svg.querySelectorAll('rect')].filter((r) => { const b = r.getBoundingClientRect(); return b.height > 2 && b.width < svgRect.width * 0.5 && !r.closest('[data-gridline], .gridline'); });
      if (bars.length && log.r2 > 0.99 && lin.r2 < 0.9) out.push(H.v(svg, `log axis (R²_log ${log.r2.toFixed(3)}, R²_lin ${lin.r2.toFixed(3)}) with ${bars.length} bars`, 'Use points or a line on a log scale, or switch the axis to linear from zero.'));
    }
    return out;
  }, { vp: ctx.viewport });
}
