// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_24_CVD_PALETTE_SEPARABILITY: Warns when distinct categorical series colors inside a [data-viz] chart collapse below 0.075 OKLab Euclidean distance under Deuteranopia simulation.
export const id = "cvd-palette-separability";
export const ruleId = "LAW_24_CVD_PALETTE_SEPARABILITY";
export const name = "Color is not enough";
export const plainName = "Color-Vision-Deficiency Palette Separability";
export const category = "Color & contrast";
export const severity = "warn";
export const mode = "verified";
export const provenance = "research";
export const threshold = "Categorical series colours >= 0.075 OKLab distance under deuteranopia";
export const rule = "Label series so color is not the only clue.";
export const rationale = "Warns when distinct categorical series colors inside a [data-viz] chart collapse below 0.075 OKLab Euclidean distance under Deuteranopia simulation.";
export const escapeHatch = "OKLab deltaE_deut >= 0.075";
export const docsSlug = "data-viz";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const viz of document.querySelectorAll('[data-viz]')) {
      const colors = new Map();
      const marks = viz.querySelectorAll('[data-series]');
      const pool = marks.length ? marks : viz.querySelectorAll('rect, path, circle, polyline, line');
      for (const m of pool) {
        if (m.closest('[data-gridline], .gridline, [data-area-fill]')) continue;
        const s = H.cs(m);
        for (const p of [s.fill, s.stroke]) {
          if (!p || p === 'none' || p.startsWith('url')) continue;
          const c = H.parseColor(p);
          if (c[3] < 0.2 || H.toOklch(c).C < 0.04) continue;
          colors.set(c.slice(0, 3).join(','), c);
        }
      }
      const list = [...colors.values()];
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = H.toOklab(H.deuteranopia(list[i])), b = H.toOklab(H.deuteranopia(list[j]));
        const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
        if (d < 0.075) out.push(H.v(viz, `rgb(${list[i].slice(0, 3).map(Math.round)}) vs rgb(${list[j].slice(0, 3).map(Math.round)}): ΔE_deut ${d.toFixed(3)}`, 'Separate series by lightness, not just hue (e.g. blue + orange), or add direct labels/patterns.', '>= 0.075'));
      }
    }
    return out;
  }, { vp: ctx.viewport });
}
