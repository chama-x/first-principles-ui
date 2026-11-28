// Minimal bad/good pages for every verifier law. Each case runs with --only <law>.
const card = (inner, extra = '') => `<div class="c"${extra}>${inner}</div>`;
const BASE = 'body{margin:0;font-family:system-ui,sans-serif;color:#1a1d23;font-size:16px;padding:24px} .c{background:#f3f4f6;border-radius:12px;padding:24px}';

export const CASES = {
  'chroma-budget': {
    bad: { css: '.hero{background:oklch(.55 .2 280);height:400px}', body: '<div class="hero"></div>' },
    good: { css: '.hero{background:oklch(.96 .01 280);height:400px}.cta{background:oklch(.5 .18 260);color:#fff;padding:12px}', body: '<div class="hero"><a class="cta">Go</a></div>' },
  },
  'apca-contrast': {
    bad: { css: 'p{color:#8a8f98}', body: '<p>Quiet caption</p>' },
    good: { css: 'p{color:#3f4652}', body: '<p>Readable caption</p>' },
  },
  'pill-boundary-saliency': {
    bad: { css: 'body{background:#14161c;color:#eee}.p{display:inline-block;border-radius:999px;padding:2px 10px;background:#181a21}', body: '<span class="p">Degraded</span>' },
    good: { css: 'body{background:#14161c;color:#eee}.p{display:inline-block;border-radius:999px;padding:2px 10px;background:#181a21;border:1px solid #5a6170}', body: '<span class="p">Degraded</span>' },
  },
  'wcag-contrast': {
    bad: { css: 'p{color:#aaaaaa}', body: '<p>Low contrast</p>' },
    good: { css: 'p{color:#444}', body: '<p>Good contrast</p>' },
  },
  'hk-luminance-surge': {
    bad: { css: '.t{background:#39ff14;width:200px;height:100px}', body: '<div class="t"></div>' },
    good: { css: '.t{background:oklch(.85 .12 140);width:200px;height:100px}', body: '<div class="t"></div>' },
  },
  'mark-luminance-contrast': {
    bad: { body: '<figure data-viz><svg width="200" height="100"><rect x="10" y="10" width="40" height="80" fill="#eef2f8"/></svg></figure>' },
    good: { body: '<figure data-viz><svg width="200" height="100"><rect x="10" y="10" width="40" height="80" fill="#2550c8"/></svg></figure>' },
  },
  'cvd-palette-separability': {
    bad: { body: '<figure data-viz><svg width="200" height="100"><rect data-series="a" x="0" y="0" width="40" height="40" fill="#d62728"/><rect data-series="b" x="50" y="0" width="40" height="40" fill="#5f8f00"/></svg></figure>' },
    good: { body: '<figure data-viz><svg width="200" height="100"><rect data-series="a" x="0" y="0" width="40" height="40" fill="#2550c8"/><rect data-series="b" x="50" y="0" width="40" height="40" fill="#e08a00"/></svg></figure>' },
  },
  'zipf-hierarchy': {
    bad: { css: BASE + '.g{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}', body: `<div class="g">${card('A')}${card('B')}${card('C')}</div>` },
    good: { css: BASE + '.g{display:grid;grid-template-columns:2fr 1fr;gap:16px}.a{grid-row:span 2}', body: `<div class="g">${card('A', ' style="grid-row:span 2;min-height:240px"')}${card('B')}${card('C')}</div>` },
  },
  'modulo-zero-grid': {
    bad: { css: BASE + '.g{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}', body: `<div class="g">${card('A')}${card('B')}${card('C')}${card('D')}</div>` },
    good: { css: BASE + '.g{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}', body: `<div class="g">${card('A', ' style="grid-column:span 2"')}${card('B')}${card('C')}${card('D', ' style="grid-column:span 2"')}</div>` },
    viewports: ['desktop'],
  },
  'flow-optical-center': {
    bad: { css: '.m{position:fixed;left:50%;top:20px;transform:translateX(-50%);width:300px;height:200px;background:#fff}', body: '<div class="m" role="dialog">Hi</div>' },
    good: { css: '.m{position:fixed;left:50%;top:45%;transform:translate(-50%,-50%);width:300px;height:200px;background:#fff}', body: '<div class="m" role="dialog">Hi</div>' },
  },
  'bento-anchor': {
    bad: { css: BASE + '.g{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}', body: `<div class="g" data-bento>${card('A')}${card('B')}${card('C')}${card('D')}</div>` },
    good: { css: BASE + '.g{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:120px;gap:16px}', body: `<div class="g" data-bento>${card('A', ' style="grid-column:span 2;grid-row:span 2"')}${card('B')}${card('C')}${card('D', ' style="grid-column:span 3"')}</div>` },
    viewports: ['desktop'],
  },
  'mobile-table-crush': {
    bad: { css: 'table{width:100%}td{overflow-wrap:anywhere}', body: '<table><tr><td>Northwind Traders International</td><td>12 November 2026</td><td>14 December 2026</td><td>1,240.00</td><td>99.20</td><td>Paid in full</td><td>Wire transfer</td></tr></table>' },
    good: { css: '.table-scroll{overflow-x:auto}table{min-width:640px}', body: '<div class="table-scroll"><table><tr><td>Northwind</td><td>Nov 12</td><td>Dec 14</td><td>1,240.00</td><td>99.20</td><td>Paid</td><td>Wire</td></tr></table></div>' },
  },
  'cls-instability': {
    bad: { css: '.b{height:300px;background:#eee}', body: '<div id="s"></div><p>Content</p><p>More</p><script>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{const d=document.createElement("div");d.className="b";document.getElementById("s").appendChild(d)},50)))</script>' },
    good: { css: '.b{height:300px;background:#eee}', body: '<div class="b"></div><p>Content</p><p>More</p>' },
  },
  'container-query-mismatch': {
    bad: { css: BASE + '.g{display:grid;grid-template-columns:repeat(5,1fr);gap:16px}', body: `<div class="g">${card('A')}${card('B')}${card('C')}${card('D')}${card('E')}</div>` },
    good: { css: BASE + '.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:16px}', body: `<div class="g">${card('A')}${card('B')}${card('C')}${card('D')}${card('E')}</div>` },
  },
  'mobile-card-crush': {
    bad: { css: BASE + '.g{display:flex;gap:16px}', body: `<div class="g">${card('Revenue')}${card('Users')}${card('Churn')}</div>` },
    good: { css: BASE + '.g{display:flex;flex-wrap:wrap;gap:16px}.c{flex:1 1 160px}', body: `<div class="g">${card('Revenue')}${card('Users')}${card('Churn')}</div>` },
  },
  'horizontal-overflow': {
    bad: { css: '.w{width:900px;height:20px;background:#eee}', body: '<div class="w"></div>' },
    good: { css: '.w{max-width:900px;height:20px;background:#eee}', body: '<div class="w"></div>' },
  },
  'inline-truncate-noop': {
    bad: { css: '.t{display:inline;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}', body: '<p><span class="t">A long path name</span></p>' },
    good: { css: '.t{display:block;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}', body: '<p><span class="t">A long path name</span></p>' },
  },
  'text-ink-collision': {
    bad: { css: '.r{position:relative}.l{position:absolute;top:4px;left:0}', body: '<div class="r"><span class="l">Label text</span><span>Value text</span></div>' },
    good: { css: '.r{display:flex;gap:12px}', body: '<div class="r"><span>Label text</span><span>Value text</span></div>' },
  },
  'uncontained-ink-bleed': {
    bad: { css: '.chip{display:inline-block;width:40px;white-space:nowrap}', body: '<span class="chip">Over quota</span>' },
    good: { css: '.chip{display:inline-block;padding:0 8px;white-space:nowrap}', body: '<span class="chip">Over quota</span>' },
  },
  'log-bar-distortion': {
    bad: { body: '<figure data-viz><svg width="300" height="220">' + [1, 10, 100, 1000].map((v, i) => `<text x="30" y="${200 - i * 50}" text-anchor="end" font-size="12">${v}</text>`).join('') + [40, 90, 120, 150].map((h, i) => `<rect x="${60 + i * 50}" y="${200 - h}" width="28" height="${h}" fill="#2550c8"/>`).join('') + '</svg></figure>' },
    good: { body: '<figure data-viz><svg width="300" height="220">' + [0, 50, 100, 150].map((v, i) => `<text x="30" y="${200 - i * 50}" text-anchor="end" font-size="12">${v}</text>`).join('') + [40, 90, 120, 150].map((h, i) => `<rect x="${60 + i * 50}" y="${200 - h}" width="28" height="${h}" fill="#2550c8"/>`).join('') + '</svg></figure>' },
  },
  'truncated-bar-baseline': {
    bad: { body: '<figure data-viz><svg width="300" height="220">' + [40, 60, 80, 100].map((v) => `<text x="30" y="${200 - (v - 40) * 3 + 4}" text-anchor="end" font-size="12">${v}</text>`).join('') + [55, 70, 96].map((v, i) => `<rect x="${60 + i * 50}" y="${200 - (v - 40) * 3}" width="28" height="${(v - 40) * 3}" fill="#2550c8"/>`).join('') + '</svg></figure>' },
    good: { body: '<figure data-viz><svg width="300" height="220">' + [0, 50, 100].map((v) => `<text x="30" y="${200 - v * 1.6 + 4}" text-anchor="end" font-size="12">${v}</text>`).join('') + [55, 70, 96].map((v, i) => `<rect x="${60 + i * 50}" y="${200 - v * 1.6}" width="28" height="${v * 1.6}" fill="#2550c8"/>`).join('') + '</svg></figure>' },
  },
  'bubble-radius-squaring': {
    bad: { body: '<figure data-viz><svg width="400" height="160">' + [10, 30, 60, 100].map((v, i) => `<circle data-value="${v}" cx="${50 + i * 90}" cy="80" r="${v * 0.6}" fill="#2550c8"/>`).join('') + '</svg></figure>' },
    good: { body: '<figure data-viz><svg width="400" height="160">' + [10, 30, 60, 100].map((v, i) => `<circle data-value="${v}" cx="${50 + i * 90}" cy="80" r="${(6 * Math.sqrt(v)).toFixed(2)}" fill="#2550c8"/>`).join('') + '</svg></figure>' },
  },
  'viz-label-collision': {
    bad: { body: '<figure data-viz><svg width="200" height="60"><text x="10" y="30" font-size="14">September</text><text x="40" y="30" font-size="14">October</text></svg></figure>' },
    good: { body: '<figure data-viz><svg width="200" height="60"><text x="10" y="30" font-size="14">Sep</text><text x="100" y="30" font-size="14">Oct</text></svg></figure>' },
  },
  'stress-data-containment': {
    bad: { css: '.row{display:flex;gap:12px;width:300px}.avatar{width:40px;height:40px;border-radius:50%;background:#c7d2fe}.n{white-space:nowrap}', body: '<div class="row"><div class="avatar"></div><span class="n">Bartholomew Featherstonehaugh the Third</span></div>' },
    good: { css: '.row{display:flex;gap:12px;width:300px}.avatar{flex-shrink:0;width:40px;height:40px;border-radius:50%;background:#c7d2fe}.n{min-width:0;overflow-wrap:anywhere}', body: '<div class="row"><div class="avatar"></div><span class="n">Bartholomew Featherstonehaugh the Third</span></div>' },
  },
  'dual-axis-ambiguity': {
    bad: { body: '<figure data-viz><svg width="300" height="220">' + [0, 50, 100].map((v, i) => `<text x="20" y="${200 - i * 60}" font-size="12">${v}</text>`).join('') + [10, 12, 14].map((v, i) => `<text x="280" y="${200 - i * 60}" font-size="12">${v}</text>`).join('') + '</svg></figure>' },
    good: { body: '<figure data-viz><svg width="300" height="220">' + [0, 50, 100].map((v, i) => `<text x="20" y="${200 - i * 60}" font-size="12">${v}</text>`).join('') + '</svg></figure>' },
  },
  'spaghetti-series': {
    bad: { body: '<figure data-viz><svg width="300" height="160">' + ['#e03131', '#2f9e44', '#1971c2', '#f08c00', '#9c36b5', '#0c8599'].map((c, i) => `<polyline points="0,${20 + i * 20} 300,${140 - i * 20}" fill="none" stroke="${c}"/>`).join('') + '</svg></figure>' },
    good: { body: '<figure data-viz><svg width="300" height="160">' + ['#2550c8', '#b35900', '#8a8f98', '#8a8f98', '#8a8f98', '#8a8f98'].map((c, i) => `<polyline points="0,${20 + i * 20} 300,${140 - i * 20}" fill="none" stroke="${c}"/>`).join('') + '</svg></figure>' },
  },
  'fieldset-overload': {
    bad: { body: '<form>' + 'abcdef'.split('').map((x) => `<input name="${x}">`).join('') + '</form>' },
    good: { body: '<form><fieldset><input name="a"><input name="b"><input name="c"></fieldset><fieldset><input name="d"><input name="e"><input name="f"></fieldset></form>' },
  },
  'card-density': {
    bad: { css: BASE + '.g{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}', body: '<div class="g">' + [1, 2, 3, 4].map(() => card('<svg width="16" height="16"></svg><span>Revenue</span><b>$4k</b><small>+3%</small><span>vs last month</span><a href="#">Details</a>')).join('') + '</div>' },
    good: { css: BASE + '.g{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}', body: '<div class="g">' + [1, 2, 3, 4].map(() => card('<span>Revenue</span><b>$4k</b><small>+3%</small>')).join('') + '</div>' },
    viewports: ['desktop'],
  },
  'repeated-garnish': {
    bad: { css: BASE + '.g{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}', body: '<div class="g">' + ['A', 'B', 'C'].map((t) => card(`<b>${t}</b><a href="#">Learn more →</a>`)).join('') + '</div>' },
    good: { css: BASE + '.g{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}', body: '<div class="g">' + ['A', 'B', 'C'].map((t) => card(`<a href="#">${t}</a>`)).join('') + '</div>' },
  },
  'heading-tautology': {
    bad: { css: '.b{font-size:12px;padding:2px 8px;border-radius:999px;background:#dcfce7}', body: '<div><h2>Billing</h2><span class="b">Active</span></div>' },
    good: { css: '.b{font-size:12px;padding:2px 8px;border-radius:999px;background:#fee2e2}', body: '<div><h2>Billing</h2><span class="b">Payment failed</span></div>' },
  },
  'nav-choice': {
    bad: { body: '<nav>' + 'abcdefgh'.split('').map((x) => `<a href="#">${x}</a> `).join('') + '</nav>' },
    good: { body: '<nav>' + 'abcd'.split('').map((x) => `<a href="#">${x}</a> `).join('') + '</nav>' },
  },
  'zero-bit-copy': {
    bad: { body: '<label for="e">Email address</label><input id="e" aria-describedby="h"><small id="h">Enter your email address</small>' },
    good: { body: '<label for="e">Email</label><input id="e" aria-describedby="h"><small id="h">Used for receipts</small>' },
  },
  'font-family-bloat': {
    bad: { body: '<p style="font-family:Georgia">a</p><p style="font-family:Arial">b</p><p style="font-family:Courier New">c</p><p style="font-family:Verdana">d</p>' },
    good: { body: '<p style="font-family:Georgia">a</p><p style="font-family:Arial">b</p><p style="font-family:Courier New">c</p>' },
  },
  'font-scale-ratio': {
    bad: { body: '<p style="font-size:14px">a</p><p style="font-size:15px">b</p>' },
    good: { body: '<p style="font-size:14px">a</p><p style="font-size:16px">b</p>' },
  },
  'display-tracking': {
    bad: { body: '<h1 style="font-size:48px">Big title</h1>' },
    good: { body: '<h1 style="font-size:48px;letter-spacing:-0.03em">Big title</h1>' },
  },
  'standalone-num-align': {
    bad: { body: '<div><span style="display:block">Revenue</span><span style="display:block;text-align:right">$4,210</span></div>' },
    good: { body: '<div><span style="display:block">Revenue</span><span style="display:block">$4,210</span></div>' },
  },
  'table-layout-stability': {
    bad: { body: '<table><tr><td>a</td><td>b</td><td>c</td></tr><tr><td>a</td><td>b</td><td>c</td></tr><tr><td>a</td><td>b</td><td>c</td></tr></table>' },
    good: { body: '<table style="table-layout:fixed;width:100%"><tr><td>a</td><td>b</td><td>c</td></tr><tr><td>a</td><td>b</td><td>c</td></tr><tr><td>a</td><td>b</td><td>c</td></tr></table>' },
  },
  'tabular-nums': {
    bad: { body: '<table><tr><td>Initech</td><td>1,240.00</td></tr></table>' },
    good: { body: '<table><tr><td>Initech</td><td style="text-align:right;font-variant-numeric:tabular-nums">1,240.00</td></tr></table>' },
  },
  'ios-input-zoom': {
    bad: { body: '<input style="font-size:14px">' },
    good: { body: '<input style="font-size:16px">' },
  },
  'bouma-crowding': {
    bad: { css: 'td{padding:0 2px}', body: '<table><tr><td>Northwind</td><td>Traders</td></tr></table>' },
    good: { css: 'td{padding:0 12px}', body: '<table><tr><td>Northwind</td><td>Traders</td></tr></table>' },
  },
  'orthography': {
    bad: { body: '<button style="text-transform:uppercase;font-size:16px">Save changes</button><p>Loading...</p>' },
    good: { body: '<button style="font-size:16px">Save changes</button><p>Loading…</p>' },
  },
  'boundary-exclusivity': {
    bad: { css: BASE + '.c{border:1px solid #ccc;box-shadow:0 10px 30px rgba(0,0,0,.2)}', body: card('A') },
    good: { css: BASE + '.c{border:1px solid #ccc}', body: card('A') },
  },
  'concentric-radius': {
    bad: { css: '.o{border-radius:16px;padding:8px;background:#eee}.i{border-radius:16px;background:#ccc;height:60px}', body: '<div class="o"><div class="i"></div></div>' },
    good: { css: '.o{border-radius:16px;padding:8px;background:#eee}.i{border-radius:8px;background:#ccc;height:60px}', body: '<div class="o"><div class="i"></div></div>' },
  },
  'header-collision': {
    bad: { css: '.h{display:flex;gap:4px;align-items:center}h2{margin:0}', body: '<div class="h"><h2>Plan</h2><button>Edit</button></div>' },
    good: { css: '.h{display:flex;gap:16px;align-items:center}h2{margin:0}', body: '<div class="h"><h2>Plan</h2><button>Edit</button></div>' },
  },
  'alignment-rails': {
    bad: { css: 'main>*{margin:0 0 12px}', body: '<main><h1 style="margin-left:0">Title</h1><p style="margin-left:13px">One</p><p style="margin-left:31px">Two</p><p style="margin-left:57px">Three</p></main>' },
    good: { body: '<main><h1>Title</h1><p>One</p><p>Two</p><p>Three</p></main>' },
    viewports: ['mobile'],
  },
  'gestalt-proximity': {
    bad: { css: '.c{background:#f3f4f6;padding:8px;display:flex;flex-direction:column;gap:16px}', body: card('<span>A</span><span>B</span>') },
    good: { css: '.c{background:#f3f4f6;padding:24px;display:flex;flex-direction:column;gap:8px}', body: card('<span>A</span><span>B</span>') },
  },
  'target-size': {
    bad: { body: '<button style="width:24px;height:24px">x</button>' },
    good: { body: '<button style="min-width:44px;min-height:44px">x</button>' },
  },
  'prose-measure': {
    bad: { body: `<p style="width:900px">${'Long prose line that keeps going. '.repeat(8)}</p>` },
    good: { body: `<p style="max-width:65ch">${'Long prose line that keeps going. '.repeat(8)}</p>` },
    viewports: ['desktop'],
  },
  'transition-duration': {
    bad: { body: '<button style="transition:opacity 600ms ease-out">Go</button>' },
    good: { body: '<button style="transition:opacity 200ms ease-out">Go</button>' },
  },
  'transition-all': {
    bad: { body: '<button style="transition:all 200ms ease-out">Go</button>' },
    good: { body: '<button style="transition:transform 200ms ease-out, opacity 200ms ease-out">Go</button>' },
  },
  'linear-easing': {
    bad: { body: '<button style="transition:opacity 200ms linear">Go</button>' },
    good: { body: '<button style="transition:opacity 200ms cubic-bezier(0.22,1,0.36,1)">Go</button>' },
  },
  'table-vertical-borders': {
    bad: { css: 'td{border:1px solid #ccc}', body: '<table><tr><td>a</td><td>b</td><td>c</td></tr></table>' },
    good: { css: 'td{border-bottom:1px solid #ccc}', body: '<table><tr><td>a</td><td>b</td><td>c</td></tr></table>' },
  },
  'hover-capability-gate': {
    bad: { css: '.b:hover{background:#eee}', body: '<button class="b">Go</button>' },
    good: { css: '@media (hover:hover) and (pointer:fine){.b:hover{background:#eee}}', body: '<button class="b">Go</button>' },
  },
  'high-freq-motion': {
    bad: { css: '[cmdk-root]{transition:opacity 250ms ease-out}', body: '<div cmdk-root><input aria-label="Command"></div>' },
    good: { css: '[cmdk-root]{transition:none}', body: '<div cmdk-root><input aria-label="Command"></div>' },
  },
  'spring-interruptibility': {
    bad: { css: '@keyframes pop{from{transform:scale(.5)}to{transform:scale(1)}}[role=dialog]{animation:pop 200ms ease-out}', body: '<div role="dialog">Hi</div>' },
    good: { css: '[role=dialog]{transition:transform 200ms ease-out, opacity 200ms ease-out}', body: '<div role="dialog">Hi</div>' },
  },
  'flip-continuity': {
    bad: { css: '.o{backdrop-filter:blur(24px);width:300px;height:200px}', body: '<div class="o">Panel</div>' },
    good: { css: '.o{backdrop-filter:blur(8px);width:300px;height:200px}', body: '<div class="o">Panel</div>' },
  },
};

export function page({ css = '', body = '' }) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>${body}</body></html>`;
}
