/**
 * Writes src/data/listings.json: the code of the algorithms of the visualizer in
 * Java, Python and JavaScript, with the line of each step. It takes it from the
 * lessons (listings/lessons.mjs), so that both are always the same, and what is not
 * in them, from listings/own.mjs. `npm run check` calls it to see if it is up to date.
 *
 *   node scripts/generate-listings.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {extractBlocks, LANGS} from '../tests/code-tabs/programs.mjs';
import {LESSONS} from './listings/lessons.mjs';
import {OWN} from './listings/own.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FILE = path.join(ROOT, 'src/data/listings.json');

/** A line without what changes from one language to another. */
const flat = (line, lang) => line.replace(lang === 'python' ? /# .*$/ : /\/\/.*$/, '').replace(/\/\*.*?\*\//g, '').toLowerCase()
  .replace(/&&/g, ' and ').replace(/\|\|/g, ' or ').replace(/!(?!=)/g, 'not ').replace(/===/g, '==').replace(/!==/g, '!=')
  .replace(/\b(self|this|util|math|system)\.#?/g, '').replace(/\b(int|let|const|final)\b/g, '').replace(/[_\s;(){}:#]/g, '');

function lineOf(lines, piece, lang) {
  for (const p of piece.split('|')) {
    const [, text, n] = p.match(/^(.*?)(?:#(\d))?$/);
    const found = lines.map((l, i) => (flat(l, lang).includes(flat(text, 'python')) ? i : -1)).filter((i) => i >= 0);
    if (found.length >= Number(n || 1)) return found[Number(n || 1) - 1];
  }
  return -1;
}

/** {listings, problems}. A listing: {java: {code, at: {name: line from 0}}, …}, and `blocks`, the ones of the lessons. */
export function makeListings(root = ROOT) {
  const {blocks} = extractBlocks(root); const problems = []; const listings = {};
  for (const [id, [ids, pieces]] of Object.entries(LESSONS)) {
    listings[id] = {};
    for (const lang of LANGS) {
      const code = ids.map((b) => { if (!blocks[b]) problems.push(`${id}: there is no code "${b}" in the lessons`); return blocks[b]?.code[lang] || ''; }).join('\n\n');
      const lines = code.split('\n'); const at = {};
      for (const [name, piece] of Object.entries(pieces)) {
        const i = lineOf(lines, typeof piece === 'string' ? piece : piece[lang], lang);
        if (i < 0) problems.push(`${id}, ${lang}: no line for "${name}" (${typeof piece === 'string' ? piece : piece[lang]})`);
        at[name] = i;
      }
      listings[id][lang] = {code, at};
    }
  }
  for (const [id, versions] of Object.entries(OWN)) {
    listings[id] = {};
    for (const lang of LANGS) {
      const at = {};
      const code = versions[lang].trim().split('\n').map((l, i) => { const [, body, names] = l.match(/^(.*?)(?: @([\w,]+))?$/); (names || '').split(',').filter(Boolean).forEach((n) => { at[n] = i; }); return body; }).join('\n');
      listings[id][lang] = {code, at};
    }
  }
  return {listings, problems};
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const {listings, problems} = makeListings();
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  fs.writeFileSync(FILE, `${JSON.stringify(listings)}\n`);
  console.log(`${Object.keys(listings).length} algorithms in ${FILE}`);
}
