// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_06_WEBER_FECHNER_SCALE: Requires adjacent distinct font sizes across the page to differ by at least 1.12x (12%) so no two tiers look like an accidental near-miss.
export const id = "font-scale-ratio";
export const ruleId = "LAW_06_WEBER_FECHNER_SCALE";
export const name = "Make type levels distinct";
export const plainName = "Minimum Step Ratio Between Adjacent Font Sizes";
export const category = "Type & data";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "Adjacent distinct font sizes differ by >= 1.12x";
export const rule = "Give headings a visible size step.";
export const rationale = "Requires adjacent distinct font sizes across the page to differ by at least 1.12x (12%) so no two tiers look like an accidental near-miss.";
export const escapeHatch = "[data-mono], [data-viz], table";
export const docsSlug = "font-scale";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const sizes = new Map();
    for (const el of H.textElements()) {
      if (el.closest('[data-mono], [data-viz], table, code, pre, svg, kbd')) continue;
      const px = Math.round(parseFloat(H.cs(el).fontSize) * 2) / 2;
      if (!sizes.has(px)) sizes.set(px, el);
    }
    const list = [...sizes.keys()].sort((a, b) => a - b);
    const out = [];
    for (let i = 1; i < list.length; i++) {
      const r = list[i] / list[i - 1];
      if (r < 1.12) out.push(H.v(sizes.get(list[i]), `${list[i - 1]}px → ${list[i]}px (${r.toFixed(3)}x)`, `Snap to one tier (e.g. ${list[i - 1]}px or ${Math.round(list[i - 1] * 1.125)}px+) on a modular scale.`, '>= 1.12x'));
    }
    return out;
  }, { vp: ctx.viewport });
}
