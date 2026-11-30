#!/usr/bin/env node
/**
 * first-principles-verify: Taste, as math. Render a page in Chromium at 1280x800, 680x900 and 390x844
 * and measure it against the First Principles UI laws.
 *
 * Usage: node scripts/verify.mjs <url|file.html> [options]   (see HELP below, output formats in docs/OUTPUT.md)
 * Exit codes: 0 pass, 1 violations, 2 usage or runtime error.
 */
import process from 'node:process';
import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { verify } from './lib/runner.mjs';
import { LAWS, GUIDANCE, selectLaws } from './laws/index.mjs';
import { groupViolations, formatAgent, toJson, readCache, writeCache, delta } from './lib/format.mjs';

const HELP = `first-principles-verify <url|file.html> [options]
Taste, as math: 56 measurable laws grounded in published perceptual research. Any style passes if it meets the thresholds.

  --format agent|json|human  output format (default: human on a TTY, agent otherwise)
  --json                     same as --format json (compact; add --pretty to indent)
  --max-violations N         agent format: show at most N violation groups (default 30, 0 = all). Alias --budget
  --changed                  report only the delta since the last run on this target (fixed / new / still)
  --only id,...              only these laws (law id, LAW_ rule id, docs slug, or category)
  --viewports a,b            subset of desktop (1280x800), split (680x900), mobile (390x844)
  --fail-on error|warn       exit 1 on errors only, or on any violation (default: warn)
  --explain id               print one law: threshold, basis, rationale, escape hatch, docs
  --list                     print every law with its mode, severity, basis and threshold
  -h, --help                 this help
`;

export function parseArgs(argv, isTTY = false) {
  const o = { targets: [], format: null, pretty: false, viewports: null, only: null, failOn: 'warn', list: false, max: 30, changed: false, explain: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => { const v = a.includes('=') ? a.split('=').slice(1).join('=') : argv[++i]; if (v === undefined) throw new Error(`${a} needs a value`); return v; };
    const flag = a.split('=')[0];
    if (a === '--json') o.format = 'json';
    else if (a === '--pretty') o.pretty = true;
    else if (a === '--list') o.list = true;
    else if (a === '--changed' || a === '--since-last') o.changed = true;
    else if (a === '-h' || a === '--help') o.help = true;
    else if (flag === '--format') o.format = val();
    else if (flag === '--max-violations' || flag === '--budget') { const n = Number(val()); if (!Number.isInteger(n) || n < 0) throw new Error(`${flag} must be an integer >= 0`); o.max = n; }
    else if (flag === '--explain') o.explain = val();
    else if (flag === '--viewports') o.viewports = val().split(',').map((s) => s.trim()).filter(Boolean);
    else if (flag === '--only') o.only = val().split(',').map((s) => s.trim()).filter(Boolean);
    else if (flag === '--fail-on') o.failOn = val();
    else if (a.startsWith('-')) throw new Error(`Unknown option ${a}`);
    else o.targets.push(a);
  }
  if (!['error', 'warn'].includes(o.failOn)) throw new Error('--fail-on must be error or warn');
  if (!o.format) o.format = isTTY ? 'human' : 'agent';
  if (!['agent', 'json', 'human'].includes(o.format)) throw new Error('--format must be agent, json or human');
  return o;
}

const C = process.stdout.isTTY && !process.env.NO_COLOR
  ? { red: (s) => `\x1b[31m${s}\x1b[0m`, yellow: (s) => `\x1b[33m${s}\x1b[0m`, green: (s) => `\x1b[32m${s}\x1b[0m`, dim: (s) => `\x1b[2m${s}\x1b[0m`, bold: (s) => `\x1b[1m${s}\x1b[0m` }
  : { red: (s) => s, yellow: (s) => s, green: (s) => s, dim: (s) => s, bold: (s) => s };

