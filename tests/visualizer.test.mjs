import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {GRAPHS, GRAPH_ALGORITHMS, neighbors, randomGraph} from '../src/visual/graphs.js';
import {TABLE_ALGORITHMS, readCoins, readKnapsack, readWords} from '../src/visual/tables.js';
import {queens} from '../src/visual/queens.js';
import {TEXT_ALGORITHMS, readText} from '../src/visual/text.js';
import {START_KEYS, bTree, readKeys} from '../src/visual/btree.js';
import {strongComponents} from '../src/practice/further.js';
import {ALGORITHMS as SORTING} from '../src/practice/sorting.js';
import {ARRAY_ALGORITHMS, COUNTING} from '../src/visual/arrays.js';
import {GEOMETRY, readPoints, somePoints} from '../src/visual/geometry.js';
import {BRACKETS, MEMORY} from '../src/visual/memory.js';
import {PREFIX, RANGE_TREES} from '../src/visual/ranges.js';
import {STRUCTURES, readPairs} from '../src/visual/structures.js';
import {RECURSION} from '../src/visual/recursion.js';
import {CHAIN, DECISIONS, GREEDY, readCosts, readFraction, readLeaves, readRequests, readSizes, readSubset, readSudoku, readWord} from '../src/visual/techniques.js';
import {place} from '../src/visual/layout.js';
import {EXAMPLES} from '../src/components/Pseudocode/examples.js';
import {check, namesOf, parts, tidy} from '../src/visual/pseudocode.js';
import {CODE, NO_LINE} from '../src/visual/code.js';
import {nextLabel, packGraph, unpackGraph} from '../src/visual/data.js';
import {askOf, identities, isRight} from '../src/visual/steps.js';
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

// -- Arrays, structures, recursion and techniques

const SIMPLE = {...ARRAY_ALGORITHMS, ...COUNTING, ...PREFIX, ...BRACKETS, ...STRUCTURES, ...RANGE_TREES, ...MEMORY, ...RECURSION, ...GREEDY, ...CHAIN, ...DECISIONS, ...GEOMETRY};
const end = (id, data) => SIMPLE[id].run(data || SIMPLE[id].data).at(-1);
const byValue = (a, b) => a - b;
/** Data of each algorithm, at random. */
const someData = (id, r) => {
  const list = (n, max = 99) => Array.from({length: r.int(1, n)}, () => r.int(0, max));
  const up = (l) => l.sort(byValue);
  const word = (n, letters) => Array.from({length: r.int(1, n)}, () => r.pick([...letters])).join('');
  const range = (n) => { const a = r.int(0, n - 1); return {from: a, to: r.int(a, n - 1)}; };
  const two = (l) => (l.length > 1 ? l : [...l, 50]);
  return {
    sequential: () => ({list: list(16, 20), value: r.int(0, 20)}), binary: () => ({list: up(list(16, 30)), value: r.int(0, 30)}), pairs: () => ({list: up(two(list(16, 20))), value: r.int(0, 40)}),
    window: () => { const l = list(16, 20); return {list: l, value: r.int(1, l.length)}; }, subarray: () => ({list: list(16, 20).map((x) => x - 12)}), counting: () => ({list: list(16, 11)}),
    hash: () => ({list: list(15, 40), value: r.int(0, 2) ? r.int(0, 40) : null}), bst: () => ({list: list(15, 40), value: r.int(0, 2) ? r.int(0, 40) : null}), avl: () => ({list: list(15, 40)}),
    sets: () => ({n: 10, pairs: Array.from({length: r.int(1, 14)}, () => { const a = r.int(0, 9); return [a, (a + r.int(1, 9)) % 10]; })}),
    calls: () => ({n: r.int(1, 7)}), memo: () => ({n: r.int(1, 7)}), hanoi: () => ({n: r.int(1, 5)}),
    activities: () => ({requests: Array.from({length: r.int(1, 10)}, () => { const a = r.int(0, 20); return [a, a + r.int(1, 4)]; })}), huffman: () => ({text: `AB${Array.from({length: r.int(1, 12)}, () => r.pick([...'ABCDEFGH'])).join('')}`}),
    subsets: () => ({list: r.distinct(r.int(1, 6), 1, 12), target: r.int(1, 25)}), alphabeta: () => ({leaves: Array.from({length: 9}, () => r.int(0, 12))}), assignment: () => ({cost: Array.from({length: 4}, () => Array.from({length: 4}, () => r.int(1, 40)))}),
    prefix: () => { const l = list(14); return {list: l, ...range(l.length)}; }, letters: () => ({text: word(16, 'abcdef')}), quickselect: () => ({list: list(16, 20)}), radix: () => ({list: list(12, r.pick([9, 99, 999]))}),
    brackets: () => ({text: word(10, '()[]{}')}), priority: () => ({list: list(14, 30), value: r.int(0, 30)}), trie: () => ({words: Array.from({length: r.int(1, 8)}, () => word(5, 'abc')), prefix: word(2, 'abc')}),
    fenwick: () => { const l = Array.from({length: r.int(2, 16)}, () => r.int(0, 20)); return {list: l, first: r.int(1, l.length), change: r.int(1, l.length)}; }, segment: () => ({list: Array.from({length: 8}, () => r.int(0, 30)), ...range(8)}),
    bloom: () => ({words: Array.from({length: r.int(1, 6)}, () => word(4, 'abcd')), questions: Array.from({length: r.int(1, 6)}, () => word(4, 'abcd'))}), lru: () => ({uses: Array.from({length: r.int(1, 16)}, () => r.pick([...'ABCDE'])), places: r.int(1, 5)}),
    fraction: () => { const n = r.int(1, 7); const some = () => Array.from({length: n}, () => r.int(1, 30)); return {weights: some(), values: some(), capacity: r.int(1, 120)}; }, chain: () => ({sizes: Array.from({length: r.int(3, 7)}, () => r.int(1, 60))}),
    permutations: () => ({n: r.int(2, 4)}), sudoku: () => ({given: Array.from({length: 16}, () => (r.int(0, 5) ? 0 : r.int(1, 4)))}), hull: () => ({points: somePoints(r.int(4, 14), () => r.int(0, 999999) / 1000000)}),
  }[id]();
};

