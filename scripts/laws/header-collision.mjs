// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_05_HEADER_BASELINE_COLLISION: Flags horizontal flex rows where a heading and sibling controls collide (< 14px gap), overflow, or use fragile baseline alignment on long dynamic titles.
export const id = "header-collision";
export const ruleId = "LAW_05_HEADER_BASELINE_COLLISION";
export const name = "Give headings room";
export const plainName = "Heading and Sibling Control Clearance";
export const category = "Interaction";
export const severity = "error";
export const mode = "heuristic";
export const provenance = "heuristic";
export const threshold = "Heading ↔ sibling control gap >= 14px; no overflow; no baseline alignment on wrapping titles";
export const rule = "Separate a heading from its neighboring action.";
export const rationale = "Flags horizontal flex rows where a heading and sibling controls collide (< 14px gap), overflow, or use fragile baseline alignment on long dynamic titles.";
export const escapeHatch = "flex-col or >= 14px gap";
export const docsSlug = "alignment-axes";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const row of H.allVisible('*')) {
      const s = H.cs(row);
      if (!s.display.includes('flex') || s.flexDirection.startsWith('column')) continue;
      const kids = [...row.children].filter(H.isVisible);
      const h = kids.find((k) => k.matches('h1, h2, h3, h4, h5, h6, [role="heading"]'));
      if (!h) continue;
      const controls = kids.filter((k) => k !== h && (k.matches('button, a, input, select, [role="button"]') || k.querySelector('button, a, input, select, [role="button"]')));
      if (!controls.length) continue;
      const tr = H.unionRect(H.textRects(h)) || h.getBoundingClientRect();
      const hs = H.cs(h);
      if (h.scrollWidth > h.clientWidth + 1 && hs.overflowX === 'visible') { out.push(H.v(h, 'heading text overflows its flex slot', 'Let the heading wrap (min-width: 0) and stack the row on narrow widths.')); continue; }
      for (const c of controls) {
        const cr = c.getBoundingClientRect();
        if (Math.min(tr.bottom, cr.bottom) - Math.max(tr.top, cr.top) <= 0) continue; // different line
        const gap = cr.left >= tr.left ? cr.left - tr.right : tr.left - cr.right;
        if (gap < 14) { out.push(H.v(h, `${gap.toFixed(1)}px between heading and "${H.snippet(c, 20)}"`, 'Give the row gap >= 14px and switch to flex-direction: column on narrow containers.', '>= 14px')); break; }
      }
      const lh = parseFloat(hs.lineHeight) || parseFloat(hs.fontSize) * 1.2;
      if (s.alignItems === 'baseline' && h.getBoundingClientRect().height > lh * 1.5) out.push(H.v(h, 'baseline-aligned row with a wrapping heading', 'Use align-items: flex-start (or a stacked layout) for dynamic titles.'));
    }
    return out;
  }, { vp: ctx.viewport });
}
