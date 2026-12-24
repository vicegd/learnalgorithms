// Checks the code shown in <CodeTabs> blocks: every block has its Java,
// Python and JavaScript versions, the Python and JavaScript versions are valid
// code, and the cases of tests/code-tabs/cases.mjs behave the same in the
// three languages.
// The code is taken from the lessons themselves, so what is tested is exactly
// what students read. See tests/code-tabs/cases.mjs.
//
// Needs java (11 or later), python3 and node. Locally, a missing language is
// skipped; on CI (CI=true) it is an error.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

import {CASES} from './code-tabs/cases.mjs';
import * as programs from './code-tabs/programs.mjs';
import {LANGS, extractBlocks} from './code-tabs/programs.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const {blocks: BLOCKS, problems: PROBLEMS} = extractBlocks(ROOT);

test('every CodeTabs block has an id and the three languages', () => {
  assert.deepEqual(PROBLEMS, []);
});

test('every test case has its CodeTabs block', () => {
  const stale = Object.keys(CASES).filter((id) => !BLOCKS[id]);
  assert.deepEqual(stale, [], 'these cases in tests/code-tabs/cases.mjs no longer exist in the site');
  const used = new Set(Object.values(CASES).flatMap((c) => c.blocks || []));
  const unused = Object.entries(CASES)
    .filter(([id, c]) => c.kind === 'part' && !used.has(id))
    .map(([id]) => id);
  assert.deepEqual(unused, [], 'these parts are not used by any case');
});

// ------------------------------------------------------------------ runners

const COMMANDS = {java: 'java', python: 'python3', javascript: process.execPath};

function available(lang) {
  const r = spawnSync(COMMANDS[lang], ['--version'], {encoding: 'utf8'});
  return r.status === 0;
}
const AVAILABLE = Object.fromEntries(LANGS.map((l) => [l, available(l)]));

function skipIfMissing(t, lang) {
  if (AVAILABLE[lang]) return false;
  if (process.env.CI) assert.fail(`${COMMANDS[lang]} is not installed`);
  t.skip(`${COMMANDS[lang]} is not installed`);
  return true;
}

const code = (id, lang) => BLOCKS[id].code[lang];
const sortProgram = (lang, c) => programs.sortProgram(code, lang, c);
const stressProgram = (lang, variant) => programs.stressProgram(code, lang, variant);
const runProgram = (lang, c) => programs.runProgram(code, lang, c);

function run(lang, files, input) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'codetabs-'));
  try {
    for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), content);
    const main = {java: 'Main.java', python: 'main.py', javascript: 'main.mjs'}[lang];
    const r = spawnSync(COMMANDS[lang], [main], {cwd: dir, input, encoding: 'utf8', timeout: 120_000});
    assert.equal(r.status, 0, `${lang} failed:\n${r.stderr}`);
    return r.stdout;
  } finally {
    fs.rmSync(dir, {recursive: true, force: true});
  }
}

// ------------------------------------------------------------------- inputs

function inputs() {
  let seed = 12345;
  const rnd = (bound) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed % bound;
  };
  const range = (n, f) => Array.from({length: n}, (_, i) => f(i));
  const list = [
    [],
    [1],
    [2, 1],
    [1, 2],
    [3, 3, 3],
    [4, 5, 6, 1, 3, 2, 7, 8],
    [5, 6, 1, 3, 9, 8, 7, 4, 2],
    [2, 3, 4, 5, 6, 7, 8, 1],
    [8, 1, 2, 3, 4, 5, 6, 7],
    [-5, 0, -1, 7, -5, 3],
    range(100, (i) => i),
    range(100, (i) => 100 - i),
    range(100, () => 7),
    range(100, (i) => i % 3),
  ];
  for (let k = 0; k < 200; k++) list.push(range(rnd(40), () => rnd(10)));
  for (let k = 0; k < 10; k++) list.push(range(300 + rnd(200), () => rnd(2_000_001) - 1_000_000));
  return list;
}

const INPUTS = inputs();
const INPUT_TEXT = `${INPUTS.length}\n${INPUTS.map((a) => a.join(' ')).join('\n')}\n`;
const EXPECTED = INPUTS.map((a) => [...a].sort((x, y) => x - y));

function parseOutput(text) {
  return text
    .split('\n')
    .slice(0, INPUTS.length)
    .map((l) => (l.trim() ? l.trim().split(/\s+/).map(Number) : []));
}