test('the examples of the lessons give the results of the lessons', () => {
  assert.equal(end('binary').comparisons, 4); assert.equal(end('binary').result, 12);
  assert.deepEqual(end('pairs').result, [2, 3]); assert.equal(end('pairs').comparisons, 5);
  assert.equal(end('window').result, 14); assert.equal(end('subarray').result, 6); assert.deepEqual(end('counting').result, [0, 1, 1, 3, 3, 3]);
  assert.deepEqual(end('subarray').rows[1].cells.map((c) => c.t), ['3', '-2', '4', '3', '5', '6', '0', '3']);
  assert.deepEqual(end('hash').table.map((x) => x.items.map((y) => y.t)), [[], [15], [], [24, 10], [], [5, 40], [27]]);
  assert.equal(end('avl').result, 2); assert.equal(end('avl').rotations, 3); assert.equal(end('avl').tree[0].id, 40);
  assert.deepEqual([5, 6, 7].map((n) => end('calls', {n}).calls), [15, 25, 41]); assert.equal(end('calls').result, 8); assert.equal(end('memo').calls, 11);
  assert.equal(end('hanoi').moves, 7); assert.equal(end('activities').result, 5); assert.equal(end('huffman').result, 13);
  assert.deepEqual(end('huffman').lists[1].items.map((x) => x.t).sort(), ['A 10', 'C 110', 'E 111', 'R 0']);
  assert.equal(end('subsets').calls, 25); assert.equal(end('subsets').result.length, 3);
  assert.equal(end('alphabeta').result, 3); assert.equal(end('assignment').result, 61); assert.equal(end('assignment').expanded, 5);
  assert.equal(result('bellman', GRAPHS.negative), '0 2 5 4 5');
  assert.deepEqual(result('floyd', GRAPHS.pairs), ['0 3 2 5', '6 0 8 2', '7 1 0 3', '4 7 6 0']);
});

