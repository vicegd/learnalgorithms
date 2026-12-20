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

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LANGS = ['java', 'python', 'javascript'];
const CONTENT_DIRS = ['concepts', 'algorithms'];

// ---------------------------------------------------------------- extraction

function mdxFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...mdxFiles(p));
    else if (/\.mdx?$/.test(entry.name)) out.push(p);
  }
  return out;
}

function extractBlocks() {
  const blocks = {};
  const problems = [];
  for (const dir of CONTENT_DIRS) {
    for (const file of mdxFiles(path.join(ROOT, dir))) {
      const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
      const rel = path.relative(ROOT, file);
      for (const m of text.matchAll(/<CodeTabs([^>]*)>([\s\S]*?)<\/CodeTabs>/g)) {
        const id = /id="([^"]+)"/.exec(m[1])?.[1];
        if (!id) {
          problems.push(`${rel}: <CodeTabs> without id`);
          continue;
        }
        if (blocks[id]) problems.push(`${rel}: duplicated CodeTabs id "${id}"`);
        const code = {};
        for (const c of m[2].matchAll(/^```(\w+)[^\n]*\n([\s\S]*?)\n```$/gm)) code[c[1]] = c[2];
        for (const lang of LANGS) {
          if (!code[lang]) problems.push(`${rel}: CodeTabs "${id}" has no ${lang} version`);
        }
        blocks[id] = {file: rel, code};
      }
    }
  }
  return {blocks, problems};
}

const {blocks: BLOCKS, problems: PROBLEMS} = extractBlocks();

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

const indent = (code, spaces) =>
  code
    .split('\n')
    .map((l) => (l ? ' '.repeat(spaces) + l : l))
    .join('\n');

const code = (id, lang) => BLOCKS[id].code[lang];

// Top-level declarations of the support blocks lose `public`, so that all the
// Java code fits in one file (java Main.java, without a separate compilation).
const javaSupport = () =>
  [code('sorting-algorithm-interface', 'java'), code('sorting-util', 'java')]
    .map((c) => c.replace(/^public\s+/gm, ''))
    .join('\n\n');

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

// ------------------------------------------------------------ sort programs