for (const [id, c] of Object.entries(CASES)) {
  if (c.kind !== 'sort' || !BLOCKS[id]) continue;
  for (const lang of LANGS) {
    test(`${id} (${lang}) sorts like the reference`, (t) => {
      if (skipIfMissing(t, lang)) return;
      const output = run(lang, sortProgram(lang, c), INPUT_TEXT);
      const got = parseOutput(output);
      for (let k = 0; k < INPUTS.length; k++) {
        assert.deepEqual(got[k], EXPECTED[k], `input: ${INPUTS[k].join(' ')}`);
      }
    });
  }
}

// ------------------------------------------------------------- stress test

if (BLOCKS['sorting-stress-test']) {
  for (const lang of LANGS) {
    test(`sorting-stress-test (${lang}) accepts a correct sort and catches a wrong one`, (t) => {
      if (skipIfMissing(t, lang)) return;
      assert.equal(run(lang, stressProgram(lang, 'good'), '').trim(), '');
      assert.match(run(lang, stressProgram(lang, 'bad'), ''), /^Failed for/);
    });
  }
}

// ------------------------------------------------------------------ syntax

// Every Python and JavaScript version must at least be valid code (blocks of
// kind 'fragment', which contain "..." placeholders, are skipped).
const FRAGMENTS = new Set(Object.entries(CASES).filter(([, c]) => c.kind === 'fragment').map(([id]) => id));
const SYNTAX_IDS = Object.keys(BLOCKS).filter((id) => !FRAGMENTS.has(id));

test('every JavaScript version is valid JavaScript', async () => {
  const vm = await import('node:vm');
  const bad = [];
  for (const id of SYNTAX_IDS) {
    // imports are only valid in modules; vm.Script compiles scripts
    const js = code(id, 'javascript').replace(/^import .*$/gm, '');
    // a block can be a whole program, the members of a class or the body of a function
    const ok = [js, `class Wrapper {\n${js}\n}`, `async function wrapper() {\n${js}\n}`].some((src) => {
      try {
        new vm.Script(src);
        return true;
      } catch {
        return false;
      }
    });
    if (!ok) {
      let message = '';
      try {
        new vm.Script(js);
      } catch (e) {
        message = e.message;
      }
      bad.push(`${id} (${BLOCKS[id].file}): ${message}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('every Python version is valid Python', (t) => {
  if (skipIfMissing(t, 'python')) return;
  const snippets = Object.fromEntries(SYNTAX_IDS.map((id) => [id, code(id, 'python')]));
  const checker = `import ast, json, sys, textwrap
bad = []
for id, src in json.load(sys.stdin).items():
    try:
        ast.parse(src)
    except SyntaxError:
        try:
            # the body of a function (for example, a block that ends with return)
            ast.parse("def wrapper():\\n" + textwrap.indent(src, "    "))
        except SyntaxError as e:
            bad.append(f"{id}: {e}")
print(json.dumps(bad))
`;
  const out = run('python', {'main.py': checker}, JSON.stringify(snippets));
  assert.deepEqual(JSON.parse(out), []);
});

// --------------------------------------------------------------- run cases

// The three programs of a 'run' case must print exactly the same text, unless
// the case says otherwise (`expected`, `match`).
for (const [id, c] of Object.entries(CASES)) {
  if (c.kind !== 'run') continue;
  test(`${id}: Java, Python and JavaScript print the same`, (t) => {
    const outputs = {};
    for (const lang of LANGS) {
      if (skipIfMissing(t, lang)) return;
      outputs[lang] = run(lang, runProgram(lang, c), '').replace(/\r\n/g, '\n').trimEnd();
    }
    assert.notEqual(outputs.java, '', 'the Java program printed nothing');
    if (c.expected) {
      assert.deepEqual(outputs, c.expected);
      return;
    }
    if (c.match) {
      for (const lang of LANGS) assert.match(outputs[lang], c.match, lang);
      return;
    }
    assert.equal(outputs.python, outputs.java, 'Python differs from Java');
    assert.equal(outputs.javascript, outputs.java, 'JavaScript differs from Java');
  });
}

// ------------------------------------------------------------ Run button

// The "Run" button of the site runs the programs of the cases above, with the
// code of the block put back in place of a marker (scripts/generate-code-runs.mjs
// and static/workers/code-runner*.mjs in the browser; POST /run of the API for
// Java, which puts the code back in the same way). Putting the code back must give the
// same programs, and JavaScript must print the same in the page's runner as
// in Node.js. The sorting cases print a few examples on the site instead of
// reading stdin: those programs must run too.

test('the Run button runs the tested programs', async (t) => {
  if (skipIfMissing(t, 'python')) return;
  const core = await import('../static/workers/code-runner-core.mjs');
  const normalize = (files) =>
    Object.fromEntries(Object.entries(files).map(([k, v]) => [k, v.replace(/[ \t]+$/gm, '')]));
  const done = new Set();
  for (const c of Object.values(CASES)) {
    if (c.kind !== 'run' && c.kind !== 'sort') continue;
    const build = c.kind === 'run' ? programs.runProgram : programs.sortDemoProgram;
    for (const id of c.blocks) {
      if (done.has(id)) continue;
      done.add(id);
      for (const lang of LANGS) {
        const marked = build((i, l) => (i === id ? core.MARKER : code(i, l)), lang, c);
        const inserted = Object.fromEntries(
          Object.entries(marked).map(([name, text]) => [name, core.insertCode(text, code(id, lang))]),
        );
        const expected = build(code, lang, c);
        assert.deepEqual(normalize(inserted), normalize(expected), `${id} (${lang}): the code is not put back as it was`);
        if (lang === 'javascript') {
          const out = core.outputCollector();
          core.runJavaScript(inserted['main.mjs'], out);
          if (c.match) assert.match(out.text.trimEnd(), c.match, id);
          else assert.equal(out.text.trimEnd(), run('javascript', inserted, '').trimEnd(), `${id}: the page's runner prints something else`);
        } else if (c.kind === 'sort' && AVAILABLE[lang]) {
          // the Java and Python versions of the sorting examples run only here
          assert.match(run(lang, inserted, ''), /^before: \[4, 5, 6, 1, 3, 2, 7, 8\]\nafter:  \[1, 2, 3, 4, 5, 6, 7, 8\]/, `${id} (${lang})`);
        }
      }
    }
  }
});

