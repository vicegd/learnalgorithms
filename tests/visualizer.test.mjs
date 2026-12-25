import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {GRAPHS, GRAPH_ALGORITHMS, neighbors, randomGraph} from '../src/visual/graphs.js';
import {TABLE_ALGORITHMS, readCoins, readKnapsack, readWords} from '../src/visual/tables.js';
import {queens} from '../src/visual/queens.js';
import {TEXT_ALGORITHMS, readText} from '../src/visual/text.js';
import {START_KEYS, bTree, readKeys} from '../src/visual/btree.js';
import {strongComponents} from '../src/practice/further.js';
import {makeRandom} from '../src/practice/random.js';
import {dijkstra, fewestCoins, knapsackTable, kruskalCost, lcsTable, editTable} from '../src/practice/techniques.js';

const run = (id, g, s = 0) => GRAPH_ALGORITHMS[id].run(g, s);
const result = (id, g, s) => run(id, g, s).at(-1).result;
const random = (seed) => { const r = makeRandom(seed); return () => r.int(0, 999999) / 1000000; };

test('the graphs of the lessons give the traces of the lessons', () => {
  assert.equal(result('bfs', GRAPHS.search), '0 1 2 3 4 5');
  assert.equal(result('dfs', GRAPHS.search), '0 1 3 4 2 5');
  assert.equal(result('dijkstra', GRAPHS.paths), '0 3 1 4 7');
  assert.equal(result('prim', GRAPHS.tree), '15');
  assert.equal(result('kruskal', GRAPHS.tree), '15');
  assert.deepEqual(run('prim', GRAPHS.tree).at(-1).lists[1].items.map((x) => x.t), ['1–3 (1)', '3–6 (4)', '4–6 (2)', '2–3 (5)', '2–5 (3)']);
  const kruskal = run('kruskal', GRAPHS.tree).at(-1).lists[0].items;
  assert.deepEqual(kruskal.filter((x) => x.s === 'done').map((x) => x.t), ['1–3 (1)', '4–6 (2)', '2–5 (3)', '3–6 (4)', '2–3 (5)']);
  assert.deepEqual(kruskal.filter((x) => x.s === 'no').map((x) => x.t), ['1–4 (5)']);
});

test('random graphs are connected, and the results agree with another implementation', () => {
  for (let s = 0; s < 300; s += 1) {
    const g = randomGraph({weighted: true}, random(`g${s}`));
    const n = g.nodes.length; const edges = g.edges.map(([a, b, w]) => ({a, b, w}));
    const start = s % n;
    assert.equal(result('dijkstra', g, start), dijkstra(n, edges, start).d.join(' '));
    assert.equal(result('prim', g, start), String(kruskalCost(n, edges).cost ?? kruskalCost(n, edges)));
    assert.equal(result('kruskal', g), result('prim', g, start));
    for (const id of ['bfs', 'dfs']) assert.equal(new Set(result(id, g, start).split(' ')).size, n);
    const dag = randomGraph({directed: true}, random(`d${s}`));
    const order = result('topological', dag).split(' ').map((l) => 'ABCDEFGH'.indexOf(l));
    assert.equal(order.length, n);
    for (const [u, v] of dag.edges) assert.ok(order.indexOf(u) < order.indexOf(v));
    // BFS: the distance of each node is one more than that of its closest neighbor
    const d = run('bfs', g, start).at(-1).notes.map(Number); const adj = neighbors(g);
    d.forEach((x, v) => { if (v !== start) assert.equal(x, 1 + Math.min(...adj[v].map(([u]) => d[u]))); });
  }
});

test('the tables are those of the lessons, and the walk back gives a valid solution', () => {
  const last = (id, data) => TABLE_ALGORITHMS[id].run(data || TABLE_ALGORITHMS[id].data).at(-1);
  assert.deepEqual(last('knapsack').cells[3], [0, 0, 0, 0, 0, 5, 8, 8, 8, 8, 10]);
  assert.deepEqual(last('knapsack').solution, [2, 3]);
  assert.deepEqual(last('change').cells[3], [0, 1, 2, 3, 1, 1, 2, 3, 2, 2, 2, 3, 1, 2, 3, 3]);
  assert.deepEqual(last('change').solution, [5, 5, 5]);
  assert.equal(last('lcs').solution, 'ALRIM');
  assert.deepEqual(last('edit').cells[6], [6, 6, 5, 4, 3, 3, 2, 3]);
  assert.deepEqual(last('edit').solution, ['change K for S', 'change E for I', 'insert G']);
  const r = makeRandom('t');
  const word = () => Array.from({length: r.int(1, 7)}, () => r.pick([...'ABCD'])).join('');
  const sub = (w, x) => { let i = 0; for (const c of x) if (c === w[i]) i += 1; return i === w.length; };
  for (let k = 0; k < 200; k += 1) {
    const a = word(); const b = word();
    const l = last('lcs', {a, b}); assert.equal(l.result, lcsTable(a, b).at(-1).at(-1)); assert.ok(sub(l.solution, a) && sub(l.solution, b));
    const e = last('edit', {a, b}); assert.equal(e.result, editTable(a, b).at(-1).at(-1)); assert.equal(e.solution.length, e.result);
    const w = r.distinct(3, 1, 8); const v = [r.int(1, 9), r.int(1, 9), r.int(1, 9)]; const W = r.int(1, 15);
    const s = last('knapsack', {weights: w, values: v, capacity: W}); assert.equal(s.result, knapsackTable(w, v, W).at(-1).at(-1));
    assert.ok(s.solution.reduce((x, i) => x + w[i - 1], 0) <= W); assert.equal(s.solution.reduce((x, i) => x + v[i - 1], 0), s.result);
    const c = [1, ...r.distinct(2, 2, 9).sort((x, y) => x - y)]; const A = r.int(1, 15);
    const m = last('change', {coins: c, amount: A}); assert.equal(m.result, fewestCoins(A, c)[A]); assert.equal(m.solution.reduce((x, y) => x + y, 0), A); assert.equal(m.solution.length, m.result);
  }
});