test('with random data, the results are those of another method', () => {
  const r = makeRandom('simple');
  for (let k = 0; k < 150; k += 1) {
    const d = (id) => someData(id, r); let x;
    x = d('sequential'); assert.equal(end('sequential', x).result, x.list.indexOf(x.value));
    x = d('binary'); { const at = end('binary', x).result; assert.equal(at === -1, !x.list.includes(x.value)); if (at !== -1) assert.equal(x.list[at], x.value); }
    x = d('pairs'); { const p = end('pairs', x).result; const there = x.list.some((a, i) => x.list.some((b, j) => i !== j && a + b === x.value)); assert.equal(p !== null, there); if (p) assert.equal(x.list[p[0]] + x.list[p[1]], x.value); }
    x = d('window'); assert.equal(end('window', x).result, Math.max(...x.list.slice(x.value - 1).map((_, i) => x.list.slice(i, i + x.value).reduce((a, b) => a + b, 0))));
    x = d('subarray'); assert.equal(end('subarray', x).result, Math.max(...x.list.flatMap((_, i) => x.list.slice(i).map((__, j) => x.list.slice(i, i + j + 1).reduce((a, b) => a + b, 0)))));
    x = d('counting'); assert.deepEqual(end('counting', x).result, [...x.list].sort(byValue));
    x = d('hash'); assert.deepEqual(end('hash', x).table.flatMap((l) => l.items.map((y) => y.t)).sort(byValue), [...new Set(x.list)].sort(byValue));
    for (const id of ['bst', 'avl']) {
      x = d(id); const {tree} = end(id, x);
      const {at} = place(tree, true); assert.deepEqual([...tree].sort((a, b) => at.get(a.id)[0] - at.get(b.id)[0]).map((n) => n.id), [...new Set(x.list)].sort(byValue));
      if (id === 'avl') for (const n of tree) { const h = (side) => Number(tree.find((y) => y.parent === n.id && y.side === side)?.sub.slice(2) ?? -1); assert.ok(Math.abs(h(0) - h(1)) <= 1); }
    }
    x = d('sets'); { const g = Array.from({length: x.n}, (_, i) => i); x.pairs.forEach(([a, b]) => { const o = g[b]; g.forEach((v, i) => { if (v === o) g[i] = g[a]; }); }); assert.equal(end('sets', x).result, new Set(g).size); }
    x = d('activities'); { const best = (free, l) => l.reduce((m, a, i) => (a[0] >= free ? Math.max(m, 1 + best(a[1], l.filter((_, j) => j !== i))) : m), 0); if (x.requests.length < 7) assert.equal(end('activities', x).result, best(-1, x.requests)); }
    x = d('huffman'); { const f = Object.values([...x.text].reduce((o, c) => ({...o, [c]: (o[c] || 0) + 1}), {})); let bits = 0; while (f.length > 1) { f.sort(byValue); const s = f.shift() + f.shift(); bits += s; f.push(s); } assert.equal(end('huffman', x).result, bits); }
    x = d('subsets'); { let n = 0; for (let m = 1; m < 2 ** x.list.length; m += 1) if (x.list.filter((_, i) => m & (1 << i)).reduce((a, b) => a + b, 0) === x.target) n += 1; assert.equal(end('subsets', x).result.length, n); }
    x = d('alphabeta'); assert.equal(end('alphabeta', x).result, Math.max(...[0, 3, 6].map((i) => Math.min(...x.leaves.slice(i, i + 3)))));
    x = d('assignment'); { let best = Infinity; const go = (i, used, c) => { if (i === 4) { best = Math.min(best, c); return; } for (let t2 = 0; t2 < 4; t2 += 1) if (!used.includes(t2)) go(i + 1, [...used, t2], c + x.cost[i][t2]); }; go(0, [], 0); assert.equal(end('assignment', x).result, best); }
    const g = randomGraph(GRAPH_ALGORITHMS.bellman, random(`b${k}`)); const all = result('floyd', g); assert.equal(result('bellman', g, k % 8), all[k % 8]);
  }
  for (const n of [1, 2, 3, 4, 5]) for (const f of RECURSION.hanoi.run({n})) for (const rod of f.rods) rod.discs.forEach((x, i) => assert.ok(i === 0 || rod.discs[i - 1] > x));
  const cycle = {directed: true, nodes: ['A', 'B', 'C'].map((label) => ({label, x: 0, y: 0})), edges: [[0, 1, 1], [1, 2, -5], [2, 0, 2]]};
  assert.match(run('bellman', cycle).at(-1).text, /negative cycle/);
});

