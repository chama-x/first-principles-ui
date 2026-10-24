#!/usr/bin/env node
/**
 * check-ui-ratios.mjs v2 — Hero Gravity Ratio + RLHF Visual Clutter Detector
 * Usage: node check-ui-ratios.mjs <url-or-html-path> [--json]
 * Zero dependencies beyond 'playwright'.
 */
import { chromium } from 'playwright';
import { resolve } from 'node:path';
import { existsSync } from 'node:fs';

const targetArg = process.argv[2];
const jsonMode = process.argv.includes('--json');

if (!targetArg) {
  console.error('Usage: node check-ui-ratios.mjs <http://localhost:PORT | ./path/to/file.html> [--json]');
  process.exit(2);
}

const targetUrl = /^https?:\/\/|^file:\/\//i.test(targetArg)
  ? targetArg
  : existsSync(resolve(targetArg))
    ? `file://${resolve(targetArg)}`
    : `http://${targetArg}`;

const VIEWPORTS = [
  { name: 'desktop', width: 1280, height: 800 },
  { name: 'mobile', width: 390, height: 844 }
];

async function getBrowser() {
  try {
    return await chromium.launch({ channel: 'chrome', headless: true });
  } catch {}
  try {
    return await chromium.launch({ headless: true });
  } catch {}
  const candidatePaths = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium'
  ];
  for (const p of candidatePaths) {
    if (existsSync(p)) {
      try { return await chromium.launch({ executablePath: p, headless: true }); } catch {}
    }
  }
  throw new Error('No usable browser found. Install Google Chrome or run npx playwright install chromium.');
}