test('n-queens gives the solutions and the nodes of the lesson', () => {
  const last = (n) => queens(n).at(-1);
  assert.deepEqual(last(4).result, [1, 3, 0, 2]);
  assert.equal(last(4).nodes, 9);
  assert.equal(last(3).result, null);
  assert.deepEqual(last(8).result, [0, 4, 7, 5, 2, 6, 1, 3]);
  for (const f of queens(6)) f.queens.forEach((r, c) => f.queens.slice(0, c).forEach((q, k) => assert.ok(q !== r && Math.abs(q - r) !== c - k)));
});

test('strongly connected components: the ones of the lesson, and as many as with another method', () => {
  assert.equal(result('scc', GRAPHS.oneWay), '0 1 2 | 3 4 5 | 6 | 7');
  for (let s = 0; s < 200; s += 1) {
    const g = randomGraph({directed: true, cycles: true}, random(`c${s}`));
    assert.equal(result('scc', g).split(' | ').length, strongComponents(g.nodes.length, g.edges));
  }
});

test('searching in text: both algorithms find the same, and KMP never compares more than twice per letter', () => {
  const last = (id, d) => TEXT_ALGORITHMS[id].run(d).at(-1);
  assert.deepEqual(last('kmp', TEXT_ALGORITHMS.kmp.data).found, [2]);
  const r = makeRandom('text');
  for (let k = 0; k < 400; k += 1) {
    const word = (n) => Array.from({length: n}, () => r.pick(['a', 'b'])).join('');
    const pattern = word(r.int(1, 5)); const text = word(r.int(5, 16));
    const all = [...text].map((_, i) => i).filter((i) => text.startsWith(pattern, i));
    const a = last('naive', {text, pattern}); const b = last('kmp', {text, pattern});
    assert.deepEqual(a.found, all); assert.deepEqual(b.found, all); assert.ok(b.comparisons <= 2 * text.length);
  }
  assert.deepEqual(readText(' ABab ', 'ab'), {text: 'abab', pattern: 'ab'});
  assert.equal(readText('ab', 'abc'), null); assert.equal(readText('a b', 'a'), null); assert.equal(readText('', 'a'), null);
});

test('the B-tree is always in order, with its leaves at the same depth and no node too full', () => {
  assert.deepEqual(bTree([10, 20, 30, 40, 50, 60, 70, 80]).at(-1).result, ['30 60', '10 20 | 40 50 | 70 80']);
  const r = makeRandom('btree');
  for (let k = 0; k < 200; k += 1) {
    const keys = Array.from({length: r.int(1, 24)}, () => r.int(0, 99));
    const {levels} = bTree(keys).at(-1);
    levels.forEach((l, d) => l.forEach((b) => {
      assert.ok(b.keys.length <= 4 && (d === 0 || b.keys.length >= 2));
      assert.equal(b.children.length, d === levels.length - 1 ? 0 : b.keys.length + 1);
    }));
    const inOrder = (b) => (b.children.length ? b.children.flatMap((c, i) => [...inOrder(c), ...(i < b.keys.length ? [b.keys[i]] : [])]) : b.keys);
    assert.deepEqual(inOrder(levels[0][0]), [...new Set(keys)].sort((x, y) => x - y));
  }
  assert.deepEqual(readKeys('4, 7 1'), [4, 7, 1]); assert.equal(readKeys('100'), null); assert.equal(readKeys(''), null);
});

test('what the reader types is checked', () => {
  assert.deepEqual(readWords(' heap', 'Help '), {a: 'HEAP', b: 'HELP'});
  assert.equal(readWords('', 'x'), null); assert.equal(readWords('two words', 'x'), null); assert.equal(readWords('ABCDEFGHIJ', 'x'), null);
  assert.deepEqual(readCoins('7, 3', '12'), {coins: [1, 3, 7], amount: 12});
  assert.equal(readCoins('0 5', '9'), null); assert.equal(readCoins('5', '16'), null); assert.equal(readCoins('a', '5'), null);
  assert.deepEqual(readKnapsack('3 4', '5 6', '7'), {weights: [3, 4], values: [5, 6], capacity: 7});
  assert.equal(readKnapsack('3 4', '5', '7'), null);
});

test('no frame has a broken text, and the lessons exist', () => {
  const all = [...Object.values(GRAPH_ALGORITHMS).flatMap((a) => a.run(GRAPHS[a.graph], 0)), ...Object.values(TABLE_ALGORITHMS).flatMap((a) => a.run(a.data)), ...queens(5), ...Object.values(TEXT_ALGORITHMS).flatMap((a) => a.run(a.data)), ...bTree(START_KEYS)];
  for (const f of all) assert.doesNotMatch(f.text, /undefined|NaN|Infinity|null/, f.text);
  for (const a of [...Object.values(GRAPH_ALGORITHMS), ...Object.values(TABLE_ALGORITHMS), ...Object.values(TEXT_ALGORITHMS)]) {
    const [, , chapter, page] = a.lesson.split('#')[0].split('/');
    const dir = fs.readdirSync('concepts').find((d) => d.replace(/^\d+-/, '') === chapter);
    assert.ok(fs.readdirSync(`concepts/${dir}`).some((x) => x.replace(/^\d+-/, '') === `${page}.mdx`), a.lesson);
  }
});
