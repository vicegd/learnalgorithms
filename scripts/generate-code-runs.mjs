// Generates what the "Run" button of the CodeTabs blocks needs (run before
// `npm start` and `npm run build`; the outputs are not in git):
//
// - static/code-runs/<id>.json: for each block that has a 'run' or 'sort' test
//   case (tests/code-tabs/cases.mjs), the Java, Python and JavaScript programs of the
//   case, with the code of the block replaced by a marker, and the code of the
//   block itself. The page puts the code (as written in the lesson, or as
//   edited by the reader) in place of the marker and runs the program.
// - src/data/code-runs.json: the ids of those blocks.
// - static/pyodide/: the files of Pyodide (Python compiled to WebAssembly),
//   copied from node_modules, so that Python runs without any external site.

import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

import {CASES} from '../tests/code-tabs/cases.mjs';
import {extractBlocks, runProgram, sortDemoProgram} from '../tests/code-tabs/programs.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const MARKER = '__LEARNALGORITHMS_CODE__';
// Java runs on the server (POST /run of the API, see api/runner); the page
// only needs its programs, which the API reads from here.
const LANGS = ['java', 'python', 'javascript'];
const MAIN = {java: 'Main.java', python: 'main.py', javascript: 'main.mjs'};

const {blocks, problems} = extractBlocks(ROOT);
if (problems.length) {
  console.error(`generate-code-runs: problems in the CodeTabs blocks:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}

const outDir = path.join(ROOT, 'static', 'code-runs');
fs.rmSync(outDir, {recursive: true, force: true});
fs.mkdirSync(outDir, {recursive: true});

const ids = [];
for (const c of Object.values(CASES)) {
  if (c.kind !== 'run' && c.kind !== 'sort') continue;
  for (const id of c.blocks) {
    if (ids.includes(id) || !blocks[id]) continue;
    const entry = {};
    for (const lang of LANGS) {
      const code = (i, l) => (i === id ? MARKER : blocks[i].code[l]);
      const files = c.kind === 'run' ? runProgram(code, lang, c) : sortDemoProgram(code, lang, c);
      const count = Object.values(files).reduce((n, text) => n + text.split(MARKER).length - 1, 0);
      if (count !== 1) throw new Error(`generate-code-runs: ${id} (${lang}): the marker appears ${count} times`);
      entry[lang] = {files, main: MAIN[lang], code: blocks[id].code[lang]};
    }
    fs.writeFileSync(path.join(outDir, `${id}.json`), JSON.stringify(entry));
    ids.push(id);
  }
}
ids.sort();
fs.mkdirSync(path.join(ROOT, 'src', 'data'), {recursive: true});
fs.writeFileSync(path.join(ROOT, 'src', 'data', 'code-runs.json'), JSON.stringify(ids) + '\n');

// Pyodide: only the files needed to run the standard library
const pyodideSrc = path.join(ROOT, 'node_modules', 'pyodide');
const pyodideDst = path.join(ROOT, 'static', 'pyodide');
fs.rmSync(pyodideDst, {recursive: true, force: true});
fs.mkdirSync(pyodideDst, {recursive: true});
for (const f of ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json']) {
  fs.copyFileSync(path.join(pyodideSrc, f), path.join(pyodideDst, f));
}

console.log(`generate-code-runs: ${ids.length} runnable blocks, Pyodide copied.`);
