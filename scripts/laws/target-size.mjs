// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_07_FITTS_TARGET_SIZE: Requires standalone buttons and primary CTAs to measure at least 36x36px (or 28x28px inside compact toolbars and table cells).
export const id = "target-size";
export const ruleId = "LAW_07_FITTS_TARGET_SIZE";
export const name = "Give fingers room";
export const plainName = "Minimum Interactive Target Size";
export const category = "Interaction";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "Buttons/CTAs >= 36x36px (>= 28x28px in [role=toolbar], [data-density=compact], table cells)";
export const rule = "Tap just beside the heart.";
export const rationale = "Requires standalone buttons and primary CTAs to measure at least 36x36px (or 28x28px inside compact toolbars and table cells).";
export const escapeHatch = "[role='toolbar'], [data-density='compact']";
export const docsSlug = "target-ergonomics";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    const cands = H.allVisible('button, [role="button"], input[type="submit"], input[type="button"], a').filter((el) => {
      if (el.tagName !== 'A') return true;
      const s = H.cs(el);
      if (el.closest('p, li p, td p')) return false; // inline prose links
      return s.display !== 'inline' || H.parseColor(s.backgroundColor)[3] > 0.05 || H.borderSides(s).some((b) => b.visible) || el.closest('nav, header');
    });
    for (const el of cands) {
      const r = el.getBoundingClientRect();
      const compact = !!el.closest('[role="toolbar"], [data-density="compact"], td, th');
      const min = compact ? 28 : 36;
      // allow invisible hit-area expansion via ::before/::after
      let w = r.width, h = r.height;
      for (const pe of ['::before', '::after']) {
        const ps = getComputedStyle(el, pe);
        if (ps.content !== 'none' && ps.position === 'absolute') { w = Math.max(w, r.width - (parseFloat(ps.left) || 0) - (parseFloat(ps.right) || 0)); h = Math.max(h, r.height - (parseFloat(ps.top) || 0) - (parseFloat(ps.bottom) || 0)); }
      }
      if (w + 0.5 < min || h + 0.5 < min) out.push(H.v(el, `${w.toFixed(0)}x${h.toFixed(0)}px`, `Give the control min-height/min-width ${min}px (or an invisible ::before hit area).`, `>= ${min}x${min}px`));
    }
    return out;
  }, { vp: ctx.viewport });
}
