// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_04_BOUNDARY_EXCLUSIVITY: Permits pairing subtle surface elevation (0.65) with a 1px hairline border (0.50 -> 1.15 <= 1.25), but blocks combining outer drop-shadows (0.95) or thick accent borders with visible borders (1.45+ > 1.25).
export const id = "boundary-exclusivity";
export const ruleId = "LAW_04_BOUNDARY_EXCLUSIVITY";
export const name = "Choose one boundary";
export const plainName = "Card Border, Elevation, and Shadow Energy Limit";
export const category = "Interaction";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "Boundary energy Eb <= 1.25 (hairline 0.50, strong border 0.80, subtle elevation 0.65, drop shadow 0.95)";
export const rule = "Use only as much boundary as the surface needs.";
export const rationale = "Permits pairing subtle surface elevation (0.65) with a 1px hairline border (0.50 -> 1.15 <= 1.25), but blocks combining outer drop-shadows (0.95) or thick accent borders with visible borders (1.45+ > 1.25).";
export const escapeHatch = "single border or shadow cue";
export const docsSlug = "card-boundaries";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const el of H.allVisible('*')) {
      const s = H.cs(el);
      const shadows = H.parseShadows(s.boxShadow).filter((x) => !x.inset);
      if (!shadows.length) continue;
      const sides = H.borderSides(s).filter((b) => b.visible);
      if (!sides.length) continue;
      const surface = H.parentBg(el) || [255, 255, 255, 1];
      const strong = sides.some((b) => b.width >= 2 || H.wcagRatio(H.blend(b.color, surface), surface) >= 3);
      const borderE = strong ? 0.8 : 0.5;
      const subtle = shadows.every((x) => x.blur <= 4 && Math.abs(x.y) <= 2 && x.color[3] <= 0.12);
      const shadowE = subtle ? 0.65 : 0.95;
      const eb = borderE + shadowE;
      if (eb > 1.25) out.push(H.v(el, `Eb ${eb.toFixed(2)} (${strong ? 'strong' : 'hairline'} border + ${subtle ? 'subtle' : 'drop'} shadow)`, 'Pick one boundary cue: a 1px hairline border OR a soft shadow/surface lift, not both.', '<= 1.25'));
    }
    return out;
  }, { vp: ctx.viewport });
}
