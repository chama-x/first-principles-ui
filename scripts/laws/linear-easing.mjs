// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_15_LINEAR_EASING: Flags mechanical linear CSS transitions on UI elements in favor of natural deceleration curves (cubic-bezier(0.22, 1, 0.36, 1)).
export const id = "linear-easing";
export const ruleId = "LAW_15_LINEAR_EASING";
export const name = "Let motion settle";
export const plainName = "Non-Linear Transition Easing";
export const category = "Interaction";
export const severity = "warn";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "No linear easing on UI transitions (use cubic-bezier(0.22, 1, 0.36, 1))";
export const rule = "Use easing so motion does not stop abruptly.";
export const rationale = "Flags mechanical linear CSS transitions on UI elements in favor of natural deceleration curves (cubic-bezier(0.22, 1, 0.36, 1)).";
export const escapeHatch = "cubic-bezier(0.22, 1, 0.36, 1)";
export const docsSlug = "motion-choreography";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const el of document.querySelectorAll('*')) {
      if (el.closest('[role="progressbar"], [data-spinner], [data-marquee], [data-viz]')) continue;
      const s = H.cs(el);
      if (s.transitionDuration === '0s') continue;
      const fns = s.transitionTimingFunction.split(/,(?![^(]*\))/).map((x) => x.trim());
      if (fns.some((f) => f === 'linear' || /^cubic-bezier\(0, 0, 1, 1\)$/.test(f))) out.push(H.v(el, `transition-timing-function: ${s.transitionTimingFunction}`, 'Use a deceleration curve: cubic-bezier(0.22, 1, 0.36, 1).'));
    }
    return out;
  }, { vp: ctx.viewport });
}
