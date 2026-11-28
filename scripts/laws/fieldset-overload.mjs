// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_02_FLOW_FIELDSET_OVERLOAD: Limits each visible <fieldset> or [data-form-group] to at most 5 visible form controls.
export const id = "fieldset-overload";
export const ruleId = "LAW_02_FLOW_FIELDSET_OVERLOAD";
export const name = "Ask in small groups";
export const plainName = "Form Fieldset Input Limit";
export const category = "Information";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "<= 5 visible controls per <fieldset> / [data-form-group] (or ungrouped form)";
export const rule = "Break a long form into clear steps.";
export const rationale = "Limits each visible <fieldset> or [data-form-group] to at most 5 visible form controls.";
export const escapeHatch = "split into <fieldset> groups";
export const docsSlug = "fieldset-overload";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const CTRL = 'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"]), select, textarea';
    const out = [];
    for (const g of H.allVisible('fieldset, [data-form-group]')) {
      const n = [...g.querySelectorAll(CTRL)].filter((c) => H.isVisible(c) && c.closest('fieldset, [data-form-group]') === g).length;
      if (n > 5) out.push(H.v(g, `${n} controls in one group`, 'Split into <fieldset> groups of <= 5 with a legend each, or progressive steps.', '<= 5'));
    }
    for (const f of H.allVisible('form')) {
      const n = [...f.querySelectorAll(CTRL)].filter((c) => H.isVisible(c) && !c.closest('fieldset, [data-form-group]')).length;
      if (n > 5) out.push(H.v(f, `${n} ungrouped controls`, 'Chunk the form into <fieldset> groups of <= 5 controls with clear legends.', '<= 5'));
    }
    return out;
  }, { vp: ctx.viewport });
}