function printHuman(res) {
  console.log(C.bold(`\nFirst Principles UI verify (taste, as math): ${res.target}`));
  console.log(C.dim(`viewports: ${res.viewports.join(', ')} · laws checked: ${res.summary.lawsChecked}`));
  const byLaw = new Map();
  for (const v of res.violations) { if (!byLaw.has(v.law)) byLaw.set(v.law, []); byLaw.get(v.law).push(v); }
  for (const [, vs] of byLaw) {
    const v0 = vs[0];
    const tag = v0.severity === 'error' ? C.red('✖ error') : C.yellow('▲ warn ');
    console.log(`\n${tag} ${C.bold(v0.law)} ${C.dim(`${v0.ruleId} · ${v0.category} · ${v0.mode}`)}`);
    console.log(`  ${v0.name}. threshold: ${v0.threshold} · basis: ${LAWS.find((l) => l.id === v0.law)?.basis || 'convention'}`);
    for (const v of vs.slice(0, 8)) {
      console.log(`  • ${v.selector}${v.text ? C.dim(` "${v.text}"`) : ''} ${C.dim(`[${v.viewports.join(', ')}]`)}`);
      console.log(`    measured: ${v.measured}${v.threshold !== v0.threshold ? ` (threshold ${v.threshold})` : ''}`);
      console.log(`    fix: ${v.fix}`);
    }
    if (vs.length > 8) console.log(C.dim(`  … ${vs.length - 8} more`));
    console.log(C.dim(`  docs: ${v0.docs}`));
  }
  for (const e of res.checkErrors) console.log(C.yellow(`\n! check ${e.law} failed on ${e.viewport}: ${e.error}`));
  const { errors, warnings } = res.summary;
  console.log(errors + warnings === 0 ? C.green('\n✔ No violations.') : `\n${C.red(`${errors} error(s)`)}, ${C.yellow(`${warnings} warning(s)`)} across ${res.summary.lawsViolated.length} law(s).`);
}

function explain(id) {
  const l = selectLaws([id])[0];
  return [`${l.id} (${l.ruleId}) ${l.severity} ${l.mode} | ${l.category} | basis: ${l.basis}`,
    `rule: ${l.name}. ${l.rule || ''}`.trim(), `threshold: ${l.threshold}`, `why: ${l.rationale || ''}`,
    `escape hatch: ${l.escapeHatch || 'none'}`, `viewports: ${l.viewports.join(',')}`, `docs: ${l.docs}`].join('\n');
}

async function main() {
  let o;
  try { o = parseArgs(process.argv.slice(2), !!process.stdout.isTTY); } catch (e) { console.error(e.message + '\n\n' + HELP); process.exit(2); }
  if (o.help) { console.log(HELP); return; }
  if (o.explain) {
    try { console.log(o.explain.split(',').map(explain).join('\n\n')); } catch (e) { console.error(e.message); process.exit(2); }
    return;
  }
  if (o.list) {
    if (o.format === 'json') { console.log(JSON.stringify({ laws: LAWS.map(({ check, ...m }) => m), guidance: GUIDANCE }, null, o.pretty ? 2 : 0)); return; }
    for (const l of LAWS) console.log(`${l.id.padEnd(26)} ${l.mode.padEnd(9)} ${l.severity.padEnd(5)} ${l.category.padEnd(16)} ${l.basis.padEnd(24)} ${l.threshold}`);
    console.log(`\n${LAWS.length} laws (+${GUIDANCE.length} guidance items, not verified)`);
    return;
  }
  if (!o.targets.length) { console.error(HELP); process.exit(2); }
  const results = [];
  for (const t of o.targets) {
    try { results.push(await verify(t, { viewports: o.viewports, only: o.only })); }
    catch (e) { console.error(`verify failed for ${t}: ${e.message}`); process.exit(2); }
  }
  const lawIds = selectLaws(o.only).map((l) => l.id);
  const out = [];
  for (const r of results) {
    const grouped = groupViolations(r.violations);
    const prev = readCache(r.url);
    const d = o.changed ? delta(prev, lawIds, grouped) : null;
    writeCache(r.url, lawIds, grouped, prev);
    if (o.format === 'json') out.push(toJson(r, grouped, d));
    else if (o.format === 'agent') console.log(formatAgent(r, { grouped, max: o.max, changed: d }));
    else printHuman(r);
  }
  if (o.format === 'json') console.log(JSON.stringify(out.length === 1 ? out[0] : out, null, o.pretty ? 2 : 0));
  const fail = results.some((r) => (o.failOn === 'error' ? r.summary.errors : r.summary.errors + r.summary.warnings) > 0);
  process.exitCode = fail ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) main();
