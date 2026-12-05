// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_07_APCA_CONTRAST: Ensures all readable text (>= 12px) meets size- and weight-adjusted APCA perceptual contrast against its composited background.
export const id = "apca-contrast";
export const ruleId = "LAW_07_APCA_CONTRAST";
export const name = "Readable text";
export const plainName = "Text Perceptual Contrast (APCA)";
export const category = "Color & contrast";
export const severity = "error";
export const mode = "verified";
export const provenance = "research";
export const threshold = "|Lc| >= 75 body (<18px), >= 60 (>=18px or >=14px bold), >= 45 (>=24px or >=18.5px bold)";
export const rule = "Separate words from their background.";
export const rationale = "Ensures all readable text (>= 12px) meets size- and weight-adjusted APCA perceptual contrast against its composited background.";
export const escapeHatch = "font-size >= 24px / bold";
export const docsSlug = "text-contrast";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const el of H.textElements()) {
      if (el.closest('svg, [aria-hidden="true"]') || el.matches(':disabled, [aria-disabled="true"]')) continue;
      const s = H.cs(el);
      const size = parseFloat(s.fontSize), weight = parseInt(s.fontWeight, 10) || 400;
      if (size < 12) continue;
      const bgs = H.effectiveBgs(el);
      if (!bgs) continue;
      const fgc = H.parseColor(s.color);
      // Over a gradient, report only when the text fails against every stop (best case still fails).
      const bg = bgs.map((b) => ({ b, l: Math.abs(H.apcaLc(H.blend(fgc, b), b)) })).sort((x, y) => y.l - x.l)[0].b;
      const fg = H.blend(fgc, bg);
      const lc = Math.abs(H.apcaLc(fg, bg));
      const bold = weight >= 700;
      const min = size >= 24 || (bold && size >= 18.5) ? 45 : size >= 18 || (bold && size >= 14) ? 60 : 75;
      if (lc + 0.05 < min) out.push(H.v(el, `Lc ${lc.toFixed(1)} at ${size}px/${weight}`, `Darken the text (or lighten the surface) to reach Lc ${min}; use the step-11/12 text token.`, `|Lc| >= ${min}`));
    }
    return out;
  }, { vp: ctx.viewport });
}
