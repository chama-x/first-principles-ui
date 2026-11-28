// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_22_VIZ_INK_COLLISION_CLIP: Prevents SVG <text> labels inside [data-viz] from colliding (> 1.5px OBB SAT overlap) or clipping outside the <svg> viewport (> 2.0px) across 1280px, 680px, and 390px, and warns on > 15° label rotation.
export const id = "viz-label-collision";
export const ruleId = "LAW_22_VIZ_INK_COLLISION_CLIP";
export const name = "Keep chart labels clear";
export const plainName = "SVG Chart Label Non-Overlap and Viewport Containment";
export const category = "Layout";
export const severity = "error";
export const mode = "verified";
export const provenance = "standard";
export const threshold = "SVG labels overlap <= 1.5px, clip <= 2px, rotation <= 15°";
export const rule = "Give labels room inside the chart.";
export const rationale = "Prevents SVG <text> labels inside [data-viz] from colliding (> 1.5px OBB SAT overlap) or clipping outside the <svg> viewport (> 2.0px) across 1280px, 680px, and 390px, and warns on > 15° label rotation.";
export const escapeHatch = "widen SVG viewBox / prune ticks";
export const docsSlug = "data-viz";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const svg of document.querySelectorAll('[data-viz] svg, svg[data-viz]')) {
      if (!H.isVisible(svg)) continue;
      const sr = svg.getBoundingClientRect();
      const texts = [...svg.querySelectorAll('text')].filter((t) => (t.textContent || '').trim()).map((t) => ({ t, r: t.getBoundingClientRect() }));
      let reported = 0;
      for (let i = 0; i < texts.length && reported < 3; i++) for (let j = i + 1; j < texts.length; j++) {
        const o = H.overlap(texts[i].r, texts[j].r);
        if (o.w > 1.5 && o.h > 1.5) { out.push(H.v(texts[i].t, `label overlaps "${texts[j].t.textContent.trim()}" by ${o.w.toFixed(1)}x${o.h.toFixed(1)}px`, 'Prune ticks, shorten labels, or widen the viewBox so labels do not collide.', '<= 1.5px')); reported++; break; }
      }
      for (const { t, r } of texts) {
        const clip = Math.max(sr.left - r.left, r.right - sr.right, sr.top - r.top, r.bottom - sr.bottom);
        if (clip > 2 && H.cs(svg).overflow !== 'visible') { out.push(H.v(t, `label clipped ${clip.toFixed(1)}px outside the svg`, 'Add viewBox padding or text-anchor: end on edge labels.', '<= 2px')); break; }
      }
      for (const { t } of texts) {
        const tf = t.getAttribute('transform') || H.cs(t).transform;
        const m = /rotate\(\s*(-?[\d.]+)/.exec(tf || '');
        if (m && Math.abs(parseFloat(m[1])) > 15) { out.push(H.v(t, `label rotated ${m[1]}°`, 'Avoid steep label rotation; abbreviate or thin the ticks instead.', '<= 15°')); break; }
      }
    }
    return out;
  }, { vp: ctx.viewport });
}
