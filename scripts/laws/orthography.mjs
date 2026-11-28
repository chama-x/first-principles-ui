// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_33_TYPOGRAPHIC_ORTHOGRAPHY_AND_HYGIENE: Bans ALL-CAPS shouting on UI controls/headings >= 14px (exempting 10-13px eyebrows) and flags raw ASCII double-hyphens, triple-dots, or decorative AI emojis in workspace UI.
export const id = "orthography";
export const ruleId = "LAW_33_TYPOGRAPHIC_ORTHOGRAPHY_AND_HYGIENE";
export const name = "Write labels consistently";
export const plainName = "Sentence-Case UI & Typographic Orthography Hygiene";
export const category = "Type & data";
export const severity = "error";
export const mode = "heuristic";
export const provenance = "research";
export const threshold = "No ALL-CAPS on >= 14px controls/headings; no \"--\", \"...\", or decorative emoji in UI copy";
export const rule = "Use sentence case and consistent punctuation.";
export const rationale = "Bans ALL-CAPS shouting on UI controls/headings >= 14px (exempting 10-13px eyebrows) and flags raw ASCII double-hyphens, triple-dots, or decorative AI emojis in workspace UI.";
export const escapeHatch = "[data-editorial-caps], code, pre";
export const docsSlug = "display-tracking";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2728}\u{26A1}\u{2705}\u{1F680}]/u;
    for (const el of H.textElements()) {
      if (el.closest('[data-editorial-caps], code, pre, kbd, samp, [data-legal]')) continue;
      const s = H.cs(el);
      const t = H.ownText(el);
      const size = parseFloat(s.fontSize);
      if (el.matches('button, a, h1, h2, h3, h4, h5, h6, label, [role="button"], th') && size >= 14) {
        const letters = t.replace(/[^A-Za-z]/g, '');
        const caps = s.textTransform === 'uppercase' || (letters.length >= 6 && letters === letters.toUpperCase() && /\s/.test(t));
        if (caps && letters.length >= 4) out.push(H.v(el, `ALL-CAPS at ${size}px`, 'Use sentence case for controls and headings >= 14px; keep caps for 10–13px eyebrows.'));
      }
      if (/(^|[^-])--([^-]|$)/.test(t)) out.push(H.v(el, 'ASCII "--"', 'Use an en dash (–) or em dash (—).'));
      else if (/\.\.\./.test(t)) out.push(H.v(el, 'ASCII "..."', 'Use the ellipsis character (…).'));
      if (EMOJI.test(t)) out.push(H.v(el, 'decorative emoji in UI copy', 'Remove decorative emoji; use a real icon only when it carries meaning.'));
    }
    return out;
  }, { vp: ctx.viewport });
}
