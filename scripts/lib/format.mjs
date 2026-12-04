// Output formatters for the verifier: agent (compact text), json (compact, stable schema), human (TTY).
// The agent and json formats are documented in docs/OUTPUT.md. Keep both stable.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

export const SCHEMA = 'fpui-verify/1';
const VP_SHORT = { desktop: 'd', split: 's', mobile: 'm' };

/** Collapse sibling positions so `div.card:nth-of-type(2) > span` and `(3)` group together. */
export function selectorPattern(sel) {
  return String(sel).replace(/:nth-(of-type|child)\(\d+\)/g, ':nth-$1(*)');
}

const hash4 = (s) => createHash('sha1').update(s).digest('hex').slice(0, 4);

/** Stable short id for a violation group: law + 4 hex chars of its selector pattern. */
export function groupId(law, pattern) {
  return `${law}#${hash4(pattern)}`;
}

/**
 * Group a result's violations by law, then by selector pattern. Groups are stable across runs,
 * so their ids can be diffed. Errors sort before warnings; within a law, larger groups first.
 */
export function groupViolations(violations) {
  const laws = new Map();
  for (const v of violations) {
    if (!laws.has(v.law)) laws.set(v.law, { law: v.law, ruleId: v.ruleId, name: v.name, severity: v.severity, mode: v.mode, category: v.category, docs: v.docs, fixCounts: new Map(), thrCounts: new Map(), groups: new Map(), count: 0 });
    const L = laws.get(v.law);
    L.count++;
    L.fixCounts.set(v.fix, (L.fixCounts.get(v.fix) || 0) + 1);
    L.thrCounts.set(v.threshold, (L.thrCounts.get(v.threshold) || 0) + 1);
    const pattern = selectorPattern(v.selector);
    if (!L.groups.has(pattern)) L.groups.set(pattern, { id: groupId(v.law, pattern), pattern, first: v, count: 0, viewports: new Set(), fixes: new Set(), selectors: new Set() });
    const g = L.groups.get(pattern);
    g.count++;
    g.selectors.add(v.selector);
    g.fixes.add(v.fix);
    for (const vp of v.viewports || [v.viewport]) g.viewports.add(vp);
  }
  const out = [...laws.values()].map((L) => {
    const top = (m) => [...m.entries()].sort((a, b) => b[1] - a[1])[0][0];
    const groups = [...L.groups.values()].sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
    const { fixCounts, thrCounts, ...rest } = L;
    return { ...rest, fix: top(fixCounts), threshold: top(thrCounts), groups };
  });
  return out.sort((a, b) => (a.severity === b.severity ? b.count - a.count : a.severity === 'error' ? -1 : 1) || a.law.localeCompare(b.law));
}

const vpStr = (set) => ['desktop', 'split', 'mobile'].filter((v) => set.has(v)).map((v) => VP_SHORT[v]).join('');
// Same text up to numbers: a fix that only swaps a number is not worth repeating.
const sameShape = (a, b) => a.replace(/[\d.]+/g, '#') === b.replace(/[\d.]+/g, '#');
const clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);

// ---------- --changed cache ----------
export function cachePath(url) {
  const dir = process.env.FPUI_CACHE_DIR || join(tmpdir(), 'fpui-cache');
  return { dir, file: join(dir, `${hash4(url + '|' + process.cwd())}${hash4(url)}.json`) };
}

export function readCache(url) {
  const { file } = cachePath(url);
  if (!existsSync(file)) return null;
  try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return null; }
}

/** Merge this run into the cache: laws checked this run are replaced, others keep their last state. */
export function writeCache(url, lawsChecked, grouped, prev) {
  const { dir, file } = cachePath(url);
  const laws = { ...((prev && prev.laws) || {}) };
  for (const id of lawsChecked) laws[id] = [];
  for (const L of grouped) laws[L.law] = L.groups.map((g) => g.id);
  try { mkdirSync(dir, { recursive: true }); writeFileSync(file, JSON.stringify({ url, at: new Date().toISOString(), laws })); } catch { /* cache is best effort */ }
}

/** Delta against the previous run, restricted to the laws checked this run. */
export function delta(prev, lawsChecked, grouped) {
  if (!prev || !prev.laws) return null;
  const before = new Set(lawsChecked.flatMap((id) => prev.laws[id] || []));
  const now = new Set(grouped.flatMap((L) => L.groups.map((g) => g.id)));
  return {
    fixed: [...before].filter((id) => !now.has(id)).sort(),
    added: [...now].filter((id) => !before.has(id)).sort(),
    remaining: [...now].filter((id) => before.has(id)).sort(),
  };
}

// ---------- agent format ----------
/**
 * opts: { max: number (0 = unlimited), changed: delta|null, lawIds: ids checked }
 * Line 1 is always the summary. One line per law header, one line per violation group.
 */
