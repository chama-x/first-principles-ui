#!/usr/bin/env node
/**
 * first-principles-ui static linter. Zero dependencies.
 * Fast regex/markup scan for CSS substrate defects, AI aesthetic tells and layout anti-patterns,
 * meant to run before the Playwright verifier (scripts/verify.mjs).
 *
 * Usage: node scripts/lint.mjs [--json] <file1.tsx> <file2.html> ...
 * Exit codes: 0 clean, 1 violations found, 2 usage error.
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const MARKUP_EXT = new Set(['.html', '.htm', '.tsx', '.jsx', '.vue', '.svelte', '.astro']);
const METRIC_RE = /(\$\d[\d,.]*[MKkmBb]?|(?<![\w.#-])\d+(\.\d+)?%)/;
const SKIP_TEXT_TAGS = new Set(['style', 'script', 'code', 'pre', 'kbd', 'samp', 'svg']);

function lineAt(content, index) {
  let n = 1;
  for (let i = 0; i < index && i < content.length; i++) if (content.charCodeAt(i) === 10) n++;
  return n;
}

function tabularClasses(content) {
  const set = new Set();
  for (const m of content.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!/font-variant-numeric\s*:\s*[^;}]*tabular-nums/i.test(m[2])) continue;
    for (const sel of m[1].split(',')) {
      const last = sel.trim().split(/[\s>+~]+/).pop() || '';
      for (const c of last.matchAll(/\.([\w-]+)/g)) set.add(c[1]);
    }
  }
  return set;
}

function hasTabular(attrs, classes) {
  const cls = /class(?:Name)?\s*=\s*["'{]([^"'}]*)/.exec(attrs);
  if (cls && classes.size && cls[1].split(/\s+/).some((c) => classes.has(c))) return true;
  return /\btabular-nums\b/.test(attrs) || /font-variant-numeric\s*:\s*[^;"']*tabular-nums/i.test(attrs) || /fontVariantNumeric\s*:\s*['"][^'"]*tabular-nums/.test(attrs);
}

// Global opt-in: tabular figures declared on html/body/:root/* in CSS, or a tabular-nums class on <html>/<body>/<main>.
function globalTabular(content) {
  return /(^|[\s,}>])(html|body|:root|\*)\s*(,[^{]*)?\{[^}]*font-variant-numeric\s*:\s*[^;}]*tabular-nums/i.test(content)
    || /<(html|body|main)\b[^>]*\btabular-nums\b/i.test(content);
}

/**
 * Report numbers/currency in rendered text that is not inside a tabular-nums context.
 * Walks markup, tracking the open-element stack, and only inspects text nodes (never attributes, CSS or scripts).
 */
function untabularMetrics(content) {
  const found = [];
  if (globalTabular(content)) return found;
  const classes = tabularClasses(content);
  const stack = [];
  const tagRe = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w.:-]*)((?:[^>"'{}]|"[^"]*"|'[^']*'|\{(?:[^{}]|\{[^{}]*\})*\})*?)(\/?)>/g;
  let last = 0;
  let m;
  const VOID = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'source', 'area', 'base', 'col', 'embed', 'param', 'track', 'wbr']);
  const checkText = (text, offset) => {
    if (!text.trim()) return;
    if (stack.some((s) => SKIP_TEXT_TAGS.has(s.tag) || s.tabular)) return;
    const clean = text.replace(/\{(?:[^{}]|\{[^{}]*\})*\}/g, (s) => ' '.repeat(s.length)); // JSX expressions
    const mm = METRIC_RE.exec(clean);
    if (mm) found.push({ index: offset + mm.index, value: mm[0] });
  };
  while ((m = tagRe.exec(content)) !== null) {
    checkText(content.slice(last, m.index), last);
    last = tagRe.lastIndex;
    if (m[0].startsWith('<!--')) continue;
    const closing = m[1] === '/';
    const tag = m[2].toLowerCase();
    const attrs = m[3] || '';
    const selfClosing = m[4] === '/' || VOID.has(tag);
    if (closing) {
      for (let i = stack.length - 1; i >= 0; i--) if (stack[i].tag === tag) { stack.length = i; break; }
    } else if (!selfClosing) {
      stack.push({ tag, tabular: hasTabular(attrs, classes) });
      if (tag === 'style' || tag === 'script') {
        const end = content.toLowerCase().indexOf(`</${tag}`, last);
        if (end > -1) { tagRe.lastIndex = end; last = end; }
      }
    }
  }
  checkText(content.slice(last), last);
  return found;
}

