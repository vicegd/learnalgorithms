// The code of the visualizer in Java, Python and JavaScript: it is the one of the
// lessons, each step has its line, and what is only in the visualizer (scripts/
// listings/own.mjs) gives the results of the visualizer in the three languages.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

import {FILE, makeListings} from '../scripts/generate-listings.mjs';
import {OWN} from '../scripts/listings/own.mjs';
import {CODE} from '../src/visual/code.js';
import {TABLE_ALGORITHMS} from '../src/visual/tables.js';
import {GREEDY, DECISIONS} from '../src/visual/techniques.js';
import {RECURSION} from '../src/visual/recursion.js';
import {GRAPHS, GRAPH_ALGORITHMS, randomGraph} from '../src/visual/graphs.js';
import {makeRandom} from '../src/practice/random.js';

const {listings, problems} = makeListings();

test('src/data/listings.json is up to date, and every step has its line in the three languages', () => {
  assert.deepEqual(problems, []);
  assert.deepEqual(JSON.parse(fs.readFileSync(FILE, 'utf8')), JSON.parse(JSON.stringify(listings)), 'run: node scripts/generate-listings.mjs');
  assert.deepEqual(Object.keys(listings).sort(), Object.keys(CODE).sort());
  for (const [id, {code}] of Object.entries(CODE)) for (const [lang, l] of Object.entries(listings[id])) {
    const lines = l.code.split('\n');
    for (const {tag} of code) if (tag) assert.ok(lines[l.at[tag]]?.trim(), `${id}, ${lang}: ${tag}`);
    assert.doesNotMatch(l.code, / @[a-z]+(,[a-z]+)*$/m, id);
  }
});

// -- The same results in the three languages

const r = makeRandom('listings'); const seeded = makeRandom('listings-graphs');
const word = (n, letters) => Array.from({length: r.int(1, n)}, () => r.pick([...letters])).join('');
const times = (n, f) => Array.from({length: n}, f);
const last = (a, d) => a.run(d).at(-1);
const CASES = {
  kruskal: [GRAPHS.tree, ...times(5, () => randomGraph({weighted: true}, () => seeded.int(0, 999999) / 1000000))].map((g) => ({in: [g.nodes.length, g.edges], out: Number(GRAPH_ALGORITHMS.kruskal.run(g).at(-1).result)})),
  knapsack: [TABLE_ALGORITHMS.knapsack.data, ...times(8, () => ({weights: r.distinct(4, 1, 9), values: times(4, () => r.int(1, 9)), capacity: r.int(1, 15)}))].map((d) => ({in: [d.weights, d.values, d.capacity], out: last(TABLE_ALGORITHMS.knapsack, d).solution})),
  change: [TABLE_ALGORITHMS.change.data, ...times(8, () => ({coins: [1, ...r.distinct(3, 2, 9).sort((a, b) => a - b)], amount: r.int(1, 15)}))].map((d) => ({in: [d.coins, d.amount], out: last(TABLE_ALGORITHMS.change, d).solution})),
  lcs: [TABLE_ALGORITHMS.lcs.data, ...times(8, () => ({a: word(8, 'ABC'), b: word(8, 'ABC')}))].map((d) => ({in: [d.a, d.b], out: last(TABLE_ALGORITHMS.lcs, d).solution})),
  edit: [TABLE_ALGORITHMS.edit.data, ...times(8, () => ({a: word(8, 'ABC'), b: word(8, 'ABC')}))].map((d) => ({in: [d.a, d.b], out: last(TABLE_ALGORITHMS.edit, d).solution})),
  memo: [1, 2, 5, 7].map((n) => ({in: [n], out: last(RECURSION.memo, {n}).result})),
  huffman: [GREEDY.huffman.data, ...times(8, () => ({text: `AB${word(12, 'ABCDEF')}`}))].map((d) => ({in: [d.text], out: last(GREEDY.huffman, d).result})),
  alphabeta: [DECISIONS.alphabeta.data, ...times(8, () => ({leaves: times(9, () => r.int(0, 20))}))].map((d) => ({in: [[0, 3, 6].map((i) => d.leaves.slice(i, i + 3))], out: last(DECISIONS.alphabeta, d).result})),
  assignment: [DECISIONS.assignment.data, ...times(8, () => ({cost: times(4, () => times(4, () => r.int(1, 40)))}))].map((d) => ({in: [d.cost], out: last(DECISIONS.assignment, d).result})),
};
const FUNCTIONS = {kruskal: 'kruskal', knapsack: 'knapsack', change: 'change', lcs: 'lcs', edit: ['editDistance', 'edit_distance', 'editDistance'], memo: 'climb', huffman: 'huffman', alphabeta: ['bestMove', 'best_move', 'bestMove'], assignment: ['assign', 'assign', 'assign']};
const nameOf = (id, k) => (Array.isArray(FUNCTIONS[id]) ? FUNCTIONS[id][k] : FUNCTIONS[id]);
// the ones that return edges or codes are compared by their cost
const COST = {kruskal: (e) => e.reduce((s, [, , w]) => s + w, 0), huffman: (codes, [text]) => [...text].reduce((s, c) => s + codes[c].length, 0)};
const expect = (id, text, k) => {
  const found = text.trim().split('\n').map((l) => JSON.parse(l));
  CASES[id].forEach((c, i) => assert.deepEqual(COST[id] ? COST[id](found[i], c.in) : found[i], c.out, `${['Java', 'Python', 'JavaScript'][k]}, ${id} ${JSON.stringify(c.in)}`));
};
const run = (command, args, file, source) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'listings-')); const f = path.join(dir, file); fs.writeFileSync(f, source);
  const out = spawnSync(command, [...args, f], {encoding: 'utf8'}); fs.rmSync(dir, {recursive: true});
  assert.equal(out.status, 0, out.stderr); return out.stdout;
};
const has = (command, arg) => spawnSync(command, [arg]).status === 0 || (process.env.CI ? assert.fail(`${command} is missing`) : false);

