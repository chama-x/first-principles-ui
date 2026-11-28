// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_28_MOBILE_CAPABILITY_GATE: Flags ungated CSS :hover transform or background styles outside @media (hover: hover) and (pointer: fine), and flags static 100vh app containers that clip behind dynamic browser toolbars on mobile.
export const id = "hover-capability-gate";
export const ruleId = "LAW_28_MOBILE_CAPABILITY_GATE";
export const name = "Do not depend on hover";
export const plainName = "Ungated Touch Hover & Static 100vh Viewport Leak";
export const category = "Interaction";
export const severity = "warn";
export const mode = "heuristic";
export const provenance = "standard";
export const threshold = ":hover transform/background gated by @media (hover: hover) and (pointer: fine); no static 100vh app shells";
export const rule = "Make actions available on touch screens.";
export const rationale = "Flags ungated CSS :hover transform or background styles outside @media (hover: hover) and (pointer: fine), and flags static 100vh app containers that clip behind dynamic browser toolbars on mobile.";
export const escapeHatch = "[data-desktop-only]";
export const docsSlug = "mobile-native-physics";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    const gated = (media) => media.some((m) => /hover\s*:\s*hover/.test(m));
    for (const { selector, style, media } of H.stylesheetRules()) {
      if (/data-desktop-only/.test(selector)) continue;
      if (/:hover/.test(selector) && !gated(media) && (style.transform || style.backgroundColor || style.background || style.translate || style.scale)) {
        out.push({ selector: selector.slice(0, 120), text: '', measured: `ungated :hover sets ${['transform', 'background-color', 'background', 'translate', 'scale'].filter((p) => style[p === 'background-color' ? 'backgroundColor' : p]).join(', ')}`, fix: 'Wrap hover effects in @media (hover: hover) and (pointer: fine) so touch devices do not get sticky hover.' });
      }
      for (const prop of ['height', 'minHeight']) {
        if (/^100vh$/.test((style[prop] || '').trim()) && !gated(media)) out.push({ selector: selector.slice(0, 120), text: '', measured: `${prop === 'height' ? 'height' : 'min-height'}: 100vh`, fix: 'Use 100dvh (with 100vh as a fallback declared first) so content is not clipped behind mobile browser bars.' });
      }
    }
    return out;
  }, { vp: ctx.viewport });
}
