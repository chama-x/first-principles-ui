// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_17_HICK_HYMAN_NAV: Caps visible interactive items (links and buttons) inside a primary top-level <nav> element at 6.
export const id = "nav-choice";
export const ruleId = "LAW_17_HICK_HYMAN_NAV";
export const name = "Make navigation a choice";
export const plainName = "Top-Level Navigation Item Limit";
export const category = "Information";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "<= 6 visible links/buttons in a primary top-level <nav>";
export const rule = "Group related destinations when navigation gets crowded.";
export const rationale = "Caps visible interactive items (links and buttons) inside a primary top-level <nav> element at 6.";
export const escapeHatch = "[aria-label*=\"breadcrumb\"], [role=\"tree\"]";
export const docsSlug = "nav-choice";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const nav of H.allVisible('nav')) {
      if (nav.parentElement.closest('nav')) continue;
      if (nav.closest('footer') || /breadcrumb|footer|pagination|secondary|tabs/i.test(nav.getAttribute('aria-label') || '') || nav.querySelector('[role="tree"]')) continue;
      const items = [...nav.querySelectorAll('a, button')].filter(H.isVisible);
      if (items.length > 6) out.push(H.v(nav, `${items.length} visible items`, 'Keep 4–6 top-level destinations; move the rest under a "More" menu or into page-level tabs.', '<= 6'));
    }
    return out;
  }, { vp: ctx.viewport });
}