test('the code that is only in the visualizer gives its results in JavaScript', () => {
  for (const id of Object.keys(OWN)) expect(id, run('node', [], 'main.cjs', `${listings[id].javascript.code}\nfor (const c of ${JSON.stringify(CASES[id].map((c) => c.in))}) console.log(JSON.stringify(${nameOf(id, 2)}(...c)));`), 2);
});

test('and in Python', {skip: !has('python3', '--version')}, () => {
  for (const id of Object.keys(OWN)) expect(id, run('python3', [], 'main.py', `${listings[id].python.code}\n\nimport json\nfor c in json.loads(${JSON.stringify(JSON.stringify(CASES[id].map((c) => c.in)))}):\n    print(json.dumps(${nameOf(id, 1)}(*c)))\n`), 1);
});

test('and in Java', {skip: !has('java', '-version')}, () => {
  const literal = (x) => (Array.isArray(x) ? (Array.isArray(x[0]) ? `new int[][] {${x.map((y) => `{${y}}`)}}` : `new int[] {${x}}`) : JSON.stringify(x));
  const show = `static String show(Object x) {
    if (x instanceof int[] a) return Arrays.toString(a);
    if (x instanceof List<?> l) { List<String> s = new ArrayList<>(); for (Object y : l) s.add(show(y)); return s.toString(); }
    if (x instanceof Map<?, ?> m) { List<String> s = new ArrayList<>(); m.forEach((k, v) -> s.add(show("" + k) + ":" + show(v))); return "{" + String.join(",", s) + "}"; }
    return x instanceof String ? "\\"" + x + "\\"" : "" + x;
  }`;
  // all of them in one file, each one in its class: starting Java is slow
  const ids = Object.keys(OWN);
  const classes = ids.map((id) => `class C_${id} {\n${listings[id].java.code}\n}`).join('\n');
  const calls = ids.flatMap((id) => CASES[id].map((c) => (id === 'assignment' ? `{ C_${id} o = new C_${id}(); o.cost = ${literal(c.in[0])}; System.out.println(show(o.assign())); }` : `System.out.println(show(new C_${id}().${nameOf(id, 0)}(${c.in.map(literal)})));`)));
  const out = run('java', [], 'Main.java', `import java.util.*;\npublic class Main {\n${show}\npublic static void main(String[] args) {\n${calls.join('\n')}\n}\n}\n${classes}`).trim().split('\n');
  for (const id of ids) expect(id, out.splice(0, CASES[id].length).join('\n'), 0);
});
