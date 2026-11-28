// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_19_TEXT_INK_COLLISION: Ensures rendered text line boxes and interactive controls never physically collide or overlap on screen.
export const id = "text-ink-collision";
export const ruleId = "LAW_19_TEXT_INK_COLLISION";
export const name = "Leave room for controls";
export const plainName = "Non-Overlapping Text and Controls";
export const category = "Layout";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "0px overlap between text line boxes of different elements, or text and foreign controls";
export const rule = "Keep text and actions in separate space.";
export const rationale = "Ensures rendered text line boxes and interactive controls never physically collide or overlap on screen.";
export const escapeHatch = "[data-viz], svg";
export const docsSlug = "ink-disjointness";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const items = [];
    for (const el of H.textElements()) {
      if (el.closest('svg, [data-viz], [aria-hidden="true"]')) continue;
      for (const r of H.textRects(el)) items.push({ el, r });
    }
    for (const el of H.allVisible('button, a, input, select, textarea, [role="button"]')) {
      if (el.closest('svg, [data-viz]')) continue;
      const r = el.getBoundingClientRect();
      items.push({ el, r, control: true });
    }
    const out = [];
    const seen = new Set();
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      if (a.control && b.control) continue;
      const o = H.overlap(a.r, b.r);
      if (o.w < 2 || o.h < 2) continue;
      // skip pairs where one side is painted over by an opaque layer (modals, sticky bars)
      const cx = Math.max(a.r.left, b.r.left) + o.w / 2, cy = Math.max(a.r.top, b.r.top) + o.h / 2;
      const inView = cx >= 0 && cy >= 0 && cx < innerWidth && cy < innerHeight;
      const top = inView ? document.elementFromPoint(cx, cy) : null;
      if (inView) {
        if (!top) continue;
        const front = a.el.contains(top) || top.contains(a.el) ? a.el : b.el.contains(top) || top.contains(b.el) ? b.el : null;
        if (!front) continue; // both covered by something else
        const back = front === a.el ? b.el : a.el;
        let p = top, occluded = false;
        while (p && !p.contains(back)) { if (H.parseColor(H.cs(p).backgroundColor)[3] >= 0.9) { occluded = true; break; } p = p.parentElement; }
        if (occluded) continue;
      }
      const key = [H.selector(a.el), H.selector(b.el)].sort().join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(H.v(a.el, `overlaps "${H.snippet(b.el, 24)}" (${H.selector(b.el)}) by ${o.w.toFixed(0)}x${o.h.toFixed(0)}px`, 'Remove absolute positioning/negative margins, give the row a gap, and let text wrap (min-width: 0) instead of colliding.', '0px'));
    }
    return out;
  }, { vp: ctx.viewport });
}