test('the second group of algorithms: the lessons, and another method with random data', () => {
  const ends = {prefix: 11, letters: 5, quickselect: 4, brackets: true, segment: 1, fraction: 164, chain: 11000, permutations: 6};
  for (const [id, x] of Object.entries(ends)) assert.equal(end(id).result, x, id);
  assert.deepEqual(result('coloring', GRAPHS.ring), [0, 1, 0, 1, 2]); assert.equal(result('flow', GRAPHS.pipes), 18);
  assert.deepEqual(end('priority').result, [2, 5, 3, 9, 6, 8]); assert.deepEqual(end('trie').result, ['car', 'card', 'care']);
  assert.deepEqual([end('lru').hits, end('lru').misses], [2, 5]); assert.deepEqual([2, 3, 4].map((n) => end('permutations', {n}).result), [2, 6, 24]);
  const r = makeRandom('second'); const sum = (l) => l.reduce((a, b) => a + b, 0);
  for (let k = 0; k < 150; k += 1) {
    const d = (id) => someData(id, r); let x;
    x = d('prefix'); assert.equal(end('prefix', x).result, sum(x.list.slice(x.from, x.to + 1)));
    x = d('letters'); { let best = 0; for (let i = 0; i < x.text.length; i += 1) for (let j = i + 1; j <= x.text.length; j += 1) if (new Set(x.text.slice(i, j)).size === j - i) best = Math.max(best, j - i); assert.equal(end('letters', x).result, best); }
    x = d('quickselect'); assert.equal(end('quickselect', x).result, [...x.list].sort(byValue)[Math.floor(x.list.length / 2)]);
    x = d('radix'); assert.deepEqual(end('radix', x).result, [...x.list].sort(byValue));
    x = d('brackets'); { let t = x.text; for (let i = 0; i < 20; i += 1) t = t.replace(/\(\)|\[\]|\{\}/, ''); assert.equal(end('brackets', x).result, t === ''); }
    x = d('priority'); { const h = end('priority', x).result; assert.deepEqual([...h].sort(byValue), [...x.list, x.value].sort(byValue).slice(1)); h.forEach((v, i) => assert.ok(!i || h[(i - 1) >> 1] <= v)); }
    x = d('trie'); assert.deepEqual(end('trie', x).result, [...new Set(x.words)].filter((w) => w.startsWith(x.prefix)).sort());
    x = d('fenwick'); { const f = RANGE_TREES.fenwick.run(x); const total = f.find((y) => y.line === 'total'); assert.ok(total.text.includes(` ${sum(x.list.slice(0, x.first))}`), total.text); }
    x = d('segment'); assert.equal(end('segment', x).result, Math.min(...x.list.slice(x.from, x.to + 1)));
    x = d('bloom'); end('bloom', x).result.forEach((yes, i) => { if (x.words.includes(x.questions[i])) assert.ok(yes); });
    x = d('lru'); { let c = []; let hits = 0; for (const u of x.uses) { if (c.includes(u)) hits += 1; c = [...c.filter((y) => y !== u), u].slice(-x.places); } assert.equal(end('lru', x).hits, hits); }
    x = d('fraction'); { let left = x.capacity; const best = sum(x.weights.map((w, i) => [x.values[i] / w, w]).sort((a, b) => b[0] - a[0]).map(([v, w]) => { const t = Math.min(w, left); left -= t; return t * v; })); assert.ok(Math.abs(end('fraction', x).result - best) < 1e-5); }
    x = d('chain'); { const s = x.sizes; const go = (i, j) => (i === j ? 0 : Math.min(...Array.from({length: j - i}, (_, a) => go(i, i + a) + go(i + a + 1, j) + s[i] * s[i + a + 1] * s[j + 1]))); assert.equal(end('chain', x).result, go(0, s.length - 2)); }
    x = d('sudoku'); { const s = end('sudoku', x).result; if (s) for (let i = 0; i < 4; i += 1) { const rows = [[0, 1, 2, 3].map((c) => s[4 * i + c]), [0, 1, 2, 3].map((c) => s[4 * c + i]), [0, 1, 4, 5].map((c) => s[8 * (i >> 1) + 2 * (i % 2) + c])]; rows.forEach((l) => assert.equal(new Set(l).size, 4)); x.given.forEach((v, j) => assert.ok(!v || s[j] === v)); } }
    x = d('hull'); { const h = end('hull', x).result; const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); h.forEach((a, i) => { const b = h[(i + 1) % h.length]; assert.ok(turn(a, b, h[(i + 2) % h.length]) > 0); x.points.forEach((p) => assert.ok(turn(a, b, p) >= 0)); }); }
    const g = randomGraph(GRAPH_ALGORITHMS.flow, random(`f${k}`)); const f = run('flow', g).at(-1); assert.equal(f.result, f.cut);
    const c = randomGraph(GRAPH_ALGORITHMS.coloring, random(`k${k}`)); const colors = result('coloring', c); const m = 3 ** c.nodes.length;
    if (colors) c.edges.forEach(([u, v]) => assert.notEqual(colors[u], colors[v])); else for (let i = 0; i < m; i += 1) assert.ok(c.edges.some(([u, v]) => Math.floor(i / 3 ** u) % 3 === Math.floor(i / 3 ** v) % 3));
  }
  assert.equal(end('sudoku', {given: [1, 1, ...Array(14).fill(0)]}).result, null); assert.equal(end('sudoku', {given: [...'1203000400000000'].map(Number)}).result, null);
  assert.deepEqual(readFraction('1 2', '3 4', '5'), {weights: [1, 2], values: [3, 4], capacity: 5}); assert.equal(readFraction('1 2', '3', '5'), null);
  assert.equal(readSizes('1 2'), null); assert.equal(readSudoku('123'), null); assert.equal(readPoints('1,1 2,2 3,3'), null); assert.equal(ARRAY_ALGORITHMS.letters.read('a b'), null); assert.equal(COUNTING.radix.read('1000'), null);
});

