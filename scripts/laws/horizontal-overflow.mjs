// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_18_MOBILE_HORIZONTAL_OVERFLOW: Prevents unintended horizontal page scrolling on the 390px mobile viewport.
export const id = "horizontal-overflow";
export const ruleId = "LAW_18_MOBILE_HORIZONTAL_OVERFLOW";
export const name = "Keep the page inside the screen";
export const plainName = "Mobile Page Horizontal Overflow Guard";
export const category = "Layout";
export const severity = "error";
export const mode = "verified";
export const provenance = "standard";
export const threshold = "document scrollWidth <= viewport width (no horizontal page scroll)";
export const rule = "Contain wide content within its own scroller.";
export const rationale = "Prevents unintended horizontal page scrolling on the 390px mobile viewport.";
export const escapeHatch = ".table-scroll";
export const docsSlug = "responsive-layout";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(({ vp }) => {
    const H = window.__fpui;
    const de = document.documentElement;
    const sw = Math.max(de.scrollWidth, document.body.scrollWidth);
    if (sw <= de.clientWidth + 1) return [];
    let culprit = null, worst = 0;
    for (const el of document.body.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      if (r.right <= de.clientWidth + 1 || r.width < 1) continue;
      let p = el.parentElement, contained = false;
      while (p && p !== document.body) { const ox = H.cs(p).overflowX; if (ox !== 'visible' || p.matches('.table-scroll')) { contained = true; break; } p = p.parentElement; }
      if (contained) continue;
      // prefer the outermost offender
      if (r.right > worst || (culprit && el.contains(culprit))) { if (!culprit || !culprit.contains(el)) { worst = r.right; culprit = el; } }
    }
    return [H.v(culprit, `page is ${sw}px wide in a ${de.clientWidth}px viewport`, 'Use minmax(0, 1fr) tracks, max-width: 100% on media, and wrap wide tables in .table-scroll.', `<= ${de.clientWidth}px`)];
  }, { vp: ctx.viewport });
}
