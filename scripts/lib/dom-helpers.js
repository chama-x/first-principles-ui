/*
 * In-page helper library for the First Principles UI verifier.
 * Evaluated inside the page (via page.evaluate(source)) and exposed as window.__fpui.
 * Plain browser JS, no dependencies.
 */
window.__fpui = (() => {
  const cvs = document.createElement('canvas');
  cvs.width = 1; cvs.height = 1;
  const c2d = cvs.getContext('2d', { willReadFrequently: true });
  const colorCache = new Map();

  function parseColor(str) {
    if (!str || str === 'transparent' || str === 'none') return [0, 0, 0, 0];
    if (colorCache.has(str)) return colorCache.get(str);
    let out;
    const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(str);
    if (m) {
      let a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4]);
      out = [+m[1], +m[2], +m[3], a];
    } else {
      c2d.clearRect(0, 0, 1, 1);
      c2d.fillStyle = 'rgba(0,0,0,0)';
      c2d.fillStyle = str;
      c2d.fillRect(0, 0, 1, 1);
      const d = c2d.getImageData(0, 0, 1, 1).data;
      out = [d[0], d[1], d[2], d[3] / 255];
    }
    colorCache.set(str, out);
    return out;
  }

  function blend(fg, bg) {
    const a = fg[3];
    return [fg[0] * a + bg[0] * (1 - a), fg[1] * a + bg[1] * (1 - a), fg[2] * a + bg[2] * (1 - a), 1];
  }

  const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };

  function relLum([r, g, b]) { return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); }

  function wcagRatio(fg, bg) {
    const l1 = relLum(fg), l2 = relLum(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  // APCA 0.0.98G-4g (W3C Silver draft constants)
  function apcaLc(txt, bg) {
    const sY = ([r, g, b]) => 0.2126729 * Math.pow(r / 255, 2.4) + 0.7151522 * Math.pow(g / 255, 2.4) + 0.0721750 * Math.pow(b / 255, 2.4);
    const clampY = (y) => (y > 0.022 ? y : y + Math.pow(0.022 - y, 1.414));
    const t = clampY(sY(txt)), b = clampY(sY(bg));
    if (Math.abs(b - t) < 0.0005) return 0;
    if (b > t) { const s = (Math.pow(b, 0.56) - Math.pow(t, 0.57)) * 1.14; return s < 0.1 ? 0 : (s - 0.027) * 100; }
    const s = (Math.pow(b, 0.65) - Math.pow(t, 0.62)) * 1.14; return s > -0.1 ? 0 : (s + 0.027) * 100;
  }

  function toOklab([r, g, b]) {
    const R = lin(r), G = lin(g), B = lin(b);
    const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
    const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
    const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
    return [
      0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s,
    ];
  }
  function toOklch(rgb) {
    const [L, a, b] = toOklab(rgb);
    return { L, C: Math.hypot(a, b), h: (Math.atan2(b, a) * 180) / Math.PI };
  }
  // Machado et al. 2009 deuteranopia (severity 1.0), applied in linear RGB.
  function deuteranopia([r, g, b]) {
    const R = lin(r), G = lin(g), B = lin(b);
    const M = [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]];
    const enc = (v) => { v = Math.min(1, Math.max(0, v)); return 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); };
    return M.map((row) => enc(row[0] * R + row[1] * G + row[2] * B));
  }

  const cs = (el) => getComputedStyle(el);

  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const s = cs(el);
    if (s.visibility === 'hidden' || s.display === 'none' || parseFloat(s.opacity) === 0) return false;
    if (el.checkVisibility && !el.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true })) return false;
    const det = el.closest('details:not([open])');
    if (det && !el.closest('summary')) return false;
    // clipped screen-reader-only content
    if (r.width <= 2 && r.height <= 2) return false;
    let p = el.parentElement;
    while (p && p !== document.documentElement) {
      const ps = cs(p);
      if (parseFloat(ps.opacity) === 0) return false;
      if (p.hasAttribute('hidden')) return false;
      if (ps.overflow !== 'visible' && p !== document.body) {
        // fully clipped by an overflow container (collapsed accordions, off-canvas drawers)
        const pr = p.getBoundingClientRect();
        const ox = ps.overflowX !== 'visible', oy = ps.overflowY !== 'visible';
        const scrollX = ps.overflowX === 'auto' || ps.overflowX === 'scroll', scrollY = ps.overflowY === 'auto' || ps.overflowY === 'scroll';
        if ((ox && !scrollX && (r.right <= pr.left || r.left >= pr.right)) || (oy && !scrollY && (r.bottom <= pr.top || r.top >= pr.bottom))) return false;
        if (pr.width < 1 || pr.height < 1) return false;
      }
      p = p.parentElement;
    }
    return true;
  }

  function ownText(el) {
    let t = '';
    for (const n of el.childNodes) if (n.nodeType === 3) t += n.nodeValue;
    return t.replace(/\s+/g, ' ').trim();
  }

  function textRects(el) {
    const rects = [];
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !n.nodeValue.trim()) continue;
      const rg = document.createRange();
      rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) if (r.width > 0.5 && r.height > 0.5) rects.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height });
    }
    return rects;
  }

  function unionRect(rects) {
    if (!rects.length) return null;
    const u = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
    for (const r of rects) { u.left = Math.min(u.left, r.left); u.top = Math.min(u.top, r.top); u.right = Math.max(u.right, r.right); u.bottom = Math.max(u.bottom, r.bottom); }
    u.width = u.right - u.left; u.height = u.bottom - u.top;
    return u;
  }

  function overlap(a, b) {
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
    const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return { w, h, area: w > 0 && h > 0 ? w * h : 0 };
  }

  function textElements(root = document.body) {
    const out = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    let el = walker.currentNode;
    while (el) {
      const tag = el.tagName;
      if (tag !== 'SCRIPT' && tag !== 'STYLE' && tag !== 'NOSCRIPT' && tag !== 'TEMPLATE' && ownText(el) && isVisible(el)) out.push(el);
      el = walker.nextNode();
    }
    return out;
  }

  function allVisible(selector = '*', root = document.body) {
    return [...root.querySelectorAll(selector)].filter(isVisible);
  }

  function hasBgImage(s) { return s.backgroundImage && s.backgroundImage !== 'none'; }

  // Composite the background colours of el and its ancestors. Returns null when a gradient/image sits behind the text.
  function effectiveBg(el) {
    const layers = [];
    let p = el;
    while (p && p.nodeType === 1) {
      const s = cs(p);
      if (hasBgImage(s)) return null;
      const c = parseColor(s.backgroundColor);
      if (c[3] > 0) { layers.push(c); if (c[3] >= 0.999) break; }
      p = p.parentElement;
    }
    let out = [255, 255, 255, 1];
    for (let i = layers.length - 1; i >= 0; i--) out = blend(layers[i], out);
    return out;
  }

  // Gradient-aware variant: when the nearest background-image is a single, url-free gradient with parseable colour stops,
  // return every stop composited over what sits beneath it. Returns null if nothing resolvable; a plain effectiveBg result
  // is returned as a one-element list. Callers flag only when text fails against ALL stops (definite failure, no guesses).
  function effectiveBgs(el) {
    const flat = effectiveBg(el);
    if (flat) return [flat];
    let p = el;
    while (p && p.nodeType === 1) {
      const s = cs(p);
      if (hasBgImage(s)) {
        const img = s.backgroundImage;
        if (/url\(|image-set|element\(|paint\(/i.test(img) || (img.match(/gradient\(/g) || []).length !== 1) return null;
        if ((s.backgroundClip || '').includes('text') || (s.webkitBackgroundClip || '').includes('text')) return null;
        const toks = img.match(/rgba?\([^)]*\)|oklch\([^)]*\)|oklab\([^)]*\)|color\([^)]*\)|hsla?\([^)]*\)|#[0-9a-f]{3,8}\b/gi);
        if (!toks || toks.length < 2) return null;
        const stops = toks.map(parseColor);
        // underlay: this element's own colour, then ancestors
        const under = p.parentElement ? effectiveBg(p.parentElement) : [255, 255, 255, 1];
        if (!under) return null;
        const own = parseColor(s.backgroundColor);
        const base = own[3] > 0 ? blend(own, under) : under;
        return stops.map((c) => blend(c, base));
      }
      p = p.parentElement;
    }
    return null;
  }

  function parentBg(el) { return el.parentElement ? effectiveBg(el.parentElement) : [255, 255, 255, 1]; }

  function colorDiff(a, b) { return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]); }

  function borderSides(s) {
    const sides = ['Top', 'Right', 'Bottom', 'Left'].map((k) => ({
      side: k.toLowerCase(),
      width: parseFloat(s['border' + k + 'Width']) || 0,
      style: s['border' + k + 'Style'],
      color: parseColor(s['border' + k + 'Color']),
    }));
    return sides.map((b) => ({ ...b, visible: b.width >= 1 && b.style !== 'none' && b.style !== 'hidden' && b.color[3] > 0.08 }));
  }

  function parseShadows(str) {
    if (!str || str === 'none') return [];
    const parts = str.split(/,(?![^(]*\))/);
    return parts.map((p) => {
      const inset = /\binset\b/.test(p);
      const colMatch = p.match(/(rgba?\([^)]*\)|oklch\([^)]*\)|color\([^)]*\)|#[0-9a-f]{3,8})/i);
      const color = colMatch ? parseColor(colMatch[1]) : [0, 0, 0, 1];
      const nums = p.replace(colMatch ? colMatch[1] : '', '').match(/-?[\d.]+px/g) || [];
      const [x = 0, y = 0, blur = 0, spread = 0] = nums.map(parseFloat);
      return { inset, x, y, blur, spread, color };
    }).filter((sh) => sh.color[3] > 0.01 && (sh.blur > 0 || sh.spread !== 0 || sh.x !== 0 || sh.y !== 0));
  }

  const NON_BOX = new Set(['HTML', 'BODY', 'MAIN', 'BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TD', 'TH', 'IMG', 'SVG', 'VIDEO', 'CANVAS', 'NAV', 'HEADER', 'FOOTER', 'LABEL', 'SPAN', 'P', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LI', 'UL', 'OL', 'FORM', 'DIALOG', 'FIELDSET', 'SECTION', 'ASIDE']);

  // A "card": a visible box with its own surface, border or shadow.
  function isBoxy(el) {
    if (!isVisible(el)) return false;
    if (el.matches('[data-card], .card')) return true;
    if (NON_BOX.has(el.tagName) && el.tagName !== 'LI') return false;
    if (el.getAttribute('role') === 'button' || el.closest('svg')) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 80 || r.height < 40) return false;
    if (r.height > window.innerHeight * 1.5 && r.width > window.innerWidth * 0.9) return false; // page-level wrappers are not cards
    const s = cs(el);
    const bg = parseColor(s.backgroundColor);
    const pb = parentBg(el);
    if (hasBgImage(s)) return true;
    if (bg[3] > 0.05 && pb && colorDiff(blend(bg, pb), pb) > 6) return true;
    if (borderSides(s).filter((b) => b.visible).length >= 3) return true;
    if (parseShadows(s.boxShadow).some((sh) => !sh.inset)) return true;
    return false;
  }

  // Groups of sibling cards (>= minCards boxy children making up most of the visible children).
  function cardGroups(minCards = 2) {
    const seen = new Set();
    const groups = [];
    for (const el of document.body.querySelectorAll('*')) {
      if (!isVisible(el)) continue;
      const kids = [...el.children].filter(isVisible);
      if (kids.length < minCards) continue;
      const cards = kids.filter(isBoxy);
      if (cards.length < minCards || cards.length < kids.length * 0.66) continue;
      if (el.closest('[data-viz], table, nav, svg')) continue;
      if (seen.has(el)) continue;
      seen.add(el);
      groups.push({ parent: el, cards });
    }
    return groups;
  }

  function rowsOf(els) {
    const rows = [];
    for (const el of els) {
      const r = el.getBoundingClientRect();
      const row = rows.find((rw) => Math.abs(rw.top - r.top) < 4);
      if (row) row.items.push(el); else rows.push({ top: r.top, items: [el] });
    }
    return rows;
  }

  function cssEscape(s) { return window.CSS && CSS.escape ? CSS.escape(s) : s.replace(/[^\w-]/g, '\\$&'); }

  function selector(el) {
    if (!el || el.nodeType !== 1) return '';
    const parts = [];
    let p = el;
    let depth = 0;
    while (p && p.nodeType === 1 && depth < 4) {
      if (p.id) { parts.unshift('#' + cssEscape(p.id)); break; }
      let part = p.tagName.toLowerCase();
      const cls = [...p.classList].filter((c) => !/^(hover|focus|active|sm|md|lg|xl):/.test(c)).slice(0, 2);
      if (cls.length) part += '.' + cls.map(cssEscape).join('.');
      const parent = p.parentElement;
      if (parent && p.tagName !== 'BODY' && p.tagName !== 'HTML') {
        const same = [...parent.children].filter((c) => c.tagName === p.tagName && (cls.length ? cls.every((k) => c.classList.contains(k)) : true));
        if (same.length > 1) part += `:nth-of-type(${[...parent.children].filter((c) => c.tagName === p.tagName).indexOf(p) + 1})`;
      }
      parts.unshift(part);
      if (p.tagName === 'BODY') break;
      p = parent;
      depth++;
    }
    return parts.join(' > ');
  }

  function snippet(el, n = 40) {
    const t = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
    return t.length > n ? t.slice(0, n - 1) + '…' : t;
  }

  function closestMatch(el, sel) { try { return !!el.closest(sel); } catch { return false; } }

  function pageMode() {
    const m = document.querySelector('[data-mode]');
    return m ? m.getAttribute('data-mode') : 'workspace';
  }

  function isDarkPage() {
    const bg = effectiveBg(document.body) || [255, 255, 255, 1];
    return toOklch(bg).L < 0.5;
  }

  function msList(str) { return (str || '0s').split(',').map((v) => { v = v.trim(); return v.endsWith('ms') ? parseFloat(v) : parseFloat(v) * 1000; }); }

  function numericText(t) { return /^[\s(]*[-+−]?[$€£¥₹]?\s*[-+−]?\d[\d,]*(\.\d+)?\s*(%|[kKmMbB]|ms|s|x)?\s*\)?$/.test(t); }

  function stylesheetRules() {
    const out = [];
    const walk = (rules, media) => {
      for (const r of rules) {
        if (r.type === 1) out.push({ rule: r, selector: r.selectorText || '', style: r.style, media });
        else if (r.cssRules) walk(r.cssRules, media.concat([r.conditionText || (r.media && r.media.mediaText) || '']));
      }
    };
    for (const sh of document.styleSheets) {
      try { walk(sh.cssRules, []); } catch { /* cross-origin */ }
    }
    return out;
  }

  function keyframes() {
    const out = new Map();
    const walk = (rules) => {
      for (const r of rules) {
        if (r.type === 7) out.set(r.name, r);
        else if (r.cssRules) walk(r.cssRules);
      }
    };
    for (const sh of document.styleSheets) { try { walk(sh.cssRules); } catch { /* cross-origin */ } }
    return out;
  }

  function linReg(xs, ys) {
    const n = xs.length;
    const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
    let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < n; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
    const slope = sxx ? sxy / sxx : 0;
    const r2 = sxx && syy ? (sxy * sxy) / (sxx * syy) : 0;
    return { slope, intercept: my - slope * mx, r2 };
  }

  // Numeric tick labels in an <svg>, grouped into left/right axis columns.
  function axisColumns(svg) {
    const sr = svg.getBoundingClientRect();
    const ticks = [...svg.querySelectorAll('text')].map((t) => {
      const raw = (t.textContent || '').trim();
      const v = parseFloat(raw.replace(/[^\d.\-−]/g, '').replace('−', '-'));
      const r = t.getBoundingClientRect();
      return { raw, v, x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2, r };
    }).filter((t) => t.raw && /\d/.test(t.raw) && numericText(t.raw) && Number.isFinite(t.v));
    const cols = [];
    // a tick column shares a left edge (start-anchored), right edge (end-anchored) or centre
    for (const t of ticks) {
      const c = cols.find((col) => Math.abs(col.l - t.r.left) < 6 || Math.abs(col.rt - t.r.right) < 6 || Math.abs(col.x - t.x) < 6);
      if (c) c.ticks.push(t); else cols.push({ x: t.x, l: t.r.left, rt: t.r.right, ticks: [t] });
    }
    const vertical = cols.filter((c) => c.ticks.length >= 3 && new Set(c.ticks.map((t) => Math.round(t.y))).size >= 3);
    const left = vertical.filter((c) => c.x < sr.left + sr.width * 0.3).sort((a, b) => a.x - b.x)[0];
    const right = vertical.filter((c) => c.x > sr.left + sr.width * 0.7).sort((a, b) => b.x - a.x)[0];
    return { left, right, svgRect: sr };
  }

  function v(el, measured, fix, threshold) {
    return { selector: el ? selector(el) : 'document', text: el ? snippet(el) : '', measured: String(measured), fix, ...(threshold ? { threshold } : {}) };
  }

  function round(n, d = 2) { const f = 10 ** d; return Math.round(n * f) / f; }

  return {
    parseColor, blend, relLum, wcagRatio, apcaLc, toOklab, toOklch, deuteranopia, cs, isVisible, ownText, textRects,
    unionRect, overlap, textElements, allVisible, effectiveBg, effectiveBgs, parentBg, colorDiff, borderSides, parseShadows, isBoxy,
    cardGroups, rowsOf, selector, snippet, closestMatch, pageMode, isDarkPage, msList, numericText, stylesheetRules,
    keyframes, linReg, axisColumns, round, hasBgImage, v,
  };
})();
