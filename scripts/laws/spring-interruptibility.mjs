// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_30_SPRING_INTERRUPTIBILITY: Flags interactive overlays, drawers, sheets, and popovers using non-interruptible CSS @keyframes instead of interruptible springs/transitions, and flags unanchored zero-scale entrances (scale < 0.85).
export const id = "spring-interruptibility";
export const ruleId = "LAW_30_SPRING_INTERRUPTIBILITY";
export const name = "Let people change direction";
export const plainName = "Non-Interruptible Keyframes & Zero-Scale Entrance on Interactive Overlays";
export const category = "Interaction";
export const severity = "error";
export const mode = "heuristic";
export const provenance = "heuristic";
export const threshold = "Overlays animate with interruptible transitions/springs, not @keyframes; entrance scale >= 0.85";
export const rule = "An interaction should respond before motion ends.";
export const rationale = "Flags interactive overlays, drawers, sheets, and popovers using non-interruptible CSS @keyframes instead of interruptible springs/transitions, and flags unanchored zero-scale entrances (scale < 0.85).";
export const escapeHatch = "[data-spinner], [data-marquee]";
export const docsSlug = "spring-gesture-physics";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    const kfs = H.keyframes();
    const OVERLAY = 'dialog, [role="dialog"], [role="alertdialog"], [popover], [role="menu"], [role="listbox"], [data-sheet], [data-drawer], [data-popover], .drawer, .sheet, .popover, .modal';
    for (const el of document.querySelectorAll(OVERLAY)) {
      if (el.closest('[data-spinner], [data-marquee]')) continue;
      const s = H.cs(el);
      if (s.animationName && s.animationName !== 'none') {
        out.push(H.v(el, `overlay uses @keyframes ${s.animationName}`, 'Drive overlays with CSS transitions (or a spring) on transform/opacity toggled by state, so a reversed gesture can interrupt mid-flight.'));
        for (const name of s.animationName.split(',').map((x) => x.trim())) {
          const kf = kfs.get(name);
          if (!kf) continue;
          for (const frame of kf.cssRules) {
            const m = /scale\(\s*([\d.]+)/.exec(frame.style.transform || '') || /^([\d.]+)/.exec(frame.style.scale || '');
            if (m && parseFloat(m[1]) < 0.85 && /^(0%|from)/.test(frame.keyText)) out.push(H.v(el, `entrance starts at scale(${m[1]})`, 'Start overlay entrances at scale(0.95)+ from a transform-origin anchored to the trigger.', '>= 0.85'));
          }
        }
      }
    }
    return out;
  }, { vp: ctx.viewport });
}
