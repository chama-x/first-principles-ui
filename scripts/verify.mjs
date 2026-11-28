#!/usr/bin/env node
/**
 * first-principles-verify: render a page in Chromium at 1280x800, 680x900 and 390x844
 * and measure it against the First Principles UI laws.
 *
 * Usage:
 *   node scripts/verify.mjs <url|file.html> [--json] [--viewports desktop,split,mobile]
 *                          [--only law-id,...] [--fail-on error|warn] [--list]
 * Exit codes: 0 pass, 1 violations, 2 usage or runtime error.
 */
import process from 'node:process';
import { verify } from './lib/runner.mjs';
import { LAWS, GUIDANCE } from './laws/index.mjs';

const HELP = `first-principles-verify <url|file.html> [options]

  --json                 machine-readable output (for CI)
  --viewports a,b        subset of desktop (1280x800), split (680x900), mobile (390x844)
  --only id,...          only these laws (law id, LAW_ rule id, docs slug, or category)
  --fail-on error|warn   exit 1 on errors only, or on any violation (default: warn)
  --list                 print every law with its mode and threshold
  -h, --help             this help
`;

function parseArgs(argv) {
  const o = { targets: [], json: false, viewports: null, only: null, failOn: 'warn', list: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => { const v = a.includes('=') ? a.split('=').slice(1).join('=') : argv[++i]; if (v === undefined) throw new Error(`${a} needs a value`); return v; };
    if (a === '--json') o.json = true;
    else if (a === '--list') o.list = true;
    else if (a === '-h' || a === '--help') o.help = true;
    else if (a.startsWith('--viewports')) o.viewports = val().split(',').map((s) => s.trim()).filter(Boolean);
    else if (a.startsWith('--only')) o.only = val().split(',').map((s) => s.trim()).filter(Boolean);
    else if (a.startsWith('--fail-on')) o.failOn = val();
    else if (a.startsWith('-')) throw new Error(`Unknown option ${a}`);
    else o.targets.push(a);
  }
  if (!['error', 'warn'].includes(o.failOn)) throw new Error('--fail-on must be error or warn');
  return o;
}

const C = process.stdout.isTTY && !process.env.NO_COLOR
  ? { red: (s) => `\x1b[31m${s}\x1b[0m`, yellow: (s) => `\x1b[33m${s}\x1b[0m`, green: (s) => `\x1b[32m${s}\x1b[0m`, dim: (s) => `\x1b[2m${s}\x1b[0m`, bold: (s) => `\x1b[1m${s}\x1b[0m` }
  : { red: (s) => s, yellow: (s) => s, green: (s) => s, dim: (s) => s, bold: (s) => s };

function printHuman(res) {
  console.log(C.bold(`\nFirst Principles UI verify: ${res.target}`));
  console.log(C.dim(`viewports: ${res.viewports.join(', ')} · laws checked: ${res.summary.lawsChecked}`));
  const byLaw = new Map();
  for (const v of res.violations) { if (!byLaw.has(v.law)) byLaw.set(v.law, []); byLaw.get(v.law).push(v); }
  for (const [, vs] of byLaw) {
    const v0 = vs[0];
    const tag = v0.severity === 'error' ? C.red('✖ error') : C.yellow('▲ warn ');
    console.log(`\n${tag} ${C.bold(v0.law)} ${C.dim(`${v0.ruleId} · ${v0.category} · ${v0.mode}`)}`);
    console.log(`  ${v0.name}. threshold: ${v0.threshold}`);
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

async function main() {
  let o;
  try { o = parseArgs(process.argv.slice(2)); } catch (e) { console.error(e.message + '\n\n' + HELP); process.exit(2); }
  if (o.help) { console.log(HELP); return; }
  if (o.list) {
    if (o.json) { console.log(JSON.stringify({ laws: LAWS.map(({ check, ...m }) => m), guidance: GUIDANCE }, null, 2)); return; }
    for (const l of LAWS) console.log(`${l.id.padEnd(26)} ${l.mode.padEnd(9)} ${l.severity.padEnd(5)} ${l.category.padEnd(16)} ${l.threshold}`);
    console.log(`\n${LAWS.length} laws (+${GUIDANCE.length} guidance items, not verified)`);
    return;
  }
  if (!o.targets.length) { console.error(HELP); process.exit(2); }
  const results = [];
  for (const t of o.targets) {
    try { results.push(await verify(t, { viewports: o.viewports, only: o.only })); }
    catch (e) { console.error(`verify failed for ${t}: ${e.message}`); process.exit(2); }
  }
  if (o.json) console.log(JSON.stringify(results.length === 1 ? results[0] : results, null, 2));
  else results.forEach(printHuman);
  const fail = results.some((r) => (o.failOn === 'error' ? r.summary.errors : r.summary.errors + r.summary.warnings) > 0);
  process.exitCode = fail ? 1 : 0;
}

main();
