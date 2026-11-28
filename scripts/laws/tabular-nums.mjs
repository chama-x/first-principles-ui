// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_16_TABULAR_NUM_ALIGN: Requires numeric <td> cells in tables to use font-variant-numeric: tabular-nums and text-align: right so decimal places align vertically.
export const id = "tabular-nums";
export const ruleId = "LAW_16_TABULAR_NUM_ALIGN";
export const name = "Line up the numbers";
export const plainName = "Right-Aligned Tabular Numbers in Table Cells";
export const category = "Type & data";
export const severity = "error";
export const mode = "verified";
export const provenance = "heuristic";
export const threshold = "Numeric <td> cells: font-variant-numeric: tabular-nums and text-align: right";
export const rule = "Right-align amounts and use tabular numerals.";
export const rationale = "Requires numeric <td> cells in tables to use font-variant-numeric: tabular-nums and text-align: right so decimal places align vertically.";
export const escapeHatch = "non-numeric text cell";
export const docsSlug = "tabular-ergonomics";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const t of H.allVisible('table')) {
      const bad = new Map();
      for (const row of t.querySelectorAll('tbody tr, tr')) {
        [...row.cells].forEach((cell, i) => {
          if (cell.tagName !== 'TD' || !H.isVisible(cell)) return;
          const txt = (cell.innerText || '').trim();
          if (!txt || !H.numericText(txt)) return;
          const textEl = [cell, ...cell.querySelectorAll('*')].find((e) => H.ownText(e)) || cell;
          const s = H.cs(textEl), cs = H.cs(cell);
          const probs = [];
          if (!/tabular-nums/.test(s.fontVariantNumeric)) probs.push('proportional figures');
          if (!(cs.textAlign === 'right' || cs.textAlign === 'end')) probs.push(`text-align: ${cs.textAlign}`);
          if (probs.length && !bad.has(i)) bad.set(i, { cell, probs });
        });
      }
      for (const [i, { cell, probs }] of bad) out.push(H.v(cell, `numeric column ${i + 1}: ${probs.join(', ')}`, 'td.num { font-variant-numeric: tabular-nums; text-align: right; }'));
    }
    return out;
  }, { vp: ctx.viewport });
}
