import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {
  GENERATORS, TOPICS, addResult, answerText, byTopic, isRight, makeExam, makeQuestion, newExamCode, nextType, readExamCode, readNumber, sanitizeStats,
} from '../src/practice/engine.js';
import {countOperations, solveDivision, solveSubtraction} from '../src/practice/analysis.js';
import {ALGORITHMS} from '../src/practice/sorting.js';
import {makeRandom} from '../src/practice/random.js';
import {LESSON_PRACTICE} from '../src/data/lessonPractice.js';
import {alphaBetaLeaves, borders, fenwickPath, maxFlow, share, strongComponents} from '../src/practice/further.js';
import {dijkstra, fewestCoins, kruskalCost, selectActivities} from '../src/practice/techniques.js';

const SEEDS = 400;
const each = (id, f, n = SEEDS) => { for (let s = 0; s < n; s += 1) f(makeQuestion(id, s), s); };

test('every type gives well-formed questions, with one right answer', () => {
  const topics = new Set(TOPICS.map((t) => t.id));
  assert.equal(new Set(GENERATORS.map((g) => g.id)).size, GENERATORS.length);
  for (const g of GENERATORS) {
    assert.ok(topics.has(g.topic), g.id);
    each(g.id, (q, s) => {
      const where = `${g.id} #${s}`;
      const all = JSON.stringify(q);
      assert.ok(q.text && q.explanation && q.lesson, where);
      assert.doesNotMatch(all, /undefined|NaN|Infinity|\[object/, where);
      if (q.kind === 'number') assert.ok(Number.isInteger(q.correct), where);
      else {
        assert.ok(q.options.length === 4 || (q.options.length === 2 && /^True or false/.test(q.text)), `${where}: ${q.options.length} options`);
        assert.equal(new Set(q.options.map((o) => o.text)).size, q.options.length, where);
        assert.equal(q.options[q.correct].why, '', where);
      }
      if (q.table) for (const r of q.table.rows) assert.equal(r.length, q.table.head.length, where);
      assert.equal(isRight(q, q.kind === 'number' ? String(q.correct) : q.correct), true, where);
      assert.ok(answerText(q));
    });
    assert.deepEqual(makeQuestion(g.id, 'x'), makeQuestion(g.id, 'x'), `${g.id}: the same seed, the same question`);
    if (!g.bankSize) {
      const seen = new Set(); each(g.id, (q) => seen.add(JSON.stringify([q.text, q.code, q.table])), 60);
      assert.ok(seen.size >= 15, `${g.id}: only ${seen.size} different questions in 60`);
    }
  }
});

test('every topic has questions, and every lesson linked exists', () => {
  for (const t of TOPICS) assert.ok(GENERATORS.some((g) => g.topic === t.id), t.id);
  const pages = new Map();
  for (const dir of fs.readdirSync('concepts', {withFileTypes: true})) {
    if (!dir.isDirectory()) continue;
    for (const f of fs.readdirSync(`concepts/${dir.name}`)) {
      if (!f.endsWith('.mdx')) continue;
      const chapter = dir.name.replace(/^\d+-/, '');
      pages.set(`/concepts/${chapter}/${f.replace(/^\d+-/, '').replace('.mdx', '')}`, fs.readFileSync(`concepts/${dir.name}/${f}`, 'utf8'));
    }
  }
  const slug = (h) => h.toLowerCase().replace(/[`*$]/g, '').replace(/[^a-z0-9 -]/g, '').trim().replace(/ /g, '-');
  const links = new Set();
  for (const g of GENERATORS) { links.add(g.lesson); each(g.id, (q) => links.add(q.lesson), 100); }
  for (const link of links) {
    const [page, anchor] = link.split('#');
    assert.ok(pages.has(page), link);
    if (anchor) assert.ok([...pages.get(page).matchAll(/^#+ (.+)$/gm)].some((m) => slug(m[1]) === anchor), link);
  }
});

test('loops: the class of the answer is how the count really grows', () => {
  each('loops', (q, s) => {
    const {blocks, cost} = q.meta;
    const f = (n) => n ** cost.p * Math.log2(n) ** (cost.q || 0);
    // the ratio count / f(n) must stay between constants when n grows
    const deep = blocks.some((b) => b.length === 3);
    const wide = blocks.some((b) => b.includes('square'));
    const [n1, n2] = deep ? [64, 256] : wide ? [128, 512] : [256, 1024];
    const r = (countOperations(blocks, n2) / f(n2)) / (countOperations(blocks, n1) / f(n1));
    assert.ok(r > 0.6 && r < 1.5, `#${s} ${JSON.stringify(blocks)} ${JSON.stringify(cost)}: ${r}`);
  }, 250);
});

test('recurrences: the formulas agree with the values of the recurrence', () => {
  const parse = (text) => { // the few shapes that the formulas give
    let m;
    if (text === 'O(1)') return () => 1;
    if (text === 'O(log n)') return (n) => Math.log2(n);
    if ((m = /^O\((\d+)\^\(n(?:\/(\d+))?\)\)$/.exec(text))) return (n) => Number(m[1]) ** (n / Number(m[2] || 1));
    if ((m = /^O\(n\^\(log_\((\d+)\) (\d+)\)\)$/.exec(text))) return (n) => n ** (Math.log(Number(m[2])) / Math.log(Number(m[1])));
    m = /^O\((n[²³⁴]?)( log n)?\)$/.exec(text);
    const p = {n: 1, 'n²': 2, 'n³': 3, 'n⁴': 4}[m[1]];
    return (n) => n ** p * (m[2] ? Math.log2(n) : 1);
  };
  each('recurrences', (q, s) => {
    const {division, a, b, k} = q.meta;
    const memo = new Map();
    const T = (n) => { if (n <= 1) return 1; if (!memo.has(n)) memo.set(n, a * T(division ? n / b : n - b) + n ** k); return memo.get(n); };
    const f = parse(division ? solveDivision(a, b, k) : solveSubtraction(a, b, k));
    const [n1, n2] = division ? [b ** 9, b ** 12] : [240, 300];
    const r = (T(n2) / f(n2)) / (T(n1) / f(n1));
    assert.ok(r > 0.7 && r < 1.45, `#${s} ${JSON.stringify(q.meta)} ${r}`);
  }, 120);
});

test('the traces of the sorting algorithms sort, and count what they do', () => {
  const rng = makeRandom('sorting');
  for (const [name, {run}] of Object.entries(ALGORITHMS)) {
    for (let k = 0; k < 300; k += 1) {
      const list = Array.from({length: rng.int(1, 14)}, () => rng.int(0, 20)); // with repeated values
      const frames = run(list);
      const last = frames.at(-1);
      const sorted = [...list].sort((a, b) => a - b);
      assert.deepEqual(last.a, sorted, `${name} ${list}`);
      assert.equal(last.sorted.length, list.length);
      for (const f of frames) {
        assert.deepEqual([...f.a].sort((a, b) => a - b), sorted, `${name}: an element is lost in "${f.text}"`);
        for (const i of f.sorted) assert.equal(f.a[i], sorted[i], `${name}: ${f.a[i]} is not in its final place`);
        assert.doesNotMatch(f.text, /undefined|NaN/);
      }
    }
  }
  const n = 10; const up = Array.from({length: n}, (_, i) => i);
  const count = (name, l) => ALGORITHMS[name].run(l).at(-1).comparisons;
  assert.equal(count('selection', up), (n * (n - 1)) / 2);
  assert.equal(count('insertion', up), n - 1);
  assert.equal(count('bubble', up), n - 1);
  assert.equal(count('insertion', [...up].reverse()), (n * (n - 1)) / 2);
});

test('the answers of the techniques agree with exhaustive search', () => {
  const rng = makeRandom('techniques');
  for (let k = 0; k < 200; k += 1) {
    const acts = Array.from({length: 7}, () => { const s = rng.int(0, 9); return [s, s + rng.int(1, 4)]; });
    let best = 0;
    for (let m = 0; m < 128; m += 1) { const l = acts.filter((_, i) => (m >> i) & 1).sort((a, b) => a[0] - b[0]); if (l.every((x, i) => i === 0 || x[0] >= l[i - 1][1])) best = Math.max(best, l.length); }
    assert.equal(selectActivities(acts).length, best);
  }
  each('huffman', (q) => { // the best of all the prefix codes: lengths with Kraft's inequality
    const f = [...q.meta.f].sort((a, b) => b - a); let best = Infinity;
    const go = (i, min, room, cost) => {
      if (i === f.length) { best = Math.min(best, cost); return; }
      for (let l = min; l <= 4; l += 1) if (room - 2 ** -l >= 0) go(i + 1, l, room - 2 ** -l, cost + l * f[i]);
    };
    go(0, 1, 1, 0);
    assert.equal(q.correct, best);
  });
  each('spanning-tree', (q) => {
    const {edges} = q.meta; let best = Infinity;
    for (let m = 0; m < 1 << edges.length; m += 1) {
      const l = edges.filter((_, i) => (m >> i) & 1); if (l.length !== 4) continue;
      if (kruskalCost(5, l).used.length === 4) best = Math.min(best, l.reduce((s, e) => s + e.w, 0));
    }
    assert.equal(q.correct, best);
  }, 80);
  each('shortest-path', (q) => {
    const {edges, goal} = q.meta; const d = Array(6).fill(Infinity); d[0] = 0;
    for (let i = 0; i < 6; i += 1) for (const e of edges) { d[e.b] = Math.min(d[e.b], d[e.a] + e.w); d[e.a] = Math.min(d[e.a], d[e.b] + e.w); }
    assert.equal(q.correct, d[goal]); assert.deepEqual(dijkstra(6, edges, 0).d, d);
  }, 80);
  each('greedy-change', (q) => { assert.equal(fewestCoins(q.meta.amount, q.meta.coins)[q.meta.amount], q.meta.best); });
  each('topological', (q) => {
    const ok = (o) => q.meta.edges.every(([a, b]) => o.indexOf(a) < o.indexOf(b));
    q.options.forEach((o, i) => assert.equal(ok(o.text), i === q.correct));
  });
});

test('chapters 14 to 17: the answers agree with another way of calculating them', () => {
  const rng = makeRandom('further');
  each('max-flow', (q) => assert.equal(q.correct, Math.min(...q.meta.cuts))); // max-flow min-cut
  assert.equal(maxFlow(6, [[0, 1, 10], [0, 2, 9], [1, 3, 6], [1, 4, 4], [2, 4, 9], [4, 3, 5], [3, 5, 8], [4, 5, 10]], 0, 5), 18);
  assert.equal(strongComponents(8, [[0, 1], [1, 2], [2, 0], [1, 3], [3, 4], [4, 5], [5, 3], [2, 6], [5, 7], [6, 7]]), 4);
  assert.equal(share([2, 3, 4, 6, 2, 2], 3), 8);
  for (let s = 0; s < 300; s += 1) {
    const groups = Array.from({length: 3}, () => rng.distinct(3, 1, 20));
    const {value, seen} = alphaBetaLeaves(groups);
    assert.equal(value, Math.max(...groups.map((g) => Math.min(...g)))); assert.ok(seen >= 5 && seen <= 9);
    const p = Array.from({length: 8}, () => rng.pick(['a', 'b'])).join('');
    borders(p).forEach((b, i) => {
      const w = p.slice(0, i + 1); let best = 0;
      for (let k = 1; k < w.length; k += 1) if (w.startsWith(w.slice(-k))) best = k;
      assert.equal(b, best);
    });
  }
  // in a Fenwick tree, a sum reads exactly one position of those that a change updates, if it is inside
  for (let i = 1; i <= 16; i += 1) for (let j = 1; j <= 16; j += 1) assert.equal(fenwickPath(j, 16).read.filter((x) => fenwickPath(i, 16).changed.includes(x)).length, i <= j ? 1 : 0);
});

test('numbers are read as people write them', () => {
  assert.equal(readNumber(' −12 '), -12);
  assert.equal(readNumber('1,024'), 1024);
  assert.equal(readNumber('12a'), null);
  assert.equal(readNumber(''), null);
});

test('an exam code gives always the same exam, with the topics asked for', () => {
  const topics = ['analysis', 'dp', 'bnb'];
  for (const size of [5, 10, 20]) {
    const code = newExamCode(topics, size);
    const a = makeExam(code); const b = makeExam(` ${code.toLowerCase()} `);
    assert.deepEqual(a, b);
    assert.equal(a.questions.length, size);
    assert.ok(a.questions.every((q) => topics.includes(q.topic)));
    assert.equal(new Set(a.questions.map((q) => JSON.stringify([q.text, q.code, q.table]))).size, size);
    for (const t of topics) assert.ok(a.questions.some((q) => q.topic === t));
  }
  for (const t of TOPICS) assert.equal(makeExam(newExamCode([t.id], 10)).questions.length, 10, t.id);
  for (const bad of ['', 'x', '0-10-ABCDE', '7FF-11-ABCDE', '1FFFF-10-ABCDE', '7FF-10-ABCD0']) assert.equal(readExamCode(bad), null, bad);
});

test('results: added, summed by topic, and cleaned when damaged', () => {
  let s = {};
  for (let i = 0; i < 12; i += 1) s = addResult(s, 'loops', i % 3 !== 0);
  assert.equal(s.loops.total, 12); assert.equal(s.loops.right, 8); assert.equal(s.loops.last.length, 8);
  assert.equal(byTopic(s).find((t) => t.id === 'analysis').right, 8);
  assert.deepEqual(sanitizeStats({loops: s.loops, other: {right: 1, total: 1, last: [1]}, queens: {right: 5, total: 2}}), {loops: s.loops});
  assert.deepEqual(sanitizeStats(null), {});
});

test('what is missed comes up more often, and the last types do not repeat', () => {
  const rng = makeRandom('next');
  const stats = {'knapsack-cell': {right: 0, total: 8, last: [0, 0, 0, 0]}, 'change-cell': {right: 8, total: 8, last: [1, 1, 1, 1]}};
  const count = {};
  for (let i = 0; i < 4000; i += 1) { const t = nextType(['dp'], stats, [], rng.next); count[t] = (count[t] || 0) + 1; }
  assert.ok(count['knapsack-cell'] > 2 * count['change-cell']);
  assert.notEqual(nextType(['dp'], {}, ['lcs-cell', 'edit-cell', 'change-cell', 'trap-dp'], () => 0.5), 'lcs-cell');
});

test('the questions at the end of the lessons exist, and every type is in some page', () => {
  const lessonExists = (url) => {
    const [, , chapter, page] = url.split('/');
    const dir = fs.readdirSync('concepts').find((d) => d.replace(/^\d+-/, '') === chapter);
    return Boolean(dir) && fs.readdirSync(`concepts/${dir}`).some((f) => f.replace(/^\d+-/, '') === `${page}.mdx`);
  };
  const used = new Set();
  for (const [page, types] of Object.entries(LESSON_PRACTICE)) {
    assert.ok(lessonExists(page), page);
    for (const t of types) { assert.ok(GENERATORS.some((g) => g.id === t), `${page}: ${t}`); used.add(t); }
  }
  assert.deepEqual(GENERATORS.map((g) => g.id).filter((id) => !used.has(id)), []);
});
