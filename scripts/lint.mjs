#!/usr/bin/env node

/**
 * first-principles-ui Mechanical Linter
 * Zero-dependency Node scanner for CSS substrate defects, aesthetic tells, and layout anti-patterns.
 * Usage: node scripts/lint.mjs <file1.tsx> <file2.html> ...
 */

import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const files = process.argv.slice(2);

if (files.length === 0) {
  console.log('Usage: node scripts/lint.mjs <file1.tsx> <file2.html> ...');
  process.exit(0);
}

let totalViolations = 0;

for (const filePath of files) {
  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    continue;
  }

  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  const ext = path.extname(filePath).toLowerCase();
  const isMarkupOrCode = ['.tsx', '.jsx', '.html', '.vue', '.svelte', '.md'].includes(ext);
  const isRootOrLayout = /(layout|page|globals|app|root)\.(tsx|jsx|html|css)/i.test(path.basename(filePath));

  // --- Multi-line Heading Check (matches across newlines) ---
  const headingMatches = content.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi);
  for (const match of headingMatches) {
    const headingContent = match[2];
    if (/<(em|i)\b|class(Name)?="[^"]*\b(italic|font-italic)\b/i.test(headingContent)) {
      // Find line number
      const upToMatch = content.slice(0, match.index);
      const lineNum = upToMatch.split('\n').length;
      console.warn(`[${filePath}:${lineNum}] [AESTHETIC-TELL] Italicized emphasis word found inside heading tag. Keep display headings in roman upright style.`);
      totalViolations++;
    }
  }

  lines.forEach((line, index) => {
    const lineNum = index + 1;

    // 1. Root overflow-x: hidden / overflow-x-hidden check
    if (isRootOrLayout || /<(html|body|main)/i.test(line)) {
      if (/overflow-x[-:\s]+hidden/i.test(line)) {
        console.warn(`[${filePath}:${lineNum}] [CSS-SUBSTRATE] Root uses 'overflow-x: hidden' instead of 'overflow-x: clip'. This breaks position: sticky.`);
        totalViolations++;
      }
    }

    // 2. Unclamped arbitrary grid tracks with bare 1fr (matches 1fr_300px or 1fr/2fr)
    if (/grid-cols-\[[^\]]*(?<![a-zA-Z0-9])1fr(?![a-zA-Z0-9])[^\]]*\]/.test(line) && !/minmax\(0,\s*1fr\)/.test(line)) {
      console.warn(`[${filePath}:${lineNum}] [CSS-SUBSTRATE] Arbitrary grid uses bare '1fr' without 'minmax(0, 1fr)'. This risks intrinsic image blowout on mobile.`);
      totalViolations++;
    }

    // 3. Tabular metrics / currency missing tabular-nums (line-scoped check)
    // Matches $12.00, $1.2M, 94.2%
    if (/(\$\d[\d,.]*[MKkm]?|\b\d+(\.\d+)?%)\b/.test(line)) {
      if (!line.includes('tabular-nums')) {
        console.warn(`[${filePath}:${lineNum}] [TYPOGRAPHY] Metric/currency (${line.trim().slice(0, 40)}...) missing 'tabular-nums'. Add 'tabular-nums' to prevent layout jitter.`);
        totalViolations++;
      }
    }

    // 4. Banned warm-cream statistical tells & glow orbs
    const creamMatch = line.match(/#(F4F1EA|FAF8F5|FBF9F5|F7F5F0|D97757)\b/i);
    if (creamMatch) {
      console.warn(`[${filePath}:${lineNum}] [AESTHETIC-TELL] Banned AI cluster palette (${creamMatch[0]}) detected. Use brand-specific neutrals or neutral-900/50.`);
      totalViolations++;
    }

    if (/(?<!backdrop-)blur-(2xl|3xl|\[\d+px\])/.test(line)) {
      console.warn(`[${filePath}:${lineNum}] [AESTHETIC-TELL] Banned decorative background glow orb ('blur-3xl' / 'blur-2xl') detected.`);
      totalViolations++;
    }

    // 5. Flat equal-weight 4-card grids (No dominant centerpiece)
    if (/grid-cols-4\b/.test(line) && !line.includes('lg:grid-cols-12') && !line.includes('col-span-')) {
      console.warn(`[${filePath}:${lineNum}] [LAYOUT-SLOP] Flat 4-column grid detected ('grid-cols-4'). Establish asymmetric gravity (e.g. col-span-8 dominant stage + col-span-4 flank).`);
      totalViolations++;
    }

    // 6. Tiny micro-copy (<12px) anti-pattern
    if (/text-\[(?:[1-9]|10|11)px\]/.test(line)) {
      console.warn(`[${filePath}:${lineNum}] [TYPOGRAPHY] Illegible tiny text (<12px) detected. Keep micro-copy at least 12px ('text-xs').`);
      totalViolations++;
    }
  });

  // --- Multi-line Box-in-Box Nesting Detection ---
  if (isMarkupOrCode) {
    const containerStack = [];
    const containerTagRegex = /<(\/?)(div|section|article|aside)\b([^>]*?)(\/?)>/gi;
    let tagMatch;
    while ((tagMatch = containerTagRegex.exec(content)) !== null) {
      const isClosing = tagMatch[1] === '/';
      const tagName = tagMatch[2].toLowerCase();
      const tagAttrs = tagMatch[3] || '';
      const isSelfClosing = tagMatch[4] === '/' || tagAttrs.trim().endsWith('/');
      const upToMatch = content.slice(0, tagMatch.index);
      const lineNum = upToMatch.split('\n').length;

      if (!isClosing) {
        const hasBorderOrRing = /class(Name)?="[^"]*\b(border|ring-1)\b[^"]*"/i.test(tagAttrs) && !/class(Name)?="[^"]*\b(border-0|border-none)\b/i.test(tagAttrs);
        if (hasBorderOrRing) {
          const parent = containerStack.slice().reverse().find(c => c.hasBorder);
          if (parent) {
            console.warn(`[${filePath}:${lineNum}] [LAYOUT-SLOP] Box-in-box nesting detected: Container with border/ring is nested inside another container (from line ${parent.line}). Separate with whitespace ('gap-8', 'py-8') instead.`);
            totalViolations++;
          }
        }
        if (!isSelfClosing) {
          containerStack.push({ line: lineNum, tag: tagName, hasBorder: hasBorderOrRing });
        }
      } else {
        if (containerStack.length > 0) {
          for (let i = containerStack.length - 1; i >= 0; i--) {
            if (containerStack[i].tag === tagName) {
              containerStack.splice(i, 1);
              break;
            }
          }
        }
      }
    }
  }
}

if (totalViolations > 0) {
  console.log(`\n❌ Mechanical linter finished with ${totalViolations} warning(s).`);
  process.exit(1);
} else {
  console.log('✅ Mechanical linter passed: zero substrate or tell violations detected.');
  process.exit(0);
}
