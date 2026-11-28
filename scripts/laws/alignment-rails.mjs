// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_05_KOLMOGOROV_AXES: Caps distinct 5px-clustered horizontal alignment rails across top-level blocks (<= 5 on desktop 1280px, <= 3 on 680px, <= 2 on mobile 390px).
export const id = "alignment-rails";
export const ruleId = "LAW_05_KOLMOGOROV_AXES";
export const name = "Use fewer alignment rails";
export const plainName = "Top-Level Alignment Rail Limit";
export const category = "Interaction";
export const severity = "warn";
export const mode = "heuristic";
export const provenance = "heuristic";
export const threshold = "Distinct left-edge rails (5px clusters) across top-level blocks: <= 5 desktop, <= 3 split, <= 2 mobile";
export const rule = "Line related items up on common edges.";
export const rationale = "Caps distinct 5px-clustered horizontal alignment rails across top-level blocks (<= 5 on desktop 1280px, <= 3 on 680px, <= 2 on mobile 390px).";
export const escapeHatch = "[data-viz], shared grid rails";
export const docsSlug = "alignment-axes";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(({ vp }) => {
    const H = window.__fpui;
    const cap = vp.width >= 1000 ? 5 : vp.width >= 600 ? 3 : 2;
    const root = document.querySelector('main') || document.body;
    const leaves = [];
    const startsRow = (k) => {
      const r = k.getBoundingClientRect();
      return ![...k.parentElement.children].some((sib) => { if (sib === k || !H.isVisible(sib)) return false; const sr = sib.getBoundingClientRect(); return sr.right <= r.left + 1 && Math.min(sr.bottom, r.bottom) - Math.max(sr.top, r.top) > 0; });
    };
    const ok = (k) => {
      if (!H.isVisible(k) || k.matches('script, style') || k.closest('[data-viz], svg')) return false;
      const r = k.getBoundingClientRect();
      if (r.width < 120 || r.height < 16) return false;
      const s = H.cs(k);
      return s.position !== 'absolute' && s.position !== 'fixed' && startsRow(k);
    };
    // Walk top-level blocks; descend only into row-starting, non-card containers. Leaves define rails.
    const collect = (el, depth) => {
      for (const k of el.children) {
        if (!ok(k)) continue;
        const descend = depth < 2 && !H.isBoxy(k) && !k.matches('nav, header, footer, p, h1, h2, h3, h4, h5, h6, ul, ol, table, form, figure, label, input, select, textarea, button, a, img');
        const before = leaves.length;
        if (descend) collect(k, depth + 1);
        if (leaves.length === before) leaves.push(k);
      }
    };
    collect(root, 0);
    const edgeOf = (k) => {
      const r = k.getBoundingClientRect();
      const s = H.cs(k);
      if (k.matches('input, select, textarea, button, img, svg, canvas, video, figure')) return r.left;
      if (H.isBoxy(k)) {
        const t = [k, ...k.querySelectorAll('*')].slice(0, 60).flatMap((e) => H.textRects(e));
        if (t.length) return Math.min(...t.map((x) => x.left));
      }
      return r.left + (parseFloat(s.paddingLeft) || 0) + (parseFloat(s.borderLeftWidth) || 0);
    };
    const rails = [];
    for (const k of leaves) {
      const edge = edgeOf(k);
      if (!rails.some((r) => Math.abs(r.x - edge) <= 5)) rails.push({ x: edge, k });
    }
    if (rails.length <= cap) return [];
    return [H.v(root, `${rails.length} rails at x = ${rails.map((r) => Math.round(r.x)).sort((a, b) => a - b).join(', ')}`, 'Snap sections to one shared container edge (same max-width + padding-inline) and align card content to it.', `<= ${cap}`)];
  }, { vp: ctx.viewport });
}
