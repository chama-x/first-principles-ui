// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_15_CHOREOGRAPHY_BUDGET: Warns when an element’s CSS transition-duration plus transition-delay exceeds 400ms.
export const id = "transition-duration";
export const ruleId = "LAW_15_CHOREOGRAPHY_BUDGET";
export const name = "Keep transitions brief";
export const plainName = "Maximum Transition Duration plus Delay";
export const category = "Interaction";
export const severity = "warn";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "transition-duration + delay <= 400ms";
export const rule = "Do not make people wait for decorative motion.";
export const rationale = "Warns when an element’s CSS transition-duration plus transition-delay exceeds 400ms.";
export const escapeHatch = "[data-viz], <= 400ms";
export const docsSlug = "motion-choreography";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const el of document.querySelectorAll('*')) {
      if (el.closest('[data-viz]')) continue;
      const s = H.cs(el);
      if (s.transitionDuration === '0s') continue;
      const d = H.msList(s.transitionDuration), dl = H.msList(s.transitionDelay);
      const total = Math.max(...d.map((x, i) => x + (dl[i % dl.length] || 0)));
      if (total > 400) out.push(H.v(el, `${Math.round(total)}ms`, 'Keep UI transitions at 150–300ms; nothing over 400ms.', '<= 400ms'));
    }
    return out;
  }, { vp: ctx.viewport });
}
