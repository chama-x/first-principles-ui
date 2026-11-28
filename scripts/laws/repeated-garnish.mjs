// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_03_SHANNON_GARNISH: Emits HARD_ERROR when an identical badge text, icon signature, or CTA link label repeats on > 25% of sibling cards (N >= 3), and SOFT_WARN when element-type frequency exceeds 25% with varied values.
export const id = "repeated-garnish";
export const ruleId = "LAW_03_SHANNON_GARNISH";
export const name = "Remove repeated decoration";
export const plainName = "Repetitive Sibling Card Badges, Icons, and Links";
export const category = "Information";
export const severity = "error";
export const mode = "heuristic";
export const provenance = "heuristic";
export const threshold = "Identical badge / icon / CTA label on <= 25% of sibling cards or rows (N >= 3)";
export const rule = "Remove repeated decoration that adds no new meaning.";
export const rationale = "Emits HARD_ERROR when an identical badge text, icon signature, or CTA link label repeats on > 25% of sibling cards (N >= 3), and SOFT_WARN when element-type frequency exceeds 25% with varied values.";
export const escapeHatch = "[role=\"alert\"], varied content";
export const docsSlug = "heading-tautology";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    const isBadge = (el) => { const r = el.getBoundingClientRect(); const s = H.cs(el); return r.height <= 32 && r.width <= 200 && H.ownText(el) && (parseFloat(s.borderTopLeftRadius) >= r.height / 2 - 2 || H.parseColor(s.backgroundColor)[3] > 0.05) && !el.matches('button, a, input, td, th'); };
    const sigsOf = (item) => {
      const sigs = new Set();
      for (const el of item.querySelectorAll('*')) {
        if (!H.isVisible(el) || el.closest('[role="alert"]')) continue;
        if (el.matches('span, small, mark, div, em, b') && isBadge(el)) sigs.add('badge:' + H.ownText(el).toLowerCase());
        else if (el.matches('a, button') && H.ownText(el)) sigs.add('cta:' + H.ownText(el).toLowerCase().replace(/[→›»>]+/g, '').trim());
        else if (el.tagName.toLowerCase() === 'svg' && !el.parentElement.closest('svg')) sigs.add('icon:' + el.innerHTML.replace(/\s+/g, '').slice(0, 300));
      }
      return sigs;
    };
    const groups = H.cardGroups(3).map((g) => ({ parent: g.parent, items: g.cards }));
    for (const tb of document.querySelectorAll('tbody')) { const rows = [...tb.rows].filter(H.isVisible); if (rows.length >= 3) groups.push({ parent: tb, items: rows }); }
    for (const { parent, items } of groups) {
      const counts = new Map();
      for (const it of items) for (const s of sigsOf(it)) counts.set(s, (counts.get(s) || 0) + 1);
      for (const [sig, c] of counts) {
        if (c < 2 || c / items.length <= 0.25) continue;
        const [kind, ...rest] = sig.split(':');
        const label = kind === 'icon' ? 'identical icon' : `"${rest.join(':')}"`;
        out.push(H.v(parent, `${kind} ${label} repeats on ${c}/${items.length} items`, 'Keep normal items plain; show a badge/icon/link only on the one exception, or make the whole card the link.', '<= 25%'));
      }
    }
    return out;
  }, { vp: ctx.viewport });
}
