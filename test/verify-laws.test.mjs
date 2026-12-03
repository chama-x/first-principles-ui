import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { LAWS, GUIDANCE, selectLaws } from '../scripts/laws/index.mjs';
import { verify, launchBrowser } from '../scripts/lib/runner.mjs';
import { CASES, page } from './law-cases.mjs';

let browser = null;
let skip = false;
const dir = mkdtempSync(join(tmpdir(), 'fpui-laws-'));

before(async () => {
  try { browser = await launchBrowser(); } catch (e) {
    if (process.env.CI) throw e;
    skip = `Playwright/Chromium unavailable: ${e.message.split('\n')[0]}`;
  }
});
after(async () => { if (browser) await browser.close(); rmSync(dir, { recursive: true, force: true }); });

test('manifest lists all 56 laws with complete metadata', () => {
  assert.equal(LAWS.length, 56);
  const ids = new Set(LAWS.map((l) => l.id));
  const ruleIds = new Set(LAWS.map((l) => l.ruleId));
  assert.equal(ids.size, 56, 'law ids are unique');
  assert.equal(ruleIds.size, 56, 'registry rule ids are unique');
  for (const l of LAWS) {
    for (const k of ['id', 'ruleId', 'name', 'category', 'threshold', 'docsSlug', 'mode', 'severity']) assert.ok(l[k], `${l.id} has ${k}`);
    assert.equal(typeof l.check, 'function', `${l.id} exports check()`);
    assert.ok(['verified', 'heuristic'].includes(l.mode), `${l.id} mode`);
    assert.ok(['error', 'warn'].includes(l.severity), `${l.id} severity`);
    assert.match(l.docs, /^https:\/\/chama-x\.github\.io\/first-principles-ui-docs\/[a-z-]+$/);
  }
  assert.ok(GUIDANCE.length > 0);
});

test('every law has a test case', () => {
  const missing = LAWS.map((l) => l.id).filter((id) => !CASES[id]);
  assert.deepEqual(missing, []);
});

test('selectLaws accepts ids, rule ids, slugs and categories, and rejects unknown ids', () => {
  assert.equal(selectLaws(['wcag-contrast']).length, 1);
  assert.equal(selectLaws(['LAW_07_WCAG_CONTRAST'])[0].id, 'wcag-contrast');
  assert.ok(selectLaws(['text-contrast']).length >= 2);
  assert.ok(selectLaws(['interaction']).length > 5);
  assert.throws(() => selectLaws(['nope']), /Unknown law/);
});

for (const law of LAWS) {
  const c = CASES[law.id];
  if (!c) continue;
  test(`${law.id}: flags the bad page, passes the good page`, async (t) => {
    if (skip) return t.skip(skip);
    const viewports = c.viewports || law.viewports;
    const badFile = join(dir, `${law.id}-bad.html`);
    const goodFile = join(dir, `${law.id}-good.html`);
    writeFileSync(badFile, page(c.bad));
    writeFileSync(goodFile, page(c.good));
    const settleMs = law.id === 'cls-instability' ? 400 : 30;
    const bad = await verify(badFile, { browser, only: [law.id], viewports, settleMs });
    const good = await verify(goodFile, { browser, only: [law.id], viewports, settleMs });
    assert.deepEqual(bad.checkErrors, [], 'check ran without throwing');
    assert.ok(bad.violations.length > 0, `expected ${law.id} to fire on bad page`);
    for (const v of bad.violations) {
      assert.equal(v.law, law.id);
      assert.ok(v.selector && v.measured && v.threshold && v.fix && v.docs, 'violation carries selector, measured, threshold, fix, docs');
    }
    assert.deepEqual(good.violations.map((v) => `${v.selector}: ${v.measured}`), [], `expected ${law.id} to pass the good page`);
  });
}

test('page that never fires load (hanging subresource) is still verified', async (t) => {
  if (skip) return t.skip(skip);
  const http = await import('node:http');
  const srv = http.createServer((q, r) => {
    if (q.url === '/hang.png') { r.writeHead(200, { 'content-type': 'image/png' }); r.write('x'); return; }
    r.setHeader('content-type', 'text/html');
    r.end('<html><body><main><h1>Hi</h1><img src="/hang.png" width="10" height="10" alt=""></main></body></html>');
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  try {
    const res = await verify(`http://127.0.0.1:${srv.address().port}/`, { browser, viewports: ['desktop'] });
    assert.ok(res.summary, 'got a result instead of a goto timeout');
  } finally { srv.closeAllConnections?.(); srv.close(); }
});