async function auditViewport(browser, url, vp) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 }).catch(() => {});
  await page.waitForFunction(() => {
    const text = document.body?.innerText || '';
    return !text.includes('Loading benchmark') && !text.includes('Loading candidate');
  }, { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(350);

  const result = await page.evaluate(({ vpWidth, vpHeight }) => {
    const cvs = document.createElement('canvas');
    cvs.width = 1; cvs.height = 1;
    const ctx = cvs.getContext('2d', { willReadFrequently: true });

    function parseCssColor(str) {
      if (!str || str === 'transparent' || str === 'rgba(0, 0, 0, 0)') return [0, 0, 0, 0];
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = '#000000';
      ctx.fillStyle = str;
      ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2], +(d[3] / 255).toFixed(3)];
    }

    function blendRgba(fg, bg) {
      const a = fg[3];
      if (a >= 0.99) return [fg[0], fg[1], fg[2], 1];
      return [
        Math.round(fg[0] * a + bg[0] * (1 - a)),
        Math.round(fg[1] * a + bg[1] * (1 - a)),
        Math.round(fg[2] * a + bg[2] * (1 - a)),
        1
      ];
    }

    function rgbToOklch([r, g, b]) {
      const toLin = (v) => {
        const x = v / 255;
        return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
      };
      const lr = toLin(r), lg = toLin(g), lb = toLin(b);
      const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
      const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
      const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
      const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
      const a = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
      const bk = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
      return { L, C: Math.sqrt(a * a + bk * bk) };
    }

    function calcApcaLc(txtRgb, bgRgb) {
      const sRGBtoY = ([r, g, b]) => {
        const trc = (v) => Math.pow(v / 255, 2.4);
        return 0.2126729 * trc(r) + 0.7151522 * trc(g) + 0.0721750 * trc(b);
      };
      let Ytxt = sRGBtoY(txtRgb), Ybg = sRGBtoY(bgRgb);
      if (Ytxt < 0.022) Ytxt += Math.pow(0.022 - Ytxt, 1.414);
      if (Ybg < 0.022) Ybg += Math.pow(0.022 - Ybg, 1.414);
      if (Math.abs(Ybg - Ytxt) < 0.0005) return 0;
      const sapc = Ybg > Ytxt
        ? (Math.pow(Ybg, 0.56) - Math.pow(Ytxt, 0.57)) * 1.14
        : (Math.pow(Ybg, 0.65) - Math.pow(Ytxt, 0.62)) * 1.14;
      return Math.abs(sapc) < 0.1 ? 0 : (sapc > 0 ? sapc - 0.027 : sapc + 0.027) * 100;
    }

    function shortSelector(el) {
      if (!el || el === document.body) return 'body';
      const tag = el.tagName.toLowerCase();
      const id = el.id ? `#${el.id}` : '';
      const cls = typeof el.className === 'string' && el.className.trim()
        ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
        : '';
      return `${tag}${id}${cls}`;
    }

    function getEffectiveBg(el) {
      let cur = el;
      const chain = [];
      while (cur && cur !== document.documentElement) {
        const c = parseCssColor(getComputedStyle(cur).backgroundColor);
        if (c[3] > 0) chain.push(c);
        if (c[3] >= 0.99) break;
        cur = cur.parentElement;
      }
      let bg = [255, 255, 255, 1];
      const docBg = parseCssColor(getComputedStyle(document.documentElement).backgroundColor);
      if (docBg[3] > 0) bg = blendRgba(docBg, bg);
      for (let i = chain.length - 1; i >= 0; i--) bg = blendRgba(chain[i], bg);
      return bg;
    }

    function isVisualContainer(el) {
      if (!el || el === document.body || el === document.documentElement) return false;
      const r = el.getBoundingClientRect();
      if (r.width < 32 || r.height < 32) return false; // Ignore tiny status indicator dots or chips
      const cs = getComputedStyle(el);
      const bw = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderLeftWidth);
      const bCol = parseCssColor(cs.borderTopColor);
      const hasBorder = bw >= 1 && bCol[3] > 0.08;
      const hasShadow = cs.boxShadow && cs.boxShadow !== 'none';
      const ownBg = parseCssColor(cs.backgroundColor);
      const parentBg = el.parentElement ? getEffectiveBg(el.parentElement) : [255, 255, 255, 1];
      const bgDelta = ownBg[3] > 0.15 && Math.abs(calcApcaLc(blendRgba(ownBg, parentBg), parentBg)) > 8;
      return hasBorder || hasShadow || bgDelta;
    }

    const vpArea = vpWidth * vpHeight;
    const canvasBg = getEffectiveBg(document.body);
    const canvasOklch = rgbToOklch(canvasBg);
    const bodyFontPx = parseFloat(getComputedStyle(document.body).fontSize) || 16;

    const allEls = Array.from(document.querySelectorAll('body *'));
    const candidates = [];
    const innerGaps = [], outerGaps = [];
    let highChromaArea = 0;

    // Clutter trackers
    let maxBoxDepth = 0;
    let deepBoxSample = '';
    let pillCount = 0;
    const cardDiagnostics = [];

    for (const el of allEls) {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.08) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 6 || r.height < 6) continue;

      const gapVal = parseFloat(cs.gap) || parseFloat(cs.rowGap) || 0;
      if (gapVal > 0 && gapVal < 200) {
        let d = 0, p = el; while ((p = p.parentElement)) d++;
        if (d <= 4) outerGaps.push(gapVal); else innerGaps.push(gapVal);
      }

      const ix = Math.max(0, Math.min(r.right, vpWidth) - Math.max(r.left, 0));
      const iy = Math.max(0, Math.min(r.bottom, vpHeight) - Math.max(r.top, 0));
      const visArea = ix * iy;
      if (visArea <= 0) continue;

      const tag = el.tagName.toLowerCase();
      const elBg = getEffectiveBg(el);
      const parentBg = el.parentElement ? getEffectiveBg(el.parentElement) : canvasBg;
      const txtColor = blendRgba(parseCssColor(cs.color), elBg);
      const bgOklch = rgbToOklch(elBg);
      const txtOklch = rgbToOklch(txtColor);
      const fontPx = parseFloat(cs.fontSize) || bodyFontPx;

      // 1. Concentric Box Nesting Depth (Matryoshka check)
      const isControl = ['button', 'input', 'select', 'textarea', 'a'].includes(tag);
      if (!isControl && isVisualContainer(el)) {
        let depth = 1, p = el.parentElement;
        while (p && p !== document.body) {
          if (isVisualContainer(p)) depth++;
          p = p.parentElement;
        }
        if (depth > maxBoxDepth) {
          maxBoxDepth = depth;
          deepBoxSample = shortSelector(el);
        }
      }

      // 2. Pill / Badge Saturation Count in First Viewport
      const radius = parseFloat(cs.borderTopLeftRadius) || 0;
      const hasDirectText = Array.from(el.childNodes).some(n => n.nodeType === 3 && n.textContent.trim().length > 0);
      if (!isControl && hasDirectText && r.height >= 16 && r.height <= 32 && r.width <= 150 && radius >= 8 && isVisualContainer(el)) {
        pillCount++;
      }

      // 3. Detect Compact Cards / Tiles and Count Their Internal Atoms
      const areaShare = visArea / vpArea;
      if (isVisualContainer(el) && areaShare >= 0.015 && areaShare <= 0.22 && !['nav', 'header', 'footer', 'tr', 'td'].includes(tag)) {
        const descendants = Array.from(el.querySelectorAll('*'));
        const textBlocks = [el, ...descendants].filter(node =>
          Array.from(node.childNodes).some(n => n.nodeType === 3 && n.textContent.trim().length > 0)
        );
        const icons = descendants.filter(d => ['svg', 'img'].includes(d.tagName.toLowerCase()) && d.getBoundingClientRect().width <= 44);
        const buttonsOrLinks = descendants.filter(d => ['button', 'a'].includes(d.tagName.toLowerCase()));
        const totalWords = (el.innerText || '').trim().split(/\s+/).filter(Boolean).length;
        const atomCount = textBlocks.length + icons.length + buttonsOrLinks.length;
        const hasMicroCta = buttonsOrLinks.some(b => /detail|more|view|manage|explore|→|↗/i.test(b.innerText || ''));

        cardDiagnostics.push({
          sel: shortSelector(el),
          html: el.outerHTML.slice(0, 80),
          atomCount,
          totalWords,
          hasIcon: icons.length > 0,
          hasMicroCta
        });
      }

      const ownBg = parseCssColor(cs.backgroundColor);
      if (ownBg[3] > 0.2 && bgOklch.C > 0.11 && visArea < vpArea * 0.85) {
        highChromaArea += visArea;
      }

      // Visual Weight candidate scoring
      const isCandidate =
        (areaShare >= 0.008 && areaShare <= 0.75) &&
        (hasDirectText || ['svg', 'canvas', 'img', 'video', 'figure'].includes(tag) || isVisualContainer(el) || el.classList.contains('rank1'));

      if (isCandidate) {
        const surfaceLc = Math.abs(calcApcaLc(elBg, parentBg));
        const textLc = hasDirectText ? Math.abs(calcApcaLc(txtColor, elBg)) : 0;
        const effectiveLc = Math.max(surfaceLc, textLc * 0.85, 25);
        const maxChroma = Math.max(bgOklch.C, hasDirectText ? txtOklch.C : 0);
        const scaleBoost = 1 + Math.log(Math.max(1, fontPx / bodyFontPx));
        const pad = (parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom)) / 4;
        const isolation = Math.min(1.5, Math.max(0.85, 1 + (pad - 12) / 64));

        const weight = Math.pow(areaShare, 0.70) * (1 + effectiveLc / 60) * (1 + 2.5 * maxChroma) * scaleBoost * isolation;
        candidates.push({
          sel: shortSelector(el),
          weight,
          rect: { l: r.left, t: r.top, r: r.right, b: r.bottom }
        });
      }
    }

    candidates.sort((a, b) => b.weight - a.weight);
    const distinct = [];
    for (const c of candidates) {
      const overlaps = distinct.some(d => {
        const ox = Math.max(0, Math.min(c.rect.r, d.rect.r) - Math.max(c.rect.l, d.rect.l));
        const oy = Math.max(0, Math.min(c.rect.b, d.rect.b) - Math.max(c.rect.t, d.rect.t));
        const minA = Math.min((c.rect.r - c.rect.l) * (c.rect.b - c.rect.t), (d.rect.r - d.rect.l) * (d.rect.b - d.rect.t));
        return minA > 0 && ((ox * oy) / minA) > 0.60;
      });
      if (!overlaps) distinct.push(c);
      if (distinct.length >= 12) break;
    }

    const w1 = distinct[0]?.weight || 0;
    const p50Idx = Math.min(distinct.length - 1, Math.max(1, Math.floor(distinct.length * 0.5)));
    const heroRatio = +(w1 / (distinct[p50Idx]?.weight || w1 || 1)).toFixed(2);

    const median = (arr) => arr.length ? [...arr].sort((a, b) => a - b)[Math.floor(arr.length / 2)] : 0;
    const groupGapRatio = +((median(outerGaps) || 32) / Math.max(4, median(innerGaps) || 12)).toFixed(2);
    const chromaSharePct = +Math.min(100, (highChromaArea / vpArea) * 100).toFixed(1);
    const horizOverflowPx = Math.max(0, document.documentElement.scrollWidth - vpWidth);

    // Compute Deterministic Clutter Metrics across sampled compact cards
    const cardCount = cardDiagnostics.length;
    const avgCardAtoms = cardCount ? +(cardDiagnostics.reduce((s, c) => s + c.atomCount, 0) / cardCount).toFixed(1) : 0;
    const iconSpamRatio = cardCount >= 3 ? +(cardDiagnostics.filter(c => c.hasIcon && c.atomCount >= 4).length / cardCount).toFixed(2) : 0;
    const ctaSpamCount = cardDiagnostics.filter(c => c.hasMicroCta).length;
    const wordyCards = cardDiagnostics.filter(c => c.totalWords > 18);

    return {
      vp: `${vpWidth}x${vpHeight}`,
      heroRatio,
      heroWinner: distinct[0]?.sel || 'none',
      runnerUp: distinct[1]?.sel || 'none',
      groupGapRatio,
      chromaSharePct,
      isChromaticFlood: canvasOklch.C > 0.14,
      horizOverflowPx,
      clutter: {
        maxBoxDepth,
        deepBoxSample,
        pillCount,
        avgCardAtoms,
        iconSpamRatio,
        ctaSpamCount,
        cardDiagnostics,
        wordyCardSample: wordyCards[0]?.sel || null
      }
    };
  }, { vpWidth: vp.width, vpHeight: vp.height });

  await context.close();
  return result;
}

