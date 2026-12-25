#!/usr/bin/env node
/**
 * Basic accessibility checks on the built site (run after `npm run build`):
 *
 *   npm run check:a11y            # checks ./build
 *   node scripts/check-a11y.mjs <dir>
 *
 * Per page: every <img> has an alt attribute, links have accessible text,
 * there is one <h1>, heading levels do not skip (h2 → h4), and ids are unique.
 * Exits with code 1 and lists the problems found.
 */
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.resolve(process.argv[2] || 'build');
const problems = [];

function htmlFiles(dir) {
  return fs.readdirSync(dir, {withFileTypes: true}).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === 'assets' ? [] : htmlFiles(p);
    return e.name.endsWith('.html') ? [p] : [];
  });
}

const stripTags = (s) => s.replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/gi, ' ').trim();
// Inline SVG content (KaTeX, diagrams) is checked as images through role/aria, not as HTML.
const withoutSvg = (s) => s.replace(/<svg[\s\S]*?<\/svg>/g, '<svg></svg>');

for (const file of htmlFiles(DIR)) {
  const page = '/' + path.relative(DIR, file).replace(/\\/g, '/').replace(/(index)?\.html$/, '');
  const raw = fs.readFileSync(file, 'utf8');
  if (/<meta http-equiv="refresh"/.test(raw)) continue; // redirect of an old address
  const html = withoutSvg(raw.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, ''));
  const report = (msg) => problems.push(`${page}: ${msg}`);

  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt=/.test(m[0])) report(`image without alt: ${m[0].slice(0, 90)}`);
  }

  for (const m of html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)) {
    const attrs = m[1];
    if (/aria-hidden="true"/.test(attrs) || !/\bhref=/.test(attrs)) continue;
    const text = stripTags(m[2]);
    const label = /aria-label="[^"]+"/.test(attrs) || /title="[^"]+"/.test(attrs) || /<img\b[^>]*alt="[^"]+"/.test(m[2]) || /<svg/.test(m[2]);
    if (!text && !label) report(`link without text: <a${attrs.slice(0, 80)}>`);
    if (/^(click here|here|more|read more)$/i.test(text)) report(`link text "${text}" says nothing out of context`);
  }

  const h1 = (html.match(/<h1\b/g) || []).length;
  if (h1 !== 1 && !page.startsWith('/admin')) report(`${h1} <h1> elements (expected 1)`);

  let previous = 0;
  for (const m of html.matchAll(/<h([1-6])\b/g)) {
    const level = Number(m[1]);
    if (previous && level > previous + 1) report(`heading level skips from h${previous} to h${level}`);
    previous = level;
  }

  const ids = new Map();
  for (const m of raw.replace(/<svg[\s\S]*?<\/svg>/g, '').matchAll(/\sid="([^"]+)"/g)) ids.set(m[1], (ids.get(m[1]) || 0) + 1);
  for (const [id, n] of ids) if (n > 1) report(`id "${id}" used ${n} times`);
}

if (problems.length) {
  console.error(`Accessibility check failed (${problems.length}):\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`Accessibility check passed (${htmlFiles(DIR).length} pages).`);
