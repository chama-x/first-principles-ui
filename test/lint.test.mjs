import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintContent } from '../scripts/lint.mjs';

const LINT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'scripts', 'lint.mjs');
const rules = (src, file = 'x.html') => lintContent(src, file).map((v) => v.rule);
const msgs = (src, file = 'x.html') => lintContent(src, file).map((v) => v.message).join('\n');

test('flags overflow-x: hidden on root elements', () => {
  assert.ok(rules('<body style="overflow-x: hidden">').includes('CSS-SUBSTRATE'));
  assert.deepEqual(rules('<body style="overflow-x: clip">'), []);
});

test('flags bare 1fr in arbitrary grid tracks', () => {
  assert.match(msgs('<div class="grid-cols-[1fr_300px]"></div>'), /minmax/);
  assert.deepEqual(rules('<div class="grid-cols-[minmax(0,1fr)_300px]"></div>'), []);
});

test('flags AI palette colours, glow orbs, tiny text and flat 4-col grids', () => {
  assert.match(msgs('<div style="background:#F4F1EA"></div>'), /palette/);
  assert.match(msgs('<div class="blur-3xl"></div>'), /glow/);
  assert.doesNotMatch(msgs('<div class="backdrop-blur-3xl"></div>'), /glow/);
  assert.match(msgs('<p class="text-[10px]">x</p>'), /12px/);
  assert.match(msgs('<div class="grid grid-cols-4"></div>'), /4-column/);
  assert.doesNotMatch(msgs('<div class="grid grid-cols-4"><div class="col-span-2"></div></div>'), /4-column/);
});

test('flags italic emphasis inside headings across lines', () => {
  const src = '<h1>\n  Build <em>faster</em>\n</h1>';
  const v = lintContent(src, 'x.html').find((x) => x.rule === 'AESTHETIC-TELL');
  assert.ok(v);
  assert.equal(v.line, 1);
});

test('flags box-in-box bordered nesting', () => {
  assert.match(msgs('<div class="border p-4">\n<div class="border p-2">x</div>\n</div>'), /Box-in-box/);
  assert.deepEqual(rules('<div class="border p-4">\n<div class="p-2">x</div>\n</div>'), []);
});

test('flags transition: all', () => {
  assert.ok(rules('<button class="transition-all">x</button>').includes('MOTION'));
  assert.ok(rules('<button style="transition: all 200ms">x</button>').includes('MOTION'));
});

test('tabular-nums: flags metrics in text without a tabular context', () => {
  const v = lintContent('<div>\n  <span>$12.00</span>\n</div>', 'x.html');
  assert.equal(v.length, 1);
  assert.equal(v[0].line, 2);
  assert.match(v[0].message, /\$12\.00/);
  assert.match(msgs('<p>Up 94.2%</p>'), /94\.2%/);
});

test('tabular-nums: no false positive when a parent element carries tabular-nums (multi-line)', () => {
  assert.deepEqual(rules('<div className="tabular-nums">\n  <span>\n    $12.00\n  </span>\n</div>', 'x.tsx'), []);
  assert.deepEqual(rules('<td style="font-variant-numeric: tabular-nums">\n  1,240.00 (12%)\n</td>'), []);
});

test('tabular-nums: no false positive for CSS, attributes, scripts or code', () => {
  assert.deepEqual(rules('<style>.a { width: 50%; }</style>\n<div style="width: 50%" data-x="$5">x</div>'), []);
  assert.deepEqual(rules('<script>const p = "$5"; const w = "50%";</script>'), []);
  assert.deepEqual(rules('<pre><code>width: 50%</code></pre>'), []);
  assert.deepEqual(rules('<div style={{ width: "50%" }}>{"$5"}</div>', 'x.tsx'), []);
  assert.deepEqual(rules('.a { width: 50%; content: "$5"; }', 'x.css'), []);
});

test('tabular-nums: honours CSS class rules in the same file and global opt-ins', () => {
  assert.deepEqual(rules('<style>.num { font-variant-numeric: tabular-nums; }</style><span class="big num">$48,210</span>'), []);
  assert.deepEqual(rules('<style>.kpi .v { font-variant-numeric: tabular-nums }</style><div class="kpi"><span class="v">$1</span></div>'), []);
  assert.deepEqual(rules('<style>body { font-variant-numeric: tabular-nums; }</style><p>$5 and 10%</p>'), []);
  assert.deepEqual(rules('<body class="tabular-nums"><p>$5</p></body>'), []);
});

test('CLI exits 1 with violations, 0 when clean, and supports --json', () => {
  const dir = mkdtempSync(join(tmpdir(), 'fpui-lint-'));
  const bad = join(dir, 'bad.html'); const good = join(dir, 'good.html');
  writeFileSync(bad, '<div class="grid grid-cols-4"><span>$5</span></div>');
  writeFileSync(good, '<div class="grid"><span class="tabular-nums">$5</span></div>');
  const r1 = spawnSync(process.execPath, [LINT, '--json', bad], { encoding: 'utf8' });
  assert.equal(r1.status, 1);
  assert.equal(JSON.parse(r1.stdout).count, 2);
  const r2 = spawnSync(process.execPath, [LINT, good], { encoding: 'utf8' });
  assert.equal(r2.status, 0);
  const r3 = spawnSync(process.execPath, [LINT], { encoding: 'utf8' });
  assert.equal(r3.status, 2);
});

test('benchmark good fixtures are lint-clean', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'benchmarks', 'fixtures');
  for (const name of readdirSync(root)) {
    const file = join(root, name, 'good.html');
    assert.deepEqual(lintContent(readFileSync(file, 'utf8'), file).map((v) => `${v.line} ${v.message}`), [], name);
  }
});
