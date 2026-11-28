// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_13_PROSE_MEASURE: Constrains prose <p> elements to <= 36em (~65–68ch) wide so readers do not lose their place during eye return sweeps.
export const id = "prose-measure";
export const ruleId = "LAW_13_PROSE_MEASURE";
export const name = "Keep lines comfortable";
export const plainName = "Maximum Prose Line Length";
export const category = "Interaction";
export const severity = "error";
export const mode = "verified";
export const provenance = "research";
export const threshold = "Prose <p> line length <= 36em or <= 68ch";
export const rule = "Limit the width of long paragraphs.";
export const rationale = "Constrains prose <p> elements to <= 36em (~65–68ch) wide so readers do not lose their place during eye return sweeps.";
export const escapeHatch = "max-width: 65ch, [data-mono]";
export const docsSlug = "display-tracking";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const p of H.allVisible('p')) {
      if (p.closest('[data-mono], table, [data-viz]')) continue;
      if ((p.innerText || '').trim().length < 120) continue;
      const tr = H.unionRect([p, ...p.querySelectorAll('*')].flatMap((e) => H.textRects(e)));
      if (!tr) continue;
      const s = H.cs(p);
      const em = tr.width / parseFloat(s.fontSize);
      const ctx = document.createElement('canvas').getContext('2d');
      ctx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const ch = tr.width / (ctx.measureText('0').width || parseFloat(s.fontSize) * 0.5);
      if (em > 36.5 && ch > 68.5) out.push(H.v(p, `${em.toFixed(1)}em / ${Math.round(ch)}ch line length`, 'Cap prose with max-width: 65ch (or 36em).', '<= 36em (~65–68ch)'));
    }
    return out;
  }, { vp: ctx.viewport });
}