function sortProgram(lang, c) {
  const parts = c.blocks.map((id) => code(id, lang));
  if (c.extra) parts.push(c.extra[lang].trim());
  const body = parts.join('\n\n');
  if (lang === 'java') {
    return {
      'Main.java': `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        int count = Integer.parseInt(in.readLine().trim());
        SortingAlgorithm algorithm = new Algorithm();
        StringBuilder out = new StringBuilder();
        for (int t = 0; t < count; t++) {
            String line = in.readLine().trim();
            int[] a = line.isEmpty() ? new int[0]
                : Arrays.stream(line.split(" ")).mapToInt(Integer::parseInt).toArray();
            algorithm.sort(a);
            for (int k = 0; k < a.length; k++) out.append(k > 0 ? " " : "").append(a[k]);
            out.append('\\n');
        }
        System.out.print(out);
    }
}

${javaSupport()}

class Algorithm implements SortingAlgorithm {
${indent(body, 4)}
}
`,
    };
  }
  if (lang === 'python') {
    return {
      'util.py': code('sorting-util', 'python') + '\n',
      'main.py': `import sys

import util

${code('sorting-algorithm-interface', 'python')}


class Algorithm:
${indent(body, 4)}


lines = sys.stdin.read().split("\\n")
algorithm: SortingAlgorithm = Algorithm()
out = []
for t in range(int(lines[0])):
    a = [int(x) for x in lines[1 + t].split()]
    algorithm.sort(a)
    out.append(" ".join(map(str, a)))
print("\\n".join(out))
`,
    };
  }
  return {
    'main.mjs': `import {readFileSync} from 'node:fs';

${code('sorting-util', 'javascript')}

${code('sorting-algorithm-interface', 'javascript')}

class Algorithm extends SortingAlgorithm {
${indent(body, 2)}
}

const lines = readFileSync(0, 'utf8').split('\\n');
const algorithm = new Algorithm();
const out = [];
for (let t = 0; t < Number(lines[0]); t++) {
  const a = lines[1 + t].trim() ? lines[1 + t].trim().split(' ').map(Number) : [];
  algorithm.sort(a);
  out.push(a.join(' '));
}
console.log(out.join('\\n'));
`,
  };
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

const STRESS_ALGORITHMS = {
  java: {
    good: 'SortingAlgorithm algorithm = a -> Arrays.sort(a);',
    bad: 'SortingAlgorithm algorithm = a -> { Arrays.sort(a); if (a.length > 1 && a[0] != a[1]) Util.swap(a, 0, 1); };',
  },
  python: {
    good: 'class Good:\n    def sort(self, a):\n        a.sort()\n\nalgorithm = Good()',
    bad:
      'class Bad:\n    def sort(self, a):\n        a.sort()\n        if len(a) > 1 and a[0] != a[1]:\n            a[0], a[1] = a[1], a[0]\n\nalgorithm = Bad()',
  },
  javascript: {
    good: 'const algorithm = {sort: (a) => a.sort((x, y) => x - y)};',
    bad:
      'const algorithm = {sort: (a) => { a.sort((x, y) => x - y); if (a.length > 1 && a[0] !== a[1]) Util.swap(a, 0, 1); }};',
  },
};

function stressProgram(lang, variant) {
  const algorithm = STRESS_ALGORITHMS[lang][variant];
  const snippet = code('sorting-stress-test', lang);
  if (lang === 'java') {
    return {
      'Main.java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
${indent(algorithm, 8)}
${indent(snippet, 8)}
    }
}

${javaSupport()}
`,
    };
  }
  if (lang === 'python') {
    return {'main.py': `${algorithm}\n\n${snippet}\n`};
  }
  return {'main.mjs': `${code('sorting-util', 'javascript')}\n\n${algorithm}\n\n${snippet}\n`};
}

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

// A 'run' case joins its blocks into a program per language and appends a
// `main` (also per language) that prints results. The three programs must
// print exactly the same text. Java blocks that declare a class, interface or
// record go outside class Main (without `public`); the rest (static methods)
// go inside it. JavaScript imports are moved to the top of the file.

const TOP_LEVEL_JAVA = /^(?:public\s+)?(?:final\s+|abstract\s+)?(?:class|interface|record|enum)\b/m;

function runProgram(lang, c) {
  let blocks = c.blocks.map((id) => code(id, lang));
  // `wrap` puts the blocks inside a class (or other code) that the lesson does not show
  if (c.wrap) blocks = [c.wrap[lang](blocks.join('\n\n'))];
  const support = (c.support && c.support[lang]) || '';
  let main = c.main[lang].replace(/^\n+|\s+$/g, '');
  // `statements`: the blocks are statements, not declarations; they run
  // after `before` (which declares their variables) and before `main`
  if (c.statements) {
    main = [c.before?.[lang], ...blocks, main].filter(Boolean).join('\n');
    blocks = [];
  }
  if (lang === 'java') {
    const inside = [];
    const outside = [];
    for (const b of [...blocks, support]) {
      if (!b) continue;
      if (TOP_LEVEL_JAVA.test(b.split('\n').find((l) => l.trim() && !l.trim().startsWith('//') && !l.trim().startsWith('@')) || '')) outside.push(b.replace(/^public\s+/m, ''));
      else inside.push(b);
    }
    return {
      'Main.java': `import java.util.*;
import java.util.function.*;
import java.util.stream.*;

public class Main {
${indent(inside.join('\n\n'), 4)}

    // main runs on an instance, so that the lesson can use static and instance methods
    public static void main(String[] args) throws Exception {
        new Main().run();
    }

    void run() throws Exception {
${indent(main, 8)}
    }
}

${outside.join('\n\n')}
`,
    };
  }
  if (lang === 'python') {
    return {'main.py': `${[...blocks, support].filter(Boolean).join('\n\n\n')}\n\n\n${main}\n`};
  }
  const all = [...blocks, support, main].filter(Boolean).join('\n\n');
  const imports = [...new Set(all.match(/^import .*$/gm) || [])];
  return {'main.mjs': `${imports.join('\n')}\n\n${all.replace(/^import .*$/gm, '')}\n`};
}

for (const [id, c] of Object.entries(CASES)) {
  if (c.kind !== 'run') continue;
  test(`${id}: Java, Python and JavaScript print the same`, (t) => {
    const outputs = {};
    for (const lang of LANGS) {
      if (skipIfMissing(t, lang)) return;
      outputs[lang] = run(lang, runProgram(lang, c), '').replace(/\r\n/g, '\n').trimEnd();
    }
    assert.notEqual(outputs.java, '', 'the Java program printed nothing');
    assert.equal(outputs.python, outputs.java, 'Python differs from Java');
    assert.equal(outputs.javascript, outputs.java, 'JavaScript differs from Java');
  });
}