const browser = await getBrowser();
try {
  const reports = await Promise.all(VIEWPORTS.map(vp => auditViewport(browser, targetUrl, vp)));
  const actions = [];

  for (const r of reports) {
    const c = r.clutter;
    if (r.heroRatio < 1.85) {
      actions.push(`FIX [${r.vp}]: HeroRatio=${r.heroRatio} (<1.85). Enlarge/isolate Rank-1 '${r.heroWinner}' or quiet '${r.runnerUp}'.`);
    }
    if (c.avgCardAtoms > 3.4) {
      actions.push(`DELETE [${r.vp}]: CardAtomDensity=${c.avgCardAtoms} (>3.2). Strip compact cards down to 2-3 elements (Value + short Label).`);
    }
    if (c.maxBoxDepth > 2) {
      actions.push(`DELETE [${r.vp}]: MatryoshkaBoxes=${c.maxBoxDepth} layers at '${c.deepBoxSample}'. Remove inner borders/containers (max 1 card layer).`);
    }
    if (c.iconSpamRatio >= 0.75) {
      actions.push(`DELETE [${r.vp}]: IconTileSpam (${Math.round(c.iconSpamRatio * 100)}% of cards have decorative icons). Remove repeated card icons.`);
    }
    if (c.pillCount > 4) {
      actions.push(`DELETE [${r.vp}]: PillHabituation (${c.pillCount} badges in viewport). Remove status/trend pills from normal items; highlight only 1 exception.`);
    }
    if (c.ctaSpamCount >= 3) {
      actions.push(`DELETE [${r.vp}]: MicroCtaSpam (${c.ctaSpamCount} repeated card footer links). Make the card itself clickable or use 1 primary CTA.`);
    }
    if (c.wordyCardSample) {
      actions.push(`DELETE [${r.vp}]: HelperProseBloat in '${c.wordyCardSample}'. Delete explanatory subtitles inside metric/Bento tiles.`);
    }
    if (r.horizOverflowPx > 0) {
      actions.push(`FIX [${r.vp}]: HorizontalOverflow=+${r.horizOverflowPx}px.`);
    }
  }

  // Deduplicate identical messages across viewports
  const uniqueActions = [...new Set(actions)];
  const passed = uniqueActions.length === 0;

  if (jsonMode) {
    console.log(JSON.stringify({ passed, reports, actions: uniqueActions }));
  } else {
    console.log(`UI_AUDIT: ${passed ? 'PASS' : 'FAIL'} (${uniqueActions.length} issue${uniqueActions.length === 1 ? '' : 's'})`);
    for (const r of reports) {
      console.log(`  ${r.vp}: HeroRatio=${r.heroRatio} | CardAtoms=${r.clutter.avgCardAtoms} | BoxDepth=${r.clutter.maxBoxDepth} | Pills=${r.clutter.pillCount} | GapRatio=${r.groupGapRatio}x`);
    }
    uniqueActions.slice(0, 6).forEach((a, i) => console.log(`  ${i + 1}. ${a}`));
  }
  process.exit(passed ? 0 : 1);
} finally {
  await browser.close();
}
