// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_32_ZERO_BIT_COPY_SLOP: Flags zero-bit copy slop in forms, cards, and helper captions: label-caption stem duplication (>= 55%) and defensive hedging / bug-fix scar tissue / permission-slip filler.
export const id = "zero-bit-copy";
export const ruleId = "LAW_32_ZERO_BIT_COPY_SLOP";
export const name = "Make every line useful";
export const plainName = "Zero-Bit Copy Slop, Label-Restating Captions & Scar-Tissue Hedging";
export const category = "Information";
export const severity = "error";
export const mode = "heuristic";
export const provenance = "heuristic";
export const threshold = "Helper text shares < 55% stems with its label; no hedging/scar-tissue filler";
export const rule = "Cut captions that only repeat a label.";
export const rationale = "Flags zero-bit copy slop in forms, cards, and helper captions: label-caption stem duplication (>= 55%) and defensive hedging / bug-fix scar tissue / permission-slip filler.";
export const escapeHatch = "[data-legal], [role=\"alert\"]";
export const docsSlug = "heading-tautology";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    const stems = (t) => t.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !/^(the|and|for|your|you|this|that|with|are|our)$/.test(w)).map((w) => w.replace(/(ing|ed|es|s)$/, ''));
    for (const input of H.allVisible('input, select, textarea')) {
      const label = input.id ? document.querySelector(`label[for="${CSS.escape(input.id)}"]`) : input.closest('label');
      const descIds = (input.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
      const helpers = descIds.map((id) => document.getElementById(id)).filter(Boolean);
      if (!helpers.length && input.nextElementSibling && input.nextElementSibling.matches('small, p, .help, .hint, [class*="help"], [class*="hint"]')) helpers.push(input.nextElementSibling);
      if (!label) continue;
      const ls = stems(label.innerText);
      for (const hp of helpers) {
        if (hp.closest('[data-legal], [role="alert"]')) continue;
        const hs = stems(hp.innerText);
        if (!ls.length || !hs.length) continue;
        const shared = ls.filter((w) => hs.includes(w)).length / ls.length;
        if (shared >= 0.55) out.push(H.v(hp, `helper repeats ${(shared * 100).toFixed(0)}% of label "${label.innerText.trim()}"`, 'Delete helper text that restates the label; keep only constraints the user cannot infer (format, limits).', '< 55%'));
      }
    }
    const SLOP = /\b(please note|note that|don['’]t worry|rest assured|feel free to|we['’]ll never share|we will never share|simply (enter|click|select)|here you can|this section (shows|lets|allows)|this is where you|click here|as needed|if applicable|(fixed|resolved) (an|the) issue|no longer (crashes|breaks|fails))\b/i;
    for (const el of H.textElements()) {
      if (el.closest('[data-legal], [role="alert"], code, pre, script')) continue;
      const t = H.ownText(el);
      const m = SLOP.exec(t);
      if (m) out.push(H.v(el, `filler phrase "${m[0]}"`, 'Cut hedging and scar-tissue copy; state the fact or delete the line.'));
    }
    return out;
  }, { vp: ctx.viewport });
}
