// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_05_FONT_FAMILY_BLOAT: Caps distinct primary font-family declarations on a page at 3 to prevent visual clutter and font-loading bloat.
export const id = "font-family-bloat";
export const ruleId = "LAW_05_FONT_FAMILY_BLOAT";
export const name = "Use fewer typefaces";
export const plainName = "Maximum Font Family Count";
export const category = "Type & data";
export const severity = "warn";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "<= 3 distinct primary font families";
export const rule = "Use a small, purposeful set of typefaces.";
export const rationale = "Caps distinct primary font-family declarations on a page at 3 to prevent visual clutter and font-loading bloat.";
export const escapeHatch = "<= 3 font families";
export const docsSlug = "font-scale";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const fams = new Map();
    for (const el of H.textElements()) {
      const f = H.cs(el).fontFamily.split(',')[0].replace(/["']/g, '').trim().toLowerCase();
      if (!fams.has(f)) fams.set(f, el);
    }
    if (fams.size <= 3) return [];
    const [, el] = [...fams.entries()][3];
    return [H.v(el, `${fams.size} families: ${[...fams.keys()].join(', ')}`, 'Collapse to --font-display, --font-sans and --font-mono.', '<= 3')];
  }, { vp: ctx.viewport });
}
