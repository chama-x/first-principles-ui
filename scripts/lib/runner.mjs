// Shared runner for the First Principles UI verifier.
import { readFileSync, existsSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { LAWS, selectLaws } from '../laws/index.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const HELPERS = readFileSync(join(HERE, 'dom-helpers.js'), 'utf8');

export const VIEWPORTS = {
  desktop: { name: 'desktop', width: 1280, height: 800 },
  split: { name: 'split', width: 680, height: 900 },
  mobile: { name: 'mobile', width: 390, height: 844 },
};

// Escape-hatch audit: attributes that exempt content from laws. Flags blanket use (gaming).
const HATCHES = '[data-viz], [data-mono], [data-onboarding], [data-art-canvas], [data-desktop-only], [data-mode="showcase"], [data-mode="expressive"], [data-mode="workspace"]';
const HATCH_AUDIT = `((sel) => {
  const de = document.documentElement;
  const total = Math.max(1, de.scrollWidth * de.scrollHeight);
  const out = [];
  const byAttr = {};
  for (const el of document.querySelectorAll(sel)) {
    const attr = (sel.split(', ').find((s) => el.matches(s)) || '').replace(/[\\[\\]]/g, '');
    (byAttr[attr] = byAttr[attr] || []).push(el);
  }
  for (const [attr, els] of Object.entries(byAttr)) {
    const top = els.filter((e) => !els.some((o) => o !== e && o.contains(e)));
    const area = top.reduce((n, e) => { const r = e.getBoundingClientRect(); return n + r.width * r.height; }, 0);
    const pct = Math.round(Math.min(1, area / total) * 100);
    const root = top.some((e) => e === de || e === document.body);
    if (root || pct >= 60) out.push({ attr, count: els.length, pct, root });
  }
  return out;
})(${JSON.stringify(HATCHES)})`;

// Collect layout-shift entries from the first paint on.
const CLS_INIT = `(() => {
  window.__fpuiCLS = { value: 0, sources: [] };
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (e.hadRecentInput) continue;
        window.__fpuiCLS.value += e.value;
        for (const s of e.sources || []) if (s.node) window.__fpuiCLS.sources.push(s.node);
      }
    }).observe({ type: 'layout-shift', buffered: true });
  } catch {}
})();`;

export async function loadPlaywright() {
  const tries = ['playwright', 'playwright-core'];
  for (const name of tries) {
    try { return await import(name); } catch { /* try next */ }
  }
  const paths = (process.env.NODE_PATH || '').split(process.platform === 'win32' ? ';' : ':').filter(Boolean);
  for (const p of paths) {
    for (const name of tries) {
      const entry = join(p, name, 'index.mjs');
      if (existsSync(entry)) return import(pathToFileURL(entry).href);
    }
  }
  const err = new Error('Playwright is not installed. Run: npm install -D playwright && npx playwright install chromium');
  err.code = 'NO_PLAYWRIGHT';
  throw err;
}

export async function launchBrowser() {
  const pw = await loadPlaywright();
  const chromium = pw.chromium || (pw.default && pw.default.chromium);
  const attempts = [
    () => chromium.launch({ headless: true }),
    () => chromium.launch({ channel: 'chrome', headless: true }),
  ];
  for (const p of ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']) {
    if (existsSync(p)) attempts.push(() => chromium.launch({ executablePath: p, headless: true }));
  }
  let last;
  for (const a of attempts) {
    try { return await a(); } catch (e) { last = e; }
  }
  throw new Error(`No usable Chromium found (${last && last.message.split('\n')[0]}). Run: npx playwright install chromium`);
}

export function toUrl(target) {
  if (/^(https?|file|data):/i.test(target)) return target;
  const abs = resolve(target);
  if (existsSync(abs)) return pathToFileURL(abs).href;
  return `http://${target}`;
}

function dedupe(violations) {
  const map = new Map();
  for (const v of violations) {
    const key = `${v.law}|${v.selector}|${v.measured.replace(/[\d.]+/g, '#')}`;
    const prev = map.get(key);
    if (prev) { if (!prev.viewports.includes(v.viewport)) prev.viewports.push(v.viewport); }
    else map.set(key, { ...v, viewports: [v.viewport] });
  }
  return [...map.values()].map(({ viewport, ...rest }) => rest);
}

/**
 * Verify one page. Returns { target, url, viewports, lawsChecked, violations, summary }.
 * opts: { viewports: ['desktop','split','mobile'], only: ['law-id', ...], browser, settleMs }
 */
export async function verify(target, opts = {}) {
  const vpNames = opts.viewports && opts.viewports.length ? opts.viewports : Object.keys(VIEWPORTS);
  for (const n of vpNames) if (!VIEWPORTS[n]) throw new Error(`Unknown viewport "${n}" (use desktop, split, mobile)`);
  const laws = selectLaws(opts.only);
  const url = toUrl(target);
  const ownBrowser = !opts.browser;
  const browser = opts.browser || (await launchBrowser());
  const raw = [];
  const errors = [];
  const hatchMap = new Map();
  try {
    for (const name of vpNames) {
      const vp = VIEWPORTS[name];
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, bypassCSP: true, reducedMotion: 'no-preference' });
      await context.addInitScript(CLS_INIT);
      const page = await context.newPage();
      try {
        // domcontentloaded is the hard gate; `load` is best-effort so pages with a hanging
        // beacon/image/stream are still verified instead of failing the whole run.
        const t = opts.timeout || 30000;
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: t });
        await page.waitForLoadState('load', { timeout: Math.min(t, 8000) }).catch(() => {});
        await page.evaluate(() => document.fonts && document.fonts.ready).catch(() => {});
        await page.waitForTimeout(opts.settleMs ?? 400);
        await page.evaluate(HELPERS);
        try {
          for (const h of await page.evaluate(HATCH_AUDIT)) hatchMap.set(h.attr, { ...(hatchMap.get(h.attr) || {}), ...h, pct: Math.max(h.pct, (hatchMap.get(h.attr) || {}).pct || 0) });
        } catch { /* audit is best effort */ }
        for (const law of laws) {
          if (!law.viewports.includes(name)) continue;
          try {
            const found = await law.check(page, { viewport: vp, law });
            for (const f of found || []) {
              raw.push({
                law: law.id, ruleId: law.ruleId, name: law.name, category: law.category, severity: law.severity, mode: law.mode,
                selector: f.selector, text: f.text || '', measured: f.measured, threshold: f.threshold || law.threshold,
                fix: f.fix, docs: law.docs, viewport: name,
              });
            }
          } catch (e) {
            errors.push({ law: law.id, viewport: name, error: e.message.split('\n')[0] });
          }
        }
      } finally {
        await context.close();
      }
    }
  } finally {
    if (ownBrowser) await browser.close();
  }
  const violations = dedupe(raw);
  const summary = {
    errors: violations.filter((v) => v.severity === 'error').length,
    warnings: violations.filter((v) => v.severity === 'warn').length,
    lawsChecked: laws.length,
    lawsViolated: [...new Set(violations.map((v) => v.law))],
  };
  return { target, url, viewports: vpNames, violations, summary, checkErrors: errors, hatchWarnings: [...hatchMap.values()] };
}

export { LAWS };
