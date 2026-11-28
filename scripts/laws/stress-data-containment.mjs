// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_27_STRESS_DATA_CONTAINMENT: Detects circular/square avatars, fixed media, or trailing action buttons inside flex/grid rows whose rendered aspect ratio or width compresses by >8% due to missing flex-shrink: 0 or un-deflated text siblings.
export const id = "stress-data-containment";
export const ruleId = "LAW_27_STRESS_DATA_CONTAINMENT";
export const name = "Design for the long name";
export const plainName = "Flex/Grid Avatar & Action Compression Under Long Text";
export const category = "Layout";
export const severity = "error";
export const mode = "heuristic";
export const provenance = "standard";
export const threshold = "Avatars/media/trailing buttons in flex rows compress <= 8%";
export const rule = "Let text shrink, not avatars or actions.";
export const rationale = "Detects circular/square avatars, fixed media, or trailing action buttons inside flex/grid rows whose rendered aspect ratio or width compresses by >8% due to missing flex-shrink: 0 or un-deflated text siblings.";
export const escapeHatch = "[data-fluid-media]";
export const docsSlug = "stress-testing";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    const shown = (el) => H.isVisible(el) || (el.getBoundingClientRect().height >= 8 && H.cs(el).display !== 'none' && H.cs(el).visibility !== 'hidden'); // squeezed to 0px wide still counts
    for (const el of [...document.body.querySelectorAll('img, svg, [data-avatar], .avatar, [class*="avatar"], button, a[class*="btn"], a[class*="button"]')].filter(shown)) {
      if (el.closest('[data-fluid-media], [data-viz]')) continue;
      const parent = el.parentElement;
      if (!parent) continue;
      const ps = H.cs(parent);
      if (!(ps.display.includes('flex') && !ps.flexDirection.startsWith('column'))) continue;
      const s = H.cs(el);
      const r = el.getBoundingClientRect();
      if (el.tagName === 'BUTTON' || el.tagName === 'A') {
        const lines = new Set([el, ...el.querySelectorAll('*')].flatMap((e) => H.textRects(e)).map((t) => Math.round(t.top / 4))).size;
        if (lines >= 2 && s.flexShrink !== '0') out.push(H.v(el, `button text wraps to ${lines} lines inside a flex row`, 'Add flex-shrink: 0 (and white-space: nowrap) to trailing actions; give the text sibling min-width: 0.'));
        continue;
      }
      const round = parseFloat(s.borderTopLeftRadius) >= Math.min(r.width, r.height) * 0.4;
      let expected = null;
      if (el.tagName === 'IMG' && el.naturalWidth && el.naturalHeight && !['cover', 'contain', 'scale-down'].includes(s.objectFit)) expected = el.naturalWidth / el.naturalHeight;
      else if (round || el.matches('[data-avatar], .avatar, [class*="avatar"]')) expected = 1;
      const declW = parseFloat(el.getAttribute('width')), declH = parseFloat(el.getAttribute('height'));
      if (expected === null && declW && declH) expected = declW / declH;
      if (expected === null) continue;
      const actual = r.width / r.height;
      const dev = Math.abs(actual / expected - 1);
      if (dev > 0.08) out.push(H.v(el, `aspect ${actual.toFixed(2)} vs ${expected.toFixed(2)} (${(dev * 100).toFixed(0)}% distortion)`, 'Add flex-shrink: 0 to fixed media/avatars and min-width: 0 to the text sibling.', '<= 8%'));
    }
    return out;
  }, { vp: ctx.viewport });
}