/** Lint one file's content. Returns an array of { file, line, rule, message }. */
export function lintContent(content, filePath = 'input.html') {
  const out = [];
  const add = (line, rule, message) => out.push({ file: filePath, line, rule, message });
  const lines = content.split('\n');
  const ext = path.extname(filePath).toLowerCase();
  const isMarkup = MARKUP_EXT.has(ext);
  const isRootOrLayout = /(layout|page|globals|app|root|index)\.(tsx|jsx|html|css)$/i.test(path.basename(filePath));

  // Italic emphasis inside headings (multi-line aware)
  for (const match of content.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)) {
    if (/<(em|i)\b|class(Name)?="[^"]*\b(italic|font-italic)\b/i.test(match[2])) {
      add(lineAt(content, match.index), 'AESTHETIC-TELL', 'Italicized emphasis word inside a heading. Keep display headings upright.');
    }
  }

  lines.forEach((line, index) => {
    const lineNum = index + 1;
    if ((isRootOrLayout || /<(html|body|main)\b|^\s*(html|body)\s*[{,]/i.test(line)) && /overflow-x\s*:\s*hidden|\boverflow-x-hidden\b/i.test(line)) {
      add(lineNum, 'CSS-SUBSTRATE', "Root uses 'overflow-x: hidden' instead of 'overflow-x: clip'. Hidden breaks position: sticky.");
    }
    if (/grid-cols-\[[^\]]*(?<![a-zA-Z0-9])1fr(?![a-zA-Z0-9])[^\]]*\]/.test(line) && !/minmax\(0,\s*1fr\)/.test(line)) {
      add(lineNum, 'CSS-SUBSTRATE', "Arbitrary grid uses bare '1fr' without 'minmax(0, 1fr)'. Wide content can blow out the track on mobile.");
    }
    const creamMatch = line.match(/#(F4F1EA|FAF8F5|FBF9F5|F7F5F0|D97757)\b/i);
    if (creamMatch) add(lineNum, 'AESTHETIC-TELL', `Default AI palette colour (${creamMatch[0]}). Use brand-specific neutrals.`);
    if (/(?<!backdrop-)\bblur-(2xl|3xl|\[\d+px\])/.test(line)) add(lineNum, 'AESTHETIC-TELL', "Decorative background glow orb ('blur-2xl' / 'blur-3xl').");
    if (/\bgrid-cols-4\b/.test(line) && !/col-span-|lg:grid-cols-12/.test(line)) {
      add(lineNum, 'LAYOUT-SLOP', "Flat 4-column grid ('grid-cols-4'). Give one cell a dominant span (e.g. col-span-2).");
    }
    if (/text-\[(?:[1-9]|10|11)px\]/.test(line)) add(lineNum, 'TYPOGRAPHY', "Text below 12px. Keep micro-copy at least 12px ('text-xs').");
    if (/transition-all\b|transition\s*:\s*all\b/.test(line)) add(lineNum, 'MOTION', "'transition: all' animates layout properties. Transition transform/opacity explicitly.");
  });

  if (isMarkup) {
    for (const f of untabularMetrics(content)) {
      add(lineAt(content, f.index), 'TYPOGRAPHY', `Metric/currency "${f.value}" rendered without 'tabular-nums'. Add tabular-nums to the element (or a parent) to stop digit jitter.`);
    }

    // Box-in-box nesting: bordered container inside another bordered container
    const stack = [];
    const containerTagRegex = /<(\/?)(div|section|article|aside)\b([^>]*?)(\/?)>/gi;
    let tagMatch;
    while ((tagMatch = containerTagRegex.exec(content)) !== null) {
      const isClosing = tagMatch[1] === '/';
      const tagName = tagMatch[2].toLowerCase();
      const attrs = tagMatch[3] || '';
      const isSelfClosing = tagMatch[4] === '/' || attrs.trim().endsWith('/');
      if (!isClosing) {
        const bordered = /class(Name)?=["'{][^"'}]*\b(border|ring-1)\b/i.test(attrs) && !/\b(border-0|border-none)\b/i.test(attrs);
        if (bordered) {
          const parent = [...stack].reverse().find((c) => c.bordered);
          if (parent) add(lineAt(content, tagMatch.index), 'LAYOUT-SLOP', `Box-in-box: bordered container nested inside another bordered container (line ${parent.line}). Separate with whitespace instead.`);
        }
        if (!isSelfClosing) stack.push({ line: lineAt(content, tagMatch.index), tag: tagName, bordered });
      } else {
        for (let i = stack.length - 1; i >= 0; i--) if (stack[i].tag === tagName) { stack.splice(i, 1); break; }
      }
    }
  }
  return out.sort((a, b) => a.line - b.line);
}

export function lintFile(filePath) {
  return lintContent(fs.readFileSync(filePath, 'utf8'), filePath);
}

function main(argv) {
  const json = argv.includes('--json');
  const files = argv.filter((a) => a !== '--json');
  if (files.length === 0) {
    console.log('Usage: node scripts/lint.mjs [--json] <file1.tsx> <file2.html> ...');
    return 2;
  }
  const all = [];
  for (const f of files) {
    if (!fs.existsSync(f)) { console.error(`File not found: ${f}`); continue; }
    all.push(...lintFile(f));
  }
  if (json) console.log(JSON.stringify({ violations: all, count: all.length }, null, 2));
  else {
    for (const v of all) console.warn(`[${v.file}:${v.line}] [${v.rule}] ${v.message}`);
    console.log(all.length ? `\n❌ Linter found ${all.length} warning(s).` : '✅ Linter passed: no substrate or tell violations.');
  }
  return all.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
