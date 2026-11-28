// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_29_HIGH_FREQ_MOTION_TAX: Flags animations on high-frequency keyboard command palettes (>30ms) and detects double-nested entrance stagger where both parent container and >=3 children carry stagger delays.
export const id = "high-freq-motion";
export const ruleId = "LAW_29_HIGH_FREQ_MOTION_TAX";
export const name = "Keep frequent actions still";
export const plainName = "High-Frequency Keyboard Motion & Double-Entrance Stagger";
export const category = "Interaction";
export const severity = "error";
export const mode = "heuristic";
export const provenance = "heuristic";
export const threshold = "Command palettes animate <= 30ms; no double-nested entrance stagger (parent + >= 3 children)";
export const rule = "Skip entrances on menus used over and over.";
export const rationale = "Flags animations on high-frequency keyboard command palettes (>30ms) and detects double-nested entrance stagger where both parent container and >=3 children carry stagger delays.";
export const escapeHatch = "[data-onboarding], data-mode=\"showcase\"";
export const docsSlug = "interaction-frequency";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    if (document.querySelector('[data-mode="showcase"]')) return out;
    for (const pal of document.querySelectorAll('[cmdk-root], [data-command-palette], [role="dialog"][aria-label*="command" i], [role="combobox"][aria-label*="command" i]')) {
      if (pal.closest('[data-onboarding]')) continue;
      for (const el of [pal, ...pal.querySelectorAll('*')]) {
        const s = H.cs(el);
        const tr = Math.max(...H.msList(s.transitionDuration));
        const an = s.animationName !== 'none' ? Math.max(...H.msList(s.animationDuration)) : 0;
        const m = Math.max(tr, an);
        if (m > 30) { out.push(H.v(el, `${Math.round(m)}ms motion on a keyboard command surface`, 'Open/close command palettes instantly (<= 30ms); keyboard users repeat this hundreds of times a day.', '<= 30ms')); break; }
      }
    }
    const delayOf = (el) => { const s = H.cs(el); return Math.max(...H.msList(s.animationDelay), ...H.msList(s.transitionDelay)); };
    for (const parent of document.querySelectorAll('*')) {
      if (parent.closest('[data-onboarding]')) continue;
      if (delayOf(parent) <= 0) continue;
      const kids = [...parent.children].filter((k) => delayOf(k) > 0);
      if (kids.length >= 3 && new Set(kids.map(delayOf)).size >= 2) out.push(H.v(parent, `container delayed ${Math.round(delayOf(parent))}ms and ${kids.length} children staggered`, 'Stagger one level only (children, capped ~50ms each, total <= 300ms).'));
    }
    return out;
  }, { vp: ctx.viewport });
}
