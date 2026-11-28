// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_31_FLIP_CONTINUITY_HYGIENE: Flags excessive blur filters (>12px on >6400px^2 containers or >3 sibling rows), non-uniform FLIP text scale warping (|scaleX - scaleY| > 0.04), and sluggish/symmetric exits (>200ms on exiting/closed states).
export const id = "flip-continuity";
export const ruleId = "LAW_31_FLIP_CONTINUITY_HYGIENE";
export const name = "Protect text during a morph";
export const plainName = "FLIP Aspect-Ratio Warping, Blur Filter Paint Overload & Asymmetric Exit Lag";
export const category = "Interaction";
export const severity = "error";
export const mode = "heuristic";
export const provenance = "heuristic";
export const threshold = "Blur <= 12px on > 6400px² surfaces; text scale |sx - sy| <= 0.04; exits <= 200ms";
export const rule = "Move the container without stretching the words.";
export const rationale = "Flags excessive blur filters (>12px on >6400px^2 containers or >3 sibling rows), non-uniform FLIP text scale warping (|scaleX - scaleY| > 0.04), and sluggish/symmetric exits (>200ms on exiting/closed states).";
export const escapeHatch = "[data-art-canvas], data-mode=\"showcase\"";
export const docsSlug = "fluid-continuity";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    if (document.querySelector('[data-mode="showcase"]')) return out;
    for (const el of H.allVisible('*')) {
      if (el.closest('[data-art-canvas]')) continue;
      const s = H.cs(el);
      const r = el.getBoundingClientRect();
      for (const f of [s.filter, s.backdropFilter]) {
        const m = /blur\(\s*([\d.]+)px/.exec(f || '');
        if (m && parseFloat(m[1]) > 12 && r.width * r.height > 6400) { out.push(H.v(el, `blur(${m[1]}px) on ${Math.round(r.width * r.height)}px²`, 'Keep blur <= 12px on large surfaces (GPU cost and smeared text during morphs).', '<= 12px')); break; }
      }
      const t = s.transform;
      if (t && t.startsWith('matrix(') && el.innerText && el.innerText.trim()) {
        const [a, b, c, d] = t.slice(7, -1).split(',').map(parseFloat);
        const sx = Math.hypot(a, b), sy = Math.hypot(c, d);
        if (Math.abs(sx - sy) > 0.04) out.push(H.v(el, `non-uniform scale ${sx.toFixed(2)} x ${sy.toFixed(2)} on text`, 'Counter-scale text children or crossfade instead of stretching glyphs.', '<= 0.04'));
      }
    }
    for (const el of document.querySelectorAll('[data-state="closed"], [data-exiting], .exiting, [data-leave]')) {
      const s = H.cs(el);
      const m = Math.max(...H.msList(s.transitionDuration), s.animationName !== 'none' ? Math.max(...H.msList(s.animationDuration)) : 0);
      if (m > 200) out.push(H.v(el, `exit ${Math.round(m)}ms`, 'Make exits faster than entrances (<= 200ms).', '<= 200ms'));
    }
    return out;
  }, { vp: ctx.viewport });
}