// ---------------------------------------------------------- lines of errors

test('the errors of a run point to the lines of the block', async (t) => {
  const core = await import('../static/workers/code-runner-core.mjs');
  const c = CASES.hanoi;
  // what the page shows for `source` in place of the block
  const message = (lang, source) => {
    const main = {java: 'Main.java', python: 'main.py', javascript: 'main.mjs'}[lang];
    const template = programs.runProgram((i, l) => (i === 'hanoi' ? core.MARKER : code(i, l)), lang, c)[main];
    const program = core.insertCode(template, source);
    if (lang === 'javascript') {
      try {
        core.runJavaScript(program, core.outputCollector());
      } catch (err) {
        return core.mapErrorLines(`${err.name}: ${err.message} (main.mjs:${core.errorLine(err)})`, template, source);
      }
      return '';
    }
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'codetabs-'));
    fs.writeFileSync(path.join(dir, main), program);
    const r = spawnSync(COMMANDS[lang], [main], {cwd: dir, encoding: 'utf8'});
    fs.rmSync(dir, {recursive: true, force: true});
    return core.mapErrorLines(r.stderr.replaceAll(dir + path.sep, ''), template, source);
  };
  assert.equal(message('javascript', 'function move() {\n  const x = 1;\n  return y;\n}'), 'ReferenceError: y is not defined (line 3)');
  assert.equal(message('javascript', '// nothing'), 'ReferenceError: move is not defined (outside this block)');
  if (!skipIfMissing(t, 'python')) {
    const py = message('python', 'def move(*args):\n    x = 1\n    return y\n');
    assert.match(py, /^ {2}line 3, in move$/m);
    assert.match(py, /^ {2}In the code outside this block, in <module>$/m);
    assert.match(message('python', 'def move(*args)\n    pass'), /^ {2}line 1$/m);
  }
  if (!skipIfMissing(t, 'java')) {
    assert.match(message('java', 'void move(int n, char a, char b, char c) {\n    int x = "a";\n}'), /^line 2: error: incompatible types/m);
    assert.match(message('java', 'void move(int n, char a, char b, char c) {\n\n    int x = 1 / 0;\n}'), /at Main\.move\(line 3\)/);
  }
});
