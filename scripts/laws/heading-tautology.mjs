// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_03_SHANNON_TAUTOLOGY: Flags default/no-op status badges (such as "Active", "Current", "Normal") placed directly alongside section headings.
export const id = "heading-tautology";
export const ruleId = "LAW_03_SHANNON_TAUTOLOGY";
export const name = "Do not repeat the heading";
export const plainName = "Redundant Status Labels Next to Headings";
export const category = "Information";
export const severity = "error";
export const mode = "heuristic";
export const provenance = "heuristic";
export const threshold = "No default-state badges (\"Active\", \"Current\", \"Normal\"…) beside headings";
export const rule = "Remove labels that say the same thing twice.";
export const rationale = "Flags default/no-op status badges (such as \"Active\", \"Current\", \"Normal\") placed directly alongside section headings.";
export const escapeHatch = "[aria-selected], [role='tab']";
export const docsSlug = "heading-tautology";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const NOOP = /^(active|current|normal|default|enabled|on|ok|standard|live|online|available)$/i;
    const out = [];
    for (const h of H.allVisible('h1, h2, h3, h4, h5, h6, [role="heading"]')) {
      const scope = [...(h.parentElement ? h.parentElement.children : [])].concat([...h.children]);
      for (const el of scope) {
        if (el === h || !H.isVisible(el)) continue;
        if (el.closest('[aria-selected], [role="tab"]')) continue;
        const cands = [el, ...el.querySelectorAll('span, small, mark')];
        for (const c of cands) {
          const t = H.ownText(c);
          if (t && NOOP.test(t) && c.getBoundingClientRect().height <= 32) { out.push(H.v(c, `"${t}" badge next to "${H.snippet(h, 30)}"`, 'Delete default-state badges; only label the exception (e.g. "Paused", "Failed").')); break; }
        }
      }
    }
    return out;
  }, { vp: ctx.viewport });
}
