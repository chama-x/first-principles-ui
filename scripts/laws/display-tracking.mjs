// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_13_DISPLAY_TRACKING: Requires headings >= 34px to tighten letter-spacing (-0.025em or tighter) so large display type stays optically cohesive.
export const id = "display-tracking";
export const ruleId = "LAW_13_DISPLAY_TRACKING";
export const name = "Check spacing at display size";
export const plainName = "Tightened Letter-Spacing on Large Display Headings";
export const category = "Type & data";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "Headings >= 34px use letter-spacing <= -0.025em";
export const rule = "Compare slightly tighter spacing on large headings.";
export const rationale = "Requires headings >= 34px to tighten letter-spacing (-0.025em or tighter) so large display type stays optically cohesive.";
export const escapeHatch = "letter-spacing <= -0.025em";
export const docsSlug = "display-tracking";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const h of H.allVisible('h1, h2, h3, h4, h5, h6, [role="heading"]')) {
      const s = H.cs(h);
      const size = parseFloat(s.fontSize);
      if (size < 34) continue;
      const ls = s.letterSpacing === 'normal' ? 0 : parseFloat(s.letterSpacing);
      const em = ls / size;
      if (em > -0.025 + 0.0005) out.push(H.v(h, `${em.toFixed(3)}em at ${size}px`, 'Set letter-spacing: -0.025em (to -0.04em for 56px+).', '<= -0.025em'));
    }
    return out;
  }, { vp: ctx.viewport });
}
