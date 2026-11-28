// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_15_LAYOUT_THRASH_ANIMATION: Warns against transition-property: all on interactive/layout elements, which animates layout-inducing properties (width, height, padding) during viewport or state changes.
export const id = "transition-all";
export const ruleId = "LAW_15_LAYOUT_THRASH_ANIMATION";
export const name = "Move without reflow";
export const plainName = "No Transition-All on Layout Elements";
export const category = "Interaction";
export const severity = "warn";
export const mode = "verified";
export const provenance = "standard";
export const threshold = "No transition-property: all (animate transform/opacity explicitly)";
export const rule = "Animate transform instead of layout width.";
export const rationale = "Warns against transition-property: all on interactive/layout elements, which animates layout-inducing properties (width, height, padding) during viewport or state changes.";
export const escapeHatch = "explicit transition-property";
export const docsSlug = "motion-choreography";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const el of document.querySelectorAll('*')) {
      const s = H.cs(el);
      if (s.transitionDuration === '0s') continue;
      const props = s.transitionProperty.split(',').map((x) => x.trim());
      const d = H.msList(s.transitionDuration);
      const layout = props.filter((p, i) => (d[i % d.length] || 0) > 0 && /^(all|width|height|top|left|right|bottom|margin.*|padding.*|max-height|max-width|min-height|min-width|inset|flex.*|grid.*|font-size|border-width)$/.test(p));
      if (layout.length) out.push(H.v(el, `transition-property: ${layout.join(', ')}`, 'Transition transform and opacity only (e.g. transition: transform 200ms, opacity 200ms).'));
    }
    return out;
  }, { vp: ctx.viewport });
}