export function formatAgent(res, opts = {}) {
  const max = opts.max ?? 30;
  const grouped = opts.grouped || groupViolations(res.violations);
  const { errors, warnings, lawsChecked } = res.summary;
  const nGroups = grouped.reduce((n, L) => n + L.groups.length, 0);
  const status = errors + warnings === 0 ? 'PASS' : 'FAIL';
  const vps = res.viewports.map((v) => VP_SHORT[v] || v).join('');
  const lines = [];
  let head = `fpui ${status} ${res.target} | ${errors}E ${warnings}W | ${grouped.length}/${lawsChecked} laws failing | ${nGroups} groups | vp ${vps}`;
  const d = opts.changed;
  if (d) head += ` | delta: ${d.fixed.length} fixed, ${d.added.length} new, ${d.remaining.length} still`;
  lines.push(head);
  if (d && d.fixed.length) lines.push(`fixed: ${d.fixed.join(' ')}`);
  const showOnly = d ? new Set(d.added) : null;
  if (d && d.remaining.length) lines.push(`still: ${d.remaining.join(' ')}`);
  let shown = 0;
  let hidden = 0;
  for (const L of grouped) {
    const groups = showOnly ? L.groups.filter((g) => showOnly.has(g.id)) : L.groups;
    if (!groups.length) continue;
    if (max && shown >= max) { hidden += groups.length; continue; }
    const sev = L.severity === 'error' ? 'E' : 'W';
    lines.push(`[${sev}] ${L.law} (${L.count}) need ${L.threshold}${L.mode === 'heuristic' ? ' ~heuristic' : ''} | fix: ${L.fix}`);
    for (const g of groups) {
      if (max && shown >= max) { hidden++; continue; }
      shown++;
      const v = g.first;
      const sel = g.selectors.size > 1 ? g.pattern : v.selector;
      const txt = v.text ? ` "${clip(v.text, 24)}"` : '';
      const more = g.count > 1 ? ` x${g.count}` : '';
      const ownFix = g.fixes.size === 1 && !sameShape([...g.fixes][0], L.fix) ? ` | fix: ${[...g.fixes][0]}` : '';
      lines.push(`  ${g.id} ${sel}${txt} = ${v.measured}${v.threshold !== L.threshold ? ` (need ${v.threshold})` : ''} @${vpStr(g.viewports)}${more}${ownFix}`);
    }
  }
  if (hidden) lines.push(`+${hidden} more groups hidden (--max-violations 0 shows all; --only <law> narrows)`);
  for (const e of res.checkErrors) lines.push(`! ${e.law}@${VP_SHORT[e.viewport] || e.viewport}: ${e.error}`);
  for (const h of res.hatchWarnings || []) lines.push(`? hatch ${h.attr} ${h.root ? 'on <html>/<body>' : `covers ${h.pct}% of page`}: exempts laws wholesale; scope it to the specific element`);
  if (status === 'FAIL' && !d) lines.push('next: fix, then re-run with --changed --only ' + grouped.map((L) => L.law).join(','));
  return lines.join('\n');
}

// ---------- json format ----------
/**
 * Compact JSON, stable schema fpui-verify/1 (docs/OUTPUT.md). Law metadata appears once in `laws[]`;
 * each violation carries only what varies: id, law, selector, text, measured, viewports, and
 * threshold/fix only when they differ from the law-level value.
 */
export function toJson(res, grouped, changed) {
  grouped = grouped || groupViolations(res.violations);
  const idOf = new Map();
  const byLaw = new Map(grouped.map((L) => [L.law, L]));
  for (const L of grouped) for (const g of L.groups) for (const s of g.selectors) idOf.set(`${L.law}|${s}`, g.id);
  return {
    schema: SCHEMA,
    target: res.target,
    url: res.url,
    status: res.summary.errors + res.summary.warnings === 0 ? 'pass' : 'fail',
    viewports: res.viewports,
    summary: { errors: res.summary.errors, warnings: res.summary.warnings, lawsChecked: res.summary.lawsChecked, lawsViolated: res.summary.lawsViolated, groups: grouped.reduce((n, L) => n + L.groups.length, 0) },
    laws: grouped.map((L) => ({ law: L.law, ruleId: L.ruleId, name: L.name, severity: L.severity, mode: L.mode, category: L.category, threshold: L.threshold, fix: L.fix, docs: L.docs, count: L.count })),
    violations: res.violations.map((v) => {
      const L = byLaw.get(v.law);
      const o = { id: idOf.get(`${v.law}|${v.selector}`), law: v.law, selector: v.selector };
      if (v.text) o.text = v.text;
      o.measured = v.measured;
      if (v.threshold !== L.threshold) o.threshold = v.threshold;
      if (v.fix !== L.fix) o.fix = v.fix;
      o.viewports = v.viewports;
      return o;
    }),
    checkErrors: res.checkErrors,
    ...(res.hatchWarnings && res.hatchWarnings.length ? { hatchWarnings: res.hatchWarnings } : {}),
    ...(changed ? { delta: changed } : {}),
  };
}
