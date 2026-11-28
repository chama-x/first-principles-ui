// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_20_TRUNCATED_BAR_BASELINE: Verifies via OLS linear regression on y-axis tick labels (R² > 0.99) that vertical bar column base anchors sit within 4.5px of the true y_zero baseline.
export const id = "truncated-bar-baseline";
export const ruleId = "LAW_20_TRUNCATED_BAR_BASELINE";
export const name = "Start bars at zero";
export const plainName = "Bar Chart Zero-Baseline Anchoring";
export const category = "Layout";
export const severity = "error";
export const mode = "heuristic";
export const provenance = "research";
export const threshold = "Bar bases within 4.5px of the regressed y=0 baseline (tick fit R² > 0.99)";
export const rule = "Bar length should show the whole value.";
export const rationale = "Verifies via OLS linear regression on y-axis tick labels (R² > 0.99) that vertical bar column base anchors sit within 4.5px of the true y_zero baseline.";
export const escapeHatch = "use line/point mark for non-zero domain";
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
      const fit = H.linReg(left.ticks.map((x) => x.v), left.ticks.map((x) => x.y));
      if (fit.r2 <= 0.99) continue;
      const yZero = fit.intercept;
      const bars = [...svg.querySelectorAll('rect')].filter((r) => { const b = r.getBoundingClientRect(); return b.height > 2 && b.width < svgRect.width * 0.5 && !r.closest('[data-gridline], .gridline'); });
      if (bars.length < 2) continue;
      const worst = bars.map((r) => ({ r, d: Math.abs(r.getBoundingClientRect().bottom - yZero) })).sort((a, b) => b.d - a.d)[0];
      if (worst.d > 4.5) out.push(H.v(svg, `bar base ${worst.d.toFixed(1)}px from y=0 (axis starts at ${Math.min(...left.ticks.map((x) => x.v))})`, 'Start the bar axis at zero, or use a line/point mark for a non-zero domain.', '<= 4.5px'));
    }
    return out;
  }, { vp: ctx.viewport });
}
