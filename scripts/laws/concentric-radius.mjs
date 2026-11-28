// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_04_CONCENTRIC_RADIUS: Warns when a nested structural box inside a padded rounded card uses an unreduced border-radius instead of reducing it by the padding distance.
export const id = "concentric-radius";
export const ruleId = "LAW_04_CONCENTRIC_RADIUS";
export const name = "Nest corners evenly";
export const plainName = "Concentric Inner Border Radius on Nested Elements";
export const category = "Interaction";
export const severity = "warn";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "Nested radius r_in = max(0, r_out - padding) (±2px)";
export const rule = "Subtract the padding from the outer radius.";
export const rationale = "Warns when a nested structural box inside a padded rounded card uses an unreduced border-radius instead of reducing it by the padding distance.";
export const escapeHatch = "r_in = max(0, r_out - pad)";
export const docsSlug = "card-boundaries";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const outer of H.allVisible('*')) {
      const os = H.cs(outer);
      const rOut = parseFloat(os.borderTopLeftRadius) || 0;
      if (rOut < 6) continue;
      const pad = Math.min(parseFloat(os.paddingTop) || 0, parseFloat(os.paddingLeft) || 0);
      if (pad < 4) continue;
      const or = outer.getBoundingClientRect();
      const bw = parseFloat(os.borderTopWidth) || 0;
      for (const inner of outer.children) {
        if (!H.isVisible(inner) || inner.matches('img, svg, video, canvas, button, input, a')) continue;
        const is = H.cs(inner);
        const rIn = parseFloat(is.borderTopLeftRadius) || 0;
        const ir = inner.getBoundingClientRect();
        if (rIn >= Math.min(ir.width, ir.height) / 2 - 1) continue; // pills / circles
        const surfaced = H.parseColor(is.backgroundColor)[3] > 0.05 || H.borderSides(is).some((b) => b.visible) || H.hasBgImage(is);
        if (!surfaced) continue;
        const nearCorner = Math.abs(ir.left - or.left - bw - pad) <= 2 && Math.abs(ir.top - or.top - bw - pad) <= 2;
        if (!nearCorner) continue;
        const expected = Math.max(0, rOut - pad);
        if (rIn > expected + 2) out.push(H.v(inner, `r_in ${rIn}px inside r_out ${rOut}px with ${pad}px padding`, `Set the inner radius to ${expected}px (r_out - padding).`, `${expected}px`));
      }
    }
    return out;
  }, { vp: ctx.viewport });
}