test('in every tree, the parents exist, and no two nodes are in the same place', () => {
  const r = makeRandom('trees');
  for (const id of ['bst', 'avl', 'priority', 'trie', 'segment', 'permutations', 'sets', 'calls', 'memo', 'huffman', 'subsets', 'alphabeta', 'assignment']) for (let k = 0; k < 12; k += 1) {
    const frames = SIMPLE[id].run(someData(id, r)); const last = frames.at(-1).tree;
    for (const f of frames) {
      const ids = f.tree.map((n) => n.id); assert.equal(new Set(ids).size, ids.length);
      f.tree.forEach((n, i) => assert.ok(n.parent === null || (id === 'sets' ? ids.includes(n.parent) : ids.indexOf(n.parent) < i)));
      const {at} = place(f.tree, ['bst', 'avl', 'priority', 'segment'].includes(id)); assert.equal(new Set([...at.values()].map(String)).size, ids.length);
      // the trees that only grow are placed as in the last frame
      if (['calls', 'memo', 'subsets', 'assignment', 'trie', 'permutations', 'segment'].includes(id)) assert.ok(ids.every((x) => last.some((n) => n.id === x)), id);
    }
  }
});

test('the boxes of the new algorithms accept what they say, and nothing else', () => {
  assert.deepEqual(ARRAY_ALGORITHMS.binary.read('9 3, 5', '3'), {list: [3, 5, 9], value: 3}); assert.equal(ARRAY_ALGORITHMS.binary.read('1 2 x', '3'), null); assert.equal(ARRAY_ALGORITHMS.window.read('1 2', '3'), null);
  assert.deepEqual(ARRAY_ALGORITHMS.subarray.read('-3 4'), {list: [-3, 4]}); assert.equal(COUNTING.counting.read('12'), null);
  assert.deepEqual(STRUCTURES.hash.read('7 14', ''), {list: [7, 14], value: null}); assert.equal(STRUCTURES.hash.read('7 14', 'x'), null);
  assert.deepEqual(readPairs('0-1 4-2'), {n: 5, pairs: [[0, 1], [4, 2]]}); assert.equal(readPairs('1-1'), null);
  assert.deepEqual(readRequests('8-11, 9-10'), {requests: [[8, 11], [9, 10]]}); assert.equal(readRequests('9-8'), null);
  assert.deepEqual(readWord('carrera'), {text: 'CARRERA'}); assert.equal(readWord('AAAA'), null);
  assert.equal(readSubset('1 1', '3'), null); assert.equal(readLeaves('1 2 3'), null); assert.equal(readCosts('1 2'), null);
  assert.deepEqual(RECURSION.hanoi.read('4'), {n: 4}); assert.equal(RECURSION.hanoi.read('6'), null);
});

