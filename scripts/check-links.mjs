#!/usr/bin/env node
/**
 * Every internal link of the built site leads to a page, and to a section, that exists:
 *
 *   npm run check:links        (after npm run build; also on every deploy)
 *
 * It looks at the links of the built pages, and at the addresses written in the code (flashcards,
 * practice, cheat sheet, study paths…), most of which are not in the HTML until the page runs.
 */
import fs from 'node:fs';
import path from 'node:path';

const BUILD = 'build';
const walk = (dir) => fs.readdirSync(dir, {withFileTypes: true}).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const problems = new Set();
const pages = new Map(); // file → its ids

function ids(file) {
  if (!pages.has(file)) pages.set(file, new Set([...fs.readFileSync(file, 'utf8').matchAll(/\sid=(?:"([^"]*)"|([^\s">]+))/g)].map((m) => m[1] ?? m[2])));
  return pages.get(file);
}
function target(page) {
  const clean = decodeURIComponent(page).replace(/\/+$/, '') || '/index';
  return [`${clean}.html`, `${clean}/index.html`, clean].map((p) => path.join(BUILD, p)).find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
}
function check(link, from, anchors) {
  const [address, section] = link.split('#');
  const file = target(address.split('?')[0]);
  if (!file) problems.add(`${from}: ${address} does not exist.`);
  else if (anchors && section && file.endsWith('.html') && !ids(file).has(decodeURIComponent(section))) problems.add(`${from}: ${address} has no section #${section}.`);
}

const files = walk(BUILD).filter((f) => f.endsWith('.html'));
let links = 0;
for (const f of files) {
  const own = `/${path.relative(BUILD, f).replaceAll('\\', '/').replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '')}`;
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/<a\s[^>]*?href=(?:"([^"]*)"|([^\s">]+))/g)) {
    const href = (m[1] ?? m[2]).replaceAll('&amp;', '&').replace(/^https:\/\/learnalgorithms\.dev(?=\/|$)/, '') || '/';
    if (href.startsWith('#')) { links += 1; if (href.length > 1) check(own + href, own, true); } else if (/^\/(?!\/)/.test(href)) { links += 1; check(href, own, href.startsWith('/concepts')); }
  }
}
const SOURCES = [...walk('src'), ...walk('api/app'), 'sidebars.js', 'docusaurus.config.js'].filter((f) => /\.(js|jsx|py)$/.test(f) && !f.endsWith('movedPages.js'));
for (const f of SOURCES) {
  const text = fs.readFileSync(f, 'utf8').replace(/^\s*(\/\/|\*|#).*$/gm, '');
  for (const m of text.matchAll(/['"`](\/concepts\/[a-z0-9-]+\/[a-z0-9-]+(?:#[\w-]+)?)['"`]/g)) { links += 1; check(m[1], f, true); }
}

if (problems.size) {
  console.error(`Link check failed (${problems.size}):\n- ${[...problems].join('\n- ')}`);
  process.exit(1);
}
console.log(`Link check passed: ${links} internal links in ${files.length} pages.`);
