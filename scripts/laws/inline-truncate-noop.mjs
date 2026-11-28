// Metadata mirrors the First Principles UI law registry (docs /rules). check() runs in the page via Playwright.
// LAW_19_INLINE_TRUNCATE_NOOP: Flags text-overflow: ellipsis applied to display: inline elements, which has no effect in CSS.
export const id = "inline-truncate-noop";
export const ruleId = "LAW_19_INLINE_TRUNCATE_NOOP";
export const name = "Make truncation work";
export const plainName = "No-Op Ellipsis on Inline Elements";
export const category = "Layout";
export const severity = "error";
export const mode = "verified";
export const provenance = "standard";
export const threshold = "text-overflow: ellipsis needs a block/inline-block box, overflow: hidden and nowrap (or line-clamp)";
export const rule = "Give ellipsis a width and a block box.";
export const rationale = "Flags text-overflow: ellipsis applied to display: inline elements, which has no effect in CSS.";
export const escapeHatch = "display: inline-block/block";
export const docsSlug = "ink-disjointness";
export const viewports = ["desktop", "split", "mobile"];

/** @param {import("playwright").Page} page */
export async function check(page, ctx) {
  return page.evaluate(() => {
    const H = window.__fpui;
    const out = [];
    for (const el of H.allVisible('*')) {
      const s = H.cs(el);
      if (s.textOverflow !== 'ellipsis') continue;
      const clamp = s.webkitLineClamp && s.webkitLineClamp !== 'none';
      const problems = [];
      if (s.display === 'inline') problems.push('display: inline');
      if (s.overflowX === 'visible' && s.overflow === 'visible') problems.push('overflow: visible');
      if (!clamp && s.whiteSpace !== 'nowrap' && s.whiteSpace !== 'pre' && s.textWrapMode !== 'nowrap') problems.push(`white-space: ${s.whiteSpace}`);
      if (problems.length) out.push(H.v(el, `ellipsis is a no-op (${problems.join(', ')})`, 'Use display: block|inline-block; overflow: hidden; white-space: nowrap; min-width: 0 on the flex child.'));
    }
    return out;
  }, { vp: ctx.viewport });
}
