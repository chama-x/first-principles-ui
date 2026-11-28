// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_06_GESTALT_PROXIMITY: Requires a card’s outer padding to be at least 1.35x its internal flex/grid gap so internal items group together visually.
export const id = "gestalt-proximity";
export const ruleId = "LAW_06_GESTALT_PROXIMITY";
export const name = "Group related things";
export const plainName = "Card Internal Padding-to-Gap Ratio";
export const category = "Interaction";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "Card padding >= 1.35x its internal flex/grid gap";
export const rule = "Keep items closer inside than between groups.";
export const rationale = "Requires a card’s outer padding to be at least 1.35x its internal flex/grid gap so internal items group together visually.";
export const escapeHatch = "padding >= 1.35 * gap";
export const docsSlug = "card-boundaries";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const el of H.allVisible('*')) {
      const s = H.cs(el);
      if (!(s.display.includes('flex') || s.display.includes('grid'))) continue;
      if ([...el.children].filter(H.isVisible).length < 2) continue;
      if (!H.isBoxy(el)) continue;
      const col = s.display.includes('flex') && s.flexDirection.startsWith('column');
      const gap = parseFloat(col ? s.rowGap : s.columnGap) || parseFloat(s.rowGap) || 0;
      if (gap <= 0) continue;
      const pad = Math.min(parseFloat(s.paddingTop) || 0, parseFloat(s.paddingRight) || 0, parseFloat(s.paddingBottom) || 0, parseFloat(s.paddingLeft) || 0);
      if (pad < gap * 1.35 - 0.5) out.push(H.v(el, `padding ${pad}px vs gap ${gap}px (${(pad / gap).toFixed(2)}x)`, `Raise padding to >= ${Math.ceil(gap * 1.35)}px or tighten the gap.`, '>= 1.35x'));
    }
    return out;
  }, { vp: ctx.viewport });
}