test('the pseudocode follows its own notation, in the visualizer and in its page', () => {
  for (const [id, {code}] of Object.entries(CODE)) assert.deepEqual(check(code.map((l) => l.text).join('\n')), [], id);
  const blocks = Object.values(EXAMPLES);
  for (const b of blocks) assert.deepEqual(check(b), [], b);
  const wrong = ['x := 3', 'x <- 3', 'if a <= b\n  stop', 'if a == b\n  stop', 'if p && q\n  stop', 'IF a\n  stop', 'if a then\n  stop', 'if a\nstop', 'if a', 'if a:\n  stop', ' x ← 3', 'i++', 'x ← 3;', 'x ← 3;  y ← 4', 'if a: stop', 'f(x): return x', 'repeat each v of u\n  visit v', 'x = 3', 'end if',
    'x ← 3\n  y ← 4', 'for i ← 0 to 3\n  x ← i', 'while x < 3\n  x ← 3', 'repeat for each x in a\n  show x', 'repeat with i from 0 to 3\n  show i', 'until x = 3', 'else\n  stop', 'break', 'print x', 'repeat i from 3 down to 0\n  show i', 'swap a and b', 'x ← 7 mod 2', 'x ← 7 % 2', 'x ← 7 div 2', 'x ← ⌊7 / 2⌋', 'x <-> y', '\tx ← 3'];
  for (const t of wrong) assert.ok(check(t).length, t);
  for (const t of ['x := 3', 'IF x == 3 THEN\n  y = y + 1\nENDIF', 'while !done && i <= n do\n  i++', 'total += a[i];', 'for each x in a\n  if x == 0\n    continue\n  else\n    break', 'swap(a[i], a[j])', 'for (int i = 0; i < n; i++) {\n  total += a[i];\n}', 'for (let i = n - 1; i >= 0; i--) {\n  i--;\n}', 'for i in range(1, n):\n  total += i', 'k ← ⌊(a + b) / 2⌋', 'k ← n DIV 2', 'k ← n MOD 3', 'if (a == b) { return a; }', 'else: x = 1; y = 2', 'for x in a: total += x  // all of them', 'def f(x):\n  print(x)', 'for i ← n − 1 down to 0 do\n  x ← i']) assert.deepEqual(check(tidy(t)), [], tidy(t));
  assert.equal(tidy('x = 7 mod 2 // x = 1:'), 'x ← remainder of 7 / 2 // x = 1:'); assert.equal(tidy('def half(x):\n  return x div 2'), 'half(x)\n  return x / 2');
  assert.deepEqual(parts('repeat i from 1 to n // go to it'), [['repeat', 'control'], [' i '], ['from', 'control'], [' 1 '], ['to', 'control'], [' n '], ['// go to it', 'comment']]);
  const only = (l, role) => parts(l).filter(([, r]) => r === role).map(([w]) => w); const control = (l) => only(l, 'control'); const words = (l) => only(l, 'words');
  // the small words: of the notation when they join names or conditions, and not in a sentence
  const joined = {'repeat each x in a': ['repeat', 'each', 'in'], 'repeat each v in the neighbors of u, backwards': ['repeat', 'each', 'in', 'backwards'], 'repeat 3 times': ['repeat', 'times'], 'repeat i from 0 to n − 1, backwards': ['repeat', 'from', 'to', 'backwards'], 'if v is not marked': ['if', 'is', 'not'], 'repeat while the queue is not empty': ['repeat', 'while', 'is', 'not', 'empty'], 'if x is in list[i] and not done': ['if', 'is', 'in', 'and', 'not'], 'if i < j and not done': ['if', 'and', 'not'],
    'if there are 2 or more trees': ['if'], 'take the first one of the line': [], 'put x in the box': [], 'if its row, column or box has v': ['if'], 'return x or y': ['return', 'or'], 'add e, and its new node': [], 'the last to stop': [], 'show x': ['show'], 'x ← remainder of a / b': ['remainder', 'of']};
  for (const [l, expected] of Object.entries(joined)) assert.deepEqual(control(l), expected, l);
  assert.deepEqual(words('u ← first one of the line'), ['first one of the line']); assert.deepEqual(words('total ← total + a[i]'), []); assert.deepEqual(words('if left < right'), []); assert.deepEqual(words('join them in a new tree, with x in it'), ['join them in a new tree, with', 'in it']);
  assert.deepEqual([...namesOf('f(low, high)\n  k ← low\n  repeat i from 0 to n\n    put i in the box')], ['low', 'high', 'k', 'i']);
  assert.deepEqual(only('x ← max(a, add(b))', 'call'), ['max', 'add']);
  // every word of the list of the page has its color
  const list = fs.readFileSync('src/pages/pseudocode.mdx', 'utf8').split('### All the words')[1].split('## Check yours')[0];
  const reserved = new Set([...list.matchAll(/`([^`]+)`/g)].flatMap((m) => m[1].split(' '))); assert.ok(list.includes(`There are ${reserved.size},`));
  const used = new Set([...Object.values(CODE).flatMap(({code}) => { const names = namesOf(code.map((l) => l.text).join('\n')); return code.flatMap((l) => parts(l.text, names)); }), ...blocks.flatMap((b) => b.split('\n')).flatMap((l) => parts(l))].filter(([, r]) => r === 'control').map(([w]) => w));
  assert.deepEqual([...used].sort(), [...reserved].sort());
  for (const {code} of Object.values(CODE)) for (const l of code) assert.equal(parts(l.text).map(([x]) => x).join(''), l.text);
});

// -- What the page adds to the frames: the line of the pseudocode, the questions and the movement

const everyRun = () => {
  const r = makeRandom('all'); const out = [];
  const add = (id, frames) => out.push([id, frames]);
  for (let k = 0; k < 25; k += 1) {
    const list = Array.from({length: r.int(2, 20)}, () => r.int(1, k % 2 ? 20 : 5));
    for (const [id, a] of Object.entries(SORTING)) add(id, a.run(list));
    for (const [id, a] of Object.entries(GRAPH_ALGORITHMS)) add(id, a.run(k ? randomGraph(a, random(`q${k}`)) : GRAPHS[a.graph], 0));
    const word = (n) => Array.from({length: n}, () => r.pick(['a', 'b'])).join('');
    for (const [id, a] of Object.entries(TEXT_ALGORITHMS)) add(id, a.run({text: word(r.int(6, 16)), pattern: word(r.int(1, 5))}));
    for (const [id, a] of Object.entries(SIMPLE)) add(id, a.run(k ? someData(id, r) : a.data));
    add('btree', bTree(Array.from({length: r.int(1, 24)}, () => r.int(0, 60))));
  }
  for (const [id, a] of Object.entries(TABLE_ALGORITHMS)) add(id, a.run(a.data));
  add('bellman', GRAPH_ALGORITHMS.bellman.run({directed: true, nodes: ['A', 'B'].map((label) => ({label, x: 0, y: 0})), edges: [[0, 1, -2], [1, 0, 1]]}, 0)); // a negative cycle
  add('coloring', GRAPH_ALGORITHMS.coloring.run({directed: false, nodes: ['A', 'B', 'C', 'D'].map((label) => ({label, x: 0, y: 0})), edges: [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]})); // four nodes that need four colors
  for (const n of [3, 4, 5, 6]) add('queens', queens(n));
  return out;
};

test('every frame has its line of the pseudocode, and every line is used', () => {
  const used = {};
  for (const [id, frames] of everyRun()) {
    const tags = new Set(CODE[id].code.map((l) => l.tag).filter(Boolean));
    used[id] ??= new Set();
    frames.forEach((f, i) => {
      used[id].add(f.line);
      if (!NO_LINE.has(f.line)) assert.ok(tags.has(f.line), `${id}: ${f.line}`);
      else if (f.line === undefined) assert.ok(i === 0 || i === frames.length - 1, `${id}, frame ${i}: no line`);
    });
  }
  for (const [id, info] of Object.entries(CODE)) {
    assert.ok(used[id], id);
    for (const l of info.code) { assert.ok(l.text.length <= 40, l.text); if (l.tag) assert.ok(used[id].has(l.tag), `${id}: the line ${l.tag} is never used`); }
  }
});

test('the questions have one right answer, and it is among the options', () => {
  let asked = 0;
  for (const [id, frames] of everyRun()) for (const f of frames) {
    const ask = askOf(f);
    if (!ask) continue;
    asked += 1;
    assert.doesNotMatch(ask.q, /undefined|NaN|null/);
    assert.equal([ask.node, ask.number, ask.answer].filter((x) => x !== undefined).length, 1, id);
    if (ask.options) assert.equal(ask.options.filter((o) => o === ask.answer).length, 1, `${id}: ${ask.q}`);
    if (ask.options) assert.ok(new Set(ask.options).size === ask.options.length, ask.q);
    if (ask.node !== undefined) assert.ok(f.nodes[ask.node] !== undefined);
    assert.ok(isRight(ask, ask.node ?? ask.number ?? ask.answer));
  }
  assert.ok(asked > 1000);
});

test('each bar keeps its element while it moves', () => {
  const r = makeRandom('ids');
  for (let k = 0; k < 100; k += 1) {
    const list = Array.from({length: r.int(1, 20)}, () => r.int(1, k % 2 ? 40 : 6));
    for (const a of Object.values(SORTING)) {
      const frames = a.run(list); const ids = identities(frames);
      frames.forEach((f, i) => {
        assert.equal(new Set(ids[i]).size, list.length);
        assert.deepEqual(ids[i].map((id) => list[id]), f.a);
      });
    }
  }
});

test('a graph goes to the address and comes back, and a wrong one is not accepted', () => {
  for (const a of Object.values(GRAPH_ALGORITHMS)) {
    const g = randomGraph(a, random('pack')); assert.deepEqual(unpackGraph(packGraph(g), a), {directed: Boolean(a.directed), nodes: g.nodes, edges: g.edges});
    assert.deepEqual(unpackGraph(packGraph(GRAPHS[a.graph]), a).nodes, GRAPHS[a.graph].nodes);
  }
  const bad = ['', 'A,1,1', 'A,1,1;B,2,2|0,2', 'A,1,1;B,2,2|0,0', 'A,1,1;B,2,2|0,1;1,0', 'A,1,999;B,2,2|', '<b>,1,1|', 'A,1,1;B,2,2|0,1,5'];
  for (const t of bad) assert.equal(unpackGraph(t, {}), null, t);
  assert.equal(nextLabel(GRAPHS.search.nodes), '6'); assert.equal(nextLabel(GRAPHS.tree.nodes), '7'); assert.equal(nextLabel(GRAPHS.paths.nodes), 'F');
});

test('graphs that the reader draws: a cycle, and parts that are not joined', () => {
  const n = (label) => ({label, x: 0, y: 0});
  const cycle = {directed: true, nodes: ['A', 'B', 'C'].map(n), edges: [[0, 1], [1, 2], [2, 1]]};
  assert.match(run('topological', cycle).at(-1).text, /cycle/);
  const apart = {directed: false, nodes: ['A', 'B', 'C', 'D'].map(n), edges: [[0, 1, 2], [2, 3, 1]]};
  assert.match(run('prim', apart).at(-1).text, /cannot be reached/);
  assert.match(run('kruskal', apart).at(-1).text, /not connected/);
  assert.match(run('dijkstra', {...apart, directed: true}).at(-1).text, /no path to C, D/);
  for (const id of ['bfs', 'dfs']) assert.equal(result(id, apart), 'A B');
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
  const all = [...Object.values(GRAPH_ALGORITHMS).flatMap((a) => a.run(GRAPHS[a.graph], 0)), ...Object.values(TABLE_ALGORITHMS).flatMap((a) => a.run(a.data)), ...queens(5), ...Object.values(TEXT_ALGORITHMS).flatMap((a) => a.run(a.data)), ...bTree(START_KEYS), ...Object.values(SIMPLE).flatMap((a) => a.run(a.data))];
  for (const f of all) assert.doesNotMatch(f.text, /undefined|NaN|Infinity|null/, f.text);
  for (const a of [...Object.values(GRAPH_ALGORITHMS), ...Object.values(TABLE_ALGORITHMS), ...Object.values(TEXT_ALGORITHMS), ...Object.values(SIMPLE)]) {
    const [, , chapter, page] = a.lesson.split('#')[0].split('/');
    const dir = fs.readdirSync('concepts').find((d) => d.replace(/^\d+-/, '') === chapter);
    assert.ok(fs.readdirSync(`concepts/${dir}`).some((x) => x.replace(/^\d+-/, '') === `${page}.mdx`), a.lesson);
  }
});
