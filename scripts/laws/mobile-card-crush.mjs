// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_18_MOBILE_CARD_CRUSH: Ensures summary and metric cards never shrink below 145px wide on 680px split-pane or 390px mobile viewports.
export const id = "mobile-card-crush";
export const ruleId = "LAW_18_MOBILE_CARD_CRUSH";
export const name = "Do not crush cards";
export const plainName = "Minimum Card Width on Narrow Viewports";
export const category = "Layout";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "Summary/metric cards >= 145px wide at 680px and 390px";
export const rule = "Use fewer columns when cards become too narrow.";
export const rationale = "Ensures summary and metric cards never shrink below 145px wide on 680px split-pane or 390px mobile viewports.";
export const escapeHatch = "[data-toolbar], [data-viz]";
export const docsSlug = "responsive-layout";
export const viewports = ["split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const { parent, cards } of H.cardGroups(2)) {
      if (parent.closest('[data-toolbar], [data-viz], [role="toolbar"]')) continue;
      for (const c of cards) {
        const w = c.getBoundingClientRect().width;
        if (w < 145) { out.push(H.v(c, `${w.toFixed(0)}px wide`, 'Let cards wrap (flex-wrap / auto-fit minmax(160px, 1fr)) or stack to one column on narrow panes.', '>= 145px')); break; }
      }
    }
    return out;
  }, { vp: ctx.viewport });
}
