// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_18_IOS_INPUT_ZOOM: Requires text-entry <input>, <select>, and <textarea> elements on mobile to use font-size >= 16px so iOS Safari does not forcibly zoom the viewport on focus.
export const id = "ios-input-zoom";
export const ruleId = "LAW_18_IOS_INPUT_ZOOM";
export const name = "Readable mobile inputs";
export const plainName = "Mobile Form Input 16px Font-Size Floor";
export const category = "Type & data";
export const severity = "error";
export const mode = "verified";
export const provenance = "standard";
export const threshold = "Text inputs, selects and textareas >= 16px font-size on mobile";
export const rule = "For iOS Safari, use at least 16 px input text.";
export const rationale = "Requires text-entry <input>, <select>, and <textarea> elements on mobile to use font-size >= 16px so iOS Safari does not forcibly zoom the viewport on focus.";
export const escapeHatch = "font-size >= 16px";
export const docsSlug = "responsive-layout";
export const viewports = ["mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const el of H.allVisible('input, select, textarea')) {
      if (el.matches('[type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"], [type="submit"], [type="button"], [type="reset"], [type="image"], [type="hidden"]')) continue;
      const size = parseFloat(H.cs(el).fontSize);
      if (size < 16) out.push(H.v(el, `${size}px`, 'Set font-size: max(16px, 1em) on form controls.', '>= 16px'));
    }
    return out;
  }, { vp: ctx.viewport });
}
