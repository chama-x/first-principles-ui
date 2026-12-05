// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_07_WCAG_CONTRAST: Enforces W3C WCAG 2.x relative luminance contrast of at least 4.5:1 for normal text and 3.0:1 for large text.
export const id = "wcag-contrast";
export const ruleId = "LAW_07_WCAG_CONTRAST";
export const name = "Check the text contrast ratio";
export const plainName = "Text Luminance Contrast Ratio (WCAG 2.x AA)";
export const category = "Color & contrast";
export const severity = "error";
export const mode = "verified";
export const provenance = "standard";
export const threshold = ">= 4.5:1 normal text, >= 3:1 large text (>= 24px or >= 18.66px bold)";
export const rule = "Check the words against their actual background.";
export const rationale = "Enforces W3C WCAG 2.x relative luminance contrast of at least 4.5:1 for normal text and 3.0:1 for large text.";
export const escapeHatch = "none (standard)";
export const docsSlug = "text-contrast";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const el of H.textElements()) {
      if (el.closest('svg, [aria-hidden="true"]') || el.matches(':disabled, [aria-disabled="true"]')) continue;
      const s = H.cs(el);
      const bgs = H.effectiveBgs(el);
      if (!bgs) continue;
      const fgc = H.parseColor(s.color);
      // Over a gradient, report only when the text fails against every stop (best case still fails).
      const bg = bgs.map((b) => ({ b, r: H.wcagRatio(H.blend(fgc, b), b) })).sort((x, y) => y.r - x.r)[0].b;
      const fg = H.blend(fgc, bg);
      const size = parseFloat(s.fontSize), weight = parseInt(s.fontWeight, 10) || 400;
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      const min = large ? 3 : 4.5;
      const ratio = H.wcagRatio(fg, bg);
      if (ratio + 0.005 < min) out.push(H.v(el, `${ratio.toFixed(2)}:1 at ${size}px`, 'Use a darker text token (or a lighter surface) until the pair clears the ratio.', `>= ${min}:1`));
    }
    return out;
  }, { vp: ctx.viewport });
}
