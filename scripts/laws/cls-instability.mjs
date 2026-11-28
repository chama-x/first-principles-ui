// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_18_CLS_INSTABILITY: Warns when page layout shift during initial load exceeds 0.05.
export const id = "cls-instability";
export const ruleId = "LAW_18_CLS_INSTABILITY";
export const name = "Reserve image space";
export const plainName = "Cumulative Layout Shift Stability";
export const category = "Layout";
export const severity = "warn";
export const mode = "verified";
export const provenance = "standard";
export const threshold = "Cumulative layout shift during load <= 0.05";
export const rule = "Keep a place for content before it arrives.";
export const rationale = "Warns when page layout shift during initial load exceeds 0.05.";
export const escapeHatch = "min-height reservation";
export const docsSlug = "responsive-layout";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const cls = window.__fpuiCLS || { value: 0, sources: [] };
    if (cls.value <= 0.05) return [];
    const src = cls.sources.find((n) => n && n.nodeType === 1);
    return [H.v(src || null, `CLS ${cls.value.toFixed(3)}`, 'Reserve space for late content (width/height or aspect-ratio on media, min-height on async blocks).', '<= 0.05')];
  }, { vp: ctx.viewport });
}
