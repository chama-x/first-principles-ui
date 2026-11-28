// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_26_DUAL_AXIS_AMBIGUITY: Warns when left and right vertical numeric y-axis tick columns establish two independent quantitative scales, which manufactures arbitrary crossover points.
export const id = "dual-axis-ambiguity";
export const ruleId = "LAW_26_DUAL_AXIS_AMBIGUITY";
export const name = "Do not fake a relationship";
export const plainName = "No Dual Independent Quantitative Y-Axes";
export const category = "Information";
export const severity = "warn";
export const mode = "heuristic";
export const provenance = "research";
export const threshold = "No independent left and right numeric y-axes on one chart";
export const rule = "Use separate plots for different units.";
export const rationale = "Warns when left and right vertical numeric y-axis tick columns establish two independent quantitative scales, which manufactures arbitrary crossover points.";
export const escapeHatch = "small multiples or indexed %";
export const docsSlug = "data-viz";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const svg of document.querySelectorAll('[data-viz] svg, svg[data-viz]')) {
      if (!H.isVisible(svg)) continue;
      const { left, right } = H.axisColumns(svg);
      if (!left || !right) continue;
      const lv = left.ticks.map((t) => t.v).sort((a, b) => a - b).join(','), rv = right.ticks.map((t) => t.v).sort((a, b) => a - b).join(',');
      if (lv !== rv) out.push(H.v(svg, `left axis [${left.ticks.map((t) => t.raw).join(', ')}] vs right axis [${right.ticks.map((t) => t.raw).join(', ')}]`, 'Use small multiples or index both series to a common % baseline.'));
    }
    return out;
  }, { vp: ctx.viewport });
}
