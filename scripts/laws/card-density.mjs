// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_02_SUBITIZING_OVERLOAD: Caps the number of leaf text/icon elements inside sibling summary cards proportional to each card’s pixel area and row share (3–4 items for compact cards, up to 9 for anchor cards).
export const id = "card-density";
export const ruleId = "LAW_02_SUBITIZING_OVERLOAD";
export const name = "Keep cards easy to scan";
export const plainName = "Card Content Item Limit";
export const category = "Information";
export const severity = "error";
export const mode = "heuristic";
export const provenance = "heuristic";
export const threshold = "Atoms per card: <= 4 compact (<= 34% of row), <= 6 medium, <= 9 anchor (>= 35% of group area or > 55% of row)";
export const rule = "Show the essentials before secondary details.";
export const rationale = "Caps the number of leaf text/icon elements inside sibling summary cards proportional to each card’s pixel area and row share (3–4 items for compact cards, up to 9 for anchor cards).";
export const escapeHatch = "[data-viz], table, widen card";
export const docsSlug = "card-density";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    const atomsOf = (card) => {
      let n = 0;
      const walk = (el) => {
        for (const k of el.children) {
          if (!H.isVisible(k)) continue;
          if (k.matches('svg, img, canvas, video, [class*="icon"], i')) { n++; continue; }
          if (k.matches('table, [data-viz]')) { n++; continue; }
          if (H.ownText(k) || k.matches('input, select, textarea, button')) { n++; if (!k.children.length) continue; }
          walk(k);
        }
      };
      if (H.ownText(card)) n++;
      walk(card);
      return n;
    };
    for (const { parent, cards } of H.cardGroups(2)) {
      if (parent.closest('[data-viz], form')) continue;
      const areas = cards.map((c) => { const r = c.getBoundingClientRect(); return r.width * r.height; });
      const total = areas.reduce((a, b) => a + b, 0);
      const pw = parent.getBoundingClientRect().width || 1;
      cards.forEach((c, i) => {
        if (c.querySelector('table, [data-viz], form')) return;
        const share = areas[i] / total;
        const wShare = c.getBoundingClientRect().width / pw;
        const cap = share >= 0.35 || wShare > 0.55 ? 9 : wShare > 0.34 ? 6 : 4;
        const n = atomsOf(c);
        if (n > cap) out.push(H.v(c, `${n} atoms (card spans ${(wShare * 100).toFixed(0)}% of the row, ${(share * 100).toFixed(0)}% of the group)`, 'Cut to label + figure + one delta; move the rest behind a detail view.', `<= ${cap}`));
      });
    }
    return out;
  }, { vp: ctx.viewport });
}
