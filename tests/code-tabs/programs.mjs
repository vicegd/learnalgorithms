// Builds the programs of the CodeTabs test cases (see cases.mjs). Used by the
// tests (tests/code-tabs.test.mjs) and by scripts/generate-code-runs.mjs, which
// turns them into the programs that the "Run" button of the site executes.
// `code(id, lang)` gives the code of a block (the generator of the site
// replaces the block being run with a marker, to insert the reader's edits).

import fs from 'node:fs';
import path from 'node:path';

export const LANGS = ['java', 'python', 'javascript'];
const CONTENT_DIRS = ['concepts', 'algorithms'];

export const indent = (code, spaces) =>
  code
    .split('\n')
    .map((l) => (l ? ' '.repeat(spaces) + l : l))
    .join('\n');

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

export function extractBlocks(root) {
  const blocks = {};
  const problems = [];
  for (const dir of CONTENT_DIRS) {
    for (const file of mdxFiles(path.join(root, dir))) {
      const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
      const rel = path.relative(root, file);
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

// ------------------------------------------------------------ sort programs

// Top-level declarations of the support blocks lose `public`, so that all the
// Java code fits in one file (java Main.java, without a separate compilation).
const javaSupport = (code) =>
  [code('sorting-algorithm-interface', 'java'), code('sorting-util', 'java')]
    .map((c) => c.replace(/^public\s+/gm, ''))
    .join('\n\n');

export function sortProgram(code, lang, c) {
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

${javaSupport(code)}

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

/** The examples that the sorting algorithms sort on the site. */
export const SORT_EXAMPLES = [
  [4, 5, 6, 1, 3, 2, 7, 8],
  [5, 6, 1, 3, 9, 8, 7, 4, 2],
  [8, 7, 6, 5, 4, 3, 2, 1],
  [3, 1, 3, 2, 3],
];

// The sorting algorithms read their inputs from stdin in the tests; on the
// site they sort a few fixed examples and print them.
export function sortDemoProgram(code, lang, c) {
  const parts = c.blocks.map((id) => code(id, lang));
  if (c.extra) parts.push(c.extra[lang].trim());
  const body = parts.join('\n\n');
  const examples = JSON.stringify(SORT_EXAMPLES).replace(/,/g, ', ');
  if (lang === 'java') {
    const javaExamples = examples.replace(/\[/g, '{').replace(/\]/g, '}');
    return {
      'Main.java': `import java.util.*;

public class Main {
    public static void main(String[] args) {
        SortingAlgorithm algorithm = new Algorithm();
        for (int[] a : new int[][] ${javaExamples}) {
            System.out.println("before: " + Arrays.toString(a));
            algorithm.sort(a);
            System.out.println("after:  " + Arrays.toString(a));
            System.out.println();
        }
    }
}

${javaSupport(code)}

class Algorithm implements SortingAlgorithm {
${indent(body, 4)}
}
`,
    };
  }
  if (lang === 'python') {
    return {
      'util.py': code('sorting-util', 'python') + '\n',
      'main.py': `import util

${code('sorting-algorithm-interface', 'python')}


class Algorithm:
${indent(body, 4)}


algorithm: SortingAlgorithm = Algorithm()
for a in ${examples}:
    print("before:", a)
    algorithm.sort(a)
    print("after: ", a)
    print()
`,
    };
  }
  return {
    'main.mjs': `${code('sorting-util', 'javascript')}

${code('sorting-algorithm-interface', 'javascript')}

class Algorithm extends SortingAlgorithm {
${indent(body, 2)}
}

const show = (a) => '[' + a.join(', ') + ']';
const algorithm = new Algorithm();
for (const a of ${examples}) {
  console.log('before: ' + show(a));
  algorithm.sort(a);
  console.log('after:  ' + show(a));
  console.log();
}
`,
  };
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

export function stressProgram(code, lang, variant) {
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

${javaSupport(code)}
`,
    };
  }
  if (lang === 'python') {
    return {'main.py': `${algorithm}\n\n${snippet}\n`};
  }
  return {'main.mjs': `${code('sorting-util', 'javascript')}\n\n${algorithm}\n\n${snippet}\n`};
}

// --------------------------------------------------------------- run cases

// A 'run' case joins its blocks into a program per language and appends a
// `main` (also per language) that prints results. Java blocks that declare a
// class, interface or record go outside class Main (without `public`); the
// rest (static methods) go inside it. JavaScript imports go to the top.

const TOP_LEVEL_JAVA = /^(?:public\s+)?(?:final\s+|abstract\s+)?(?:class|interface|record|enum)\b/m;

export function runProgram(code, lang, c) {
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
      // `nested`: a class of the lesson that stays inside class Main
      if (!c.nested && TOP_LEVEL_JAVA.test(b.split('\n').find((l) => l.trim() && !l.trim().startsWith('//') && !l.trim().startsWith('@')) || '')) outside.push(b.replace(/^public\s+/m, ''));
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
