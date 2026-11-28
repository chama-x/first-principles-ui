// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_08_FLOW_OPTICAL_CENTER: Centers compact dialog or wizard containers in data-mode="flow" near 45% of viewport height (between 35% and 56%).
export const id = "flow-optical-center";
export const ruleId = "LAW_08_FLOW_OPTICAL_CENTER";
export const name = "Center the task, not the box";
export const plainName = "Vertical Optical Centering in Flow Mode";
export const category = "Layout";
export const severity = "warn";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "Dialog/wizard centre between 35% and 56% of viewport height (target 45%)";
export const rule = "Place a single task slightly above center.";
export const rationale = "Centers compact dialog or wizard containers in data-mode=\"flow\" near 45% of viewport height (between 35% and 56%).";
export const escapeHatch = "data-mode=\"workspace\"";
export const docsSlug = "flow-center";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(({ vp }) => {
    const H = window.__fpui;
    const out = [];
    for (const el of H.allVisible('dialog[open], [role="dialog"], [role="alertdialog"], [data-mode="flow"] [data-flow-card]')) {
      if (el.closest('[data-mode="workspace"]')) continue;
      const r = el.getBoundingClientRect();
      if (r.height > vp.height * 0.8 || r.width > vp.width * 0.98 && r.height > vp.height * 0.6) continue;
      const c = (r.top + r.height / 2) / vp.height;
      if (c < 0.35 || c > 0.56) out.push(H.v(el, `centre at ${(c * 100).toFixed(0)}% of viewport height`, 'Position compact dialogs with top: 45%; transform: translateY(-50%) (or margin-block: auto with a 0.9 bias).', '35%–56%'));
    }
    return out;
  }, { vp: ctx.viewport });
}
