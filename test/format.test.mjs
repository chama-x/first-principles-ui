// Output-format tests: pure functions, no browser needed (runs in the Node 18/20/22 matrix).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { groupViolations, formatAgent, toJson, selectorPattern, readCache, writeCache, delta, SCHEMA } from '../scripts/lib/format.mjs';
import { parseArgs } from '../scripts/verify.mjs';

const v = (law, selector, extra = {}) => ({
  law, ruleId: 'LAW_X', name: law, category: 'layout', severity: 'error', mode: 'verified',
  selector, text: 'Some text', measured: '20px', threshold: '>= 36px', fix: 'Make it bigger.', docs: 'https://x/y',
  viewports: ['desktop', 'mobile'], ...extra,
});
const res = (violations) => ({
  target: 'page.html', url: 'file:///page.html', viewports: ['desktop', 'split', 'mobile'],
  summary: { errors: violations.filter((x) => x.severity === 'error').length, warnings: violations.filter((x) => x.severity === 'warn').length, lawsChecked: 56, lawsViolated: [...new Set(violations.map((x) => x.law))] },
  violations, checkErrors: [],
});

test('selectorPattern folds sibling indexes so repeated items group', () => {
  assert.equal(selectorPattern('ul > li:nth-of-type(3) > a'), 'ul > li:nth-of-type(*) > a');
  assert.equal(selectorPattern('div:nth-child(12)'), 'div:nth-child(*)');
});

test('groupViolations merges siblings, sorts errors first, keeps stable ids', () => {
  const vs = [
    v('target-size', 'ul > li:nth-of-type(1) > a'), v('target-size', 'ul > li:nth-of-type(2) > a'),
    v('alignment-rails', 'main', { severity: 'warn' }), v('target-size', 'button.x'),
  ];
  const g = groupViolations(vs);
  assert.deepEqual(g.map((L) => L.law), ['target-size', 'alignment-rails']);
  assert.equal(g[0].count, 3);
  assert.equal(g[0].groups.length, 2);
  assert.equal(g[0].groups[0].count, 2);
  assert.match(g[0].groups[0].id, /^target-size#[0-9a-f]{4}$/);
  assert.equal(groupViolations(vs)[0].groups[0].id, g[0].groups[0].id, 'ids are deterministic');
});

test('agent format: one summary line, one line per law and per group, PASS when clean', () => {
  assert.match(formatAgent(res([])), /^fpui PASS page\.html \| 0E 0W \| 0\/56 laws failing/);
  const out = formatAgent(res([v('target-size', 'ul > li:nth-of-type(1) > a'), v('target-size', 'ul > li:nth-of-type(2) > a')]));
  const lines = out.split('\n');
  assert.match(lines[0], /^fpui FAIL .* 2E 0W .* 1 groups/);
  assert.match(lines[1], /^\[E\] target-size \(2\) need >= 36px \| fix: Make it bigger\.$/);
  assert.match(lines[2], /^ {2}target-size#[0-9a-f]{4} ul > li:nth-of-type\(\*\) > a "Some text" = 20px @dm x2$/);
  assert.match(lines.at(-1), /^next: .*--changed --only target-size$/);
});

test('agent format respects --max-violations and says how to see the rest', () => {
  const many = Array.from({ length: 10 }, (_, i) => v(`law-${i}`, `div.c${i}`));
  const out = formatAgent(res(many), { max: 3 });
  assert.equal(out.split('\n').filter((l) => l.startsWith('  ')).length, 3);
  assert.match(out, /\+7 more groups hidden/);
  assert.doesNotMatch(formatAgent(res(many), { max: 0 }), /hidden/);
});

test('agent output is far smaller than the v2.0 pretty JSON for the same findings', () => {
  const many = Array.from({ length: 40 }, (_, i) => v(i % 2 ? 'target-size' : 'apca-contrast', `ul > li:nth-of-type(${i}) > a`));
  const r = res(many);
  const legacy = JSON.stringify(r, null, 2).length;
  assert.ok(formatAgent(r).length < legacy * 0.25, `agent ${formatAgent(r).length} vs legacy ${legacy}`);
  assert.ok(JSON.stringify(toJson(r)).length < legacy * 0.6);
});

test('json format: schema, law metadata once, per-violation fields only when they differ', () => {
  const r = res([v('target-size', 'a.one'), v('target-size', 'a.two', { threshold: '>= 28px' })]);
  const j = toJson(r);
  assert.equal(j.schema, SCHEMA);
  assert.equal(j.status, 'fail');
  assert.equal(j.laws.length, 1);
  assert.equal(j.laws[0].threshold, '>= 36px');
  assert.equal(j.violations.length, 2);
  assert.equal(j.violations[0].threshold, undefined);
  assert.equal(j.violations[1].threshold, '>= 28px');
  assert.equal(j.violations[0].fix, undefined);
  assert.ok(j.violations[0].id.startsWith('target-size#'));
});

test('--changed delta: fixed, new and still, scoped to the laws checked', () => {
  const dir = mkdtempSync(join(tmpdir(), 'fpui-cache-'));
  process.env.FPUI_CACHE_DIR = dir;
  try {
    const url = 'file:///delta.html';
    const g1 = groupViolations([v('target-size', 'a.one'), v('target-size', 'a.two'), v('tabular-nums', 'td.n')]);
    assert.equal(delta(readCache(url), ['target-size', 'tabular-nums'], g1), null, 'no baseline on first run');
    writeCache(url, ['target-size', 'tabular-nums'], g1, null);
    const g2 = groupViolations([v('target-size', 'a.two'), v('target-size', 'a.three')]);
    const d = delta(readCache(url), ['target-size'], g2);
    assert.equal(d.fixed.length, 1);
    assert.equal(d.added.length, 1);
    assert.equal(d.remaining.length, 1);
    assert.ok(d.fixed[0].startsWith('target-size#'), 'tabular-nums was not checked, so it is not reported as fixed');
    const out = formatAgent(res([v('target-size', 'a.two'), v('target-size', 'a.three')]), { grouped: g2, changed: d });
    assert.match(out.split('\n')[0], /delta: 1 fixed, 1 new, 1 still/);
    assert.equal(out.split('\n').filter((l) => l.startsWith('  ')).length, 1, 'only new groups get detail lines');
  } finally { delete process.env.FPUI_CACHE_DIR; rmSync(dir, { recursive: true, force: true }); }
});

test('parseArgs: agent off a TTY, human on a TTY, --json alias, validation', () => {
  assert.equal(parseArgs(['x.html'], false).format, 'agent');
  assert.equal(parseArgs(['x.html'], true).format, 'human');
  assert.equal(parseArgs(['x.html', '--json'], true).format, 'json');
  assert.equal(parseArgs(['x.html', '--max-violations=5']).max, 5);
  assert.equal(parseArgs(['x.html', '--budget', '0']).max, 0);
  assert.throws(() => parseArgs(['--format', 'xml']));
  assert.throws(() => parseArgs(['--max-violations', '-1']));
});

test('hatch warnings surface in agent and json output', () => {
  const r = { ...res([]), hatchWarnings: [{ attr: 'data-mode="showcase"', count: 1, pct: 100, root: true }] };
  assert.match(formatAgent(r), /^\? hatch data-mode="showcase" on <html>\/<body>/m);
  assert.equal(toJson(r).hatchWarnings.length, 1);
  assert.equal('hatchWarnings' in toJson(res([])), false);
});
