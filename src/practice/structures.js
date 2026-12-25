/** Questions on data structures and on searching. */
import {choices, number, row} from './helpers.js';

export const stackQueue = {
  id: 'stack-queue', topic: 'basics', title: 'Stack or queue', lesson: '/concepts/first-steps/stacks-and-queues',
  make(rng) {
    const stack = rng.chance(0.5);
    const values = rng.distinct(5, 1, 20);
    const run = (isStack, ops) => {
      const items = []; const out = [];
      for (const op of ops) if (op === null) out.push(isStack ? items.pop() : items.shift()); else items.push(op);
      return {items, out};
    };
    // three additions, a removal, an addition, two removals, an addition
    const ops = rng.pick([
      [values[0], values[1], values[2], null, values[3], null, null, values[4]],
      [values[0], values[1], null, values[2], values[3], null, null, values[4]],
      [values[0], values[1], null, null, values[2], values[3], values[4], null],
    ]);
    const name = stack ? 'stack' : 'queue';
    const removed = ops.filter((o) => o === null).length;
    const here = run(stack, ops); const other = run(!stack, ops);
    const text = ops.map((o) => (o === null ? 'remove' : `add ${o}`)).join(', ');
    return {
      text: `These operations are done on an empty **${name}**: ${text}. In which order do the ${removed} elements come out?`,
      ...choices(rng, row(here.out), [
        {text: row(other.out), why: `This is what a **${stack ? 'queue' : 'stack'}** would give.`},
        {text: row([...here.out].reverse()), why: 'It is the opposite order.'},
        {text: row(values.slice(0, removed)), why: 'It is the order in which the first ones were added, without following the removals.'},
        {text: row(values.slice(-removed)), why: ''},
        {text: row([...values].sort((a, b) => a - b).slice(0, removed)), why: 'It would be a priority queue, which gives the smallest one.'},
        {text: row([...here.out.slice(1), here.out[0]]), why: ''},
        {text: row([...here.out.slice(0, -2), here.out.at(-1), here.out.at(-2)]), why: ''},
      ]),
      explanation: `In a ${name}, the one that leaves is the ${stack ? '**last** to arrive' : '**first** to arrive'}. At the end, ${row(here.items)} ${here.items.length === 1 ? 'is' : 'are'} still inside.`,
      mono: true,
    };
  },
};

// -- Heaps (the smallest at the root, as in the lesson) ----------------------

export function heapAdd(items, value, {steps = Infinity} = {}) {
  const h = [...items, value];
  let i = h.length - 1; let done = 0;
  while (i > 0 && h[i] < h[(i - 1) >> 1] && done < steps) {
    const p = (i - 1) >> 1;
    [h[i], h[p]] = [h[p], h[i]];
    i = p; done += 1;
  }
  return {h, moves: done};
}

export function heapRemove(items, {steps = Infinity, wrongChild = false} = {}) {
  const h = [...items];
  const last = h.pop();
  if (!h.length) return {h, moves: 0};
  h[0] = last;
  let i = 0; let done = 0;
  while (done < steps) {
    const kids = [2 * i + 1, 2 * i + 2].filter((c) => c < h.length && h[c] < h[i]);
    if (!kids.length) break;
    kids.sort((a, b) => (wrongChild ? h[b] - h[a] : h[a] - h[b]));
    [h[i], h[kids[0]]] = [h[kids[0]], h[i]];
    i = kids[0]; done += 1;
  }
  return {h, moves: done};
}

const HEAPS = '/concepts/trees-and-graphs/heaps';
const isHeap = (h) => h.every((x, i) => i === 0 || h[(i - 1) >> 1] <= x);

export const heapStep = {
  id: 'heap-step', topic: 'basics', title: 'One operation on a heap', lesson: HEAPS,
  make(rng) {
    for (;;) {
      const values = rng.distinct(8, 1, 30);
      const h = values.slice(0, 7).reduce((acc, v) => heapAdd(acc, v).h, []);
      const adding = rng.chance(0.5);
      const value = values[7];
      const res = adding ? heapAdd(h, value) : heapRemove(h);
      const sorted = [...res.h].sort((a, b) => a - b);
      if (res.moves < 1) continue;
      const right = row(res.h);
      const wrong = adding ? [
        {text: row([...h, value]), why: `${value} has been added at the end, but it is smaller than its parent: it has to go up.`},
        {text: row(heapAdd(h, value, {steps: res.moves - 1}).h), why: `${value} stopped going up one step too early.`},
        {text: row(sorted), why: 'A heap is not a sorted array: it only guarantees that each parent goes before its children.'},
        {text: row([value, ...h]), why: 'A new element is not placed at the start: it is added at the end, and goes up.'},
      ] : [
        {text: row(h.slice(1)), why: 'It is not enough to delete the first position: all the others would change parents.'},
        {text: row([h.at(-1), ...h.slice(1, -1)]), why: 'The last element goes to the root, but then it has to go down.'},
        {text: row(heapRemove(h, {wrongChild: true}).h), why: 'It has to be exchanged with the **smaller** child. If not, a parent would be larger than one of its children.'},
        {text: row(heapRemove(h, {steps: res.moves - 1}).h), why: 'It stopped going down too early.'},
        {text: row(sorted), why: 'A heap is not a sorted array: it only guarantees that each parent goes before its children.'},
      ];
      const usable = wrong.filter((w) => w.text !== right);
      if (new Set(usable.map((w) => w.text)).size < 3 || !isHeap(res.h)) continue;
      return {
        text: `This array is a heap with the smallest element at the root: **${row(h)}**\n${adding ? `What does it look like after adding **${value}**?` : 'What does it look like after removing the smallest one?'}`,
        ...choices(rng, right, usable),
        explanation: adding
          ? `${value} is added at the end and compared with its parent, at position (i − 1)/2. It goes up while it is smaller: ${res.moves} ${res.moves === 1 ? 'exchange' : 'exchanges'}.`
          : `The last element, ${h.at(-1)}, goes to the root. Then it is exchanged with the smaller of its children (positions 2i + 1 and 2i + 2) while that child is smaller: ${res.moves} ${res.moves === 1 ? 'exchange' : 'exchanges'}.`,
        mono: true,
      };
    }
  },
};

// -- Search trees -----------------------------------------------------------

function buildTree(values) {
  let root = null;
  for (const v of values) {
    const node = {v, l: null, r: null};
    if (!root) { root = node; continue; }
    let at = root;
    for (;;) {
      const side = v < at.v ? 'l' : 'r';
      if (!at[side]) { at[side] = node; break; }
      at = at[side];
    }
  }
  return root;
}
const walk = {
  'pre-order': (t) => (t ? [t.v, ...walk['pre-order'](t.l), ...walk['pre-order'](t.r)] : []),
  'in-order': (t) => (t ? [...walk['in-order'](t.l), t.v, ...walk['in-order'](t.r)] : []),
  'post-order': (t) => (t ? [...walk['post-order'](t.l), ...walk['post-order'](t.r), t.v] : []),
};

export const treeWalk = {
  id: 'tree-walk', topic: 'basics', title: 'Traversals of a search tree', lesson: '/concepts/trees-and-graphs/trees',
  make(rng) {
    for (;;) {
      const values = rng.distinct(6, 1, 20);
      const tree = buildTree(values);
      const orders = Object.fromEntries(Object.entries(walk).map(([k, f]) => [k, row(f(tree))]));
      if (new Set([...Object.values(orders), row(values)]).size < 4) continue;
      const name = rng.pick(['pre-order', 'post-order', 'in-order']);
      const rule = {'pre-order': 'the node, then its left subtree, then the right one', 'in-order': 'the left subtree, then the node, then the right one', 'post-order': 'the left subtree, then the right one, and the node at the end'};
      return {
        text: `The values **${row(values)}** are inserted, in this order, in an empty binary search tree. What is its **${name}** traversal?`,
        ...choices(rng, orders[name], [...Object.keys(walk).filter((k) => k !== name).map((k) => ({text: orders[k], why: `This is the **${k}** traversal.`})), {text: row(values), why: 'This is the order of insertion, not a traversal.'}]),
        explanation: `The root is ${values[0]}; the smaller values go to its left, and the larger ones to its right. ${name[0].toUpperCase() + name.slice(1)} visits ${rule[name]}.${name === 'in-order' ? ' In a search tree, that gives the values in order.' : ''}`,
        mono: true,
      };
    }
  },
};

// -- Graphs -----------------------------------------------------------------

function randomGraph(rng, n, extra) {
  const edges = new Set();
  const key = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  for (let v = 1; v < n; v += 1) edges.add(key(v, rng.int(0, v - 1)));
  while (edges.size < n - 1 + extra) { const [a, b] = rng.distinct(2, 0, n - 1); edges.add(key(a, b)); }
  const list = [...edges].map((e) => e.split('-').map(Number)).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const adj = Array.from({length: n}, () => []);
  for (const [a, b] of list) { adj[a].push(b); adj[b].push(a); }
  adj.forEach((l) => l.sort((x, y) => x - y));
  return {list, adj};
}

export function bfs(adj, s) {
  const seen = new Set([s]); const q = [s];
  for (let i = 0; i < q.length; i += 1) for (const v of adj[q[i]]) if (!seen.has(v)) { seen.add(v); q.push(v); }
  return q;
}
export function dfs(adj, s) {
  const seen = []; const go = (u) => { seen.push(u); for (const v of adj[u]) if (!seen.includes(v)) go(v); };
  go(s); return seen;
}

export const graphSearch = {
  id: 'graph-search', topic: 'basics', title: 'Exploring a graph', lesson: '/concepts/trees-and-graphs/graphs',
  make(rng) {
    for (;;) {
      const {list, adj} = randomGraph(rng, 6, 2);
      const breadth = rng.chance(0.5);
      const b = row(bfs(adj, 0)); const d = row(dfs(adj, 0));
      const down = adj.map((l) => [...l].reverse());
      const wrong = [
        {text: breadth ? d : b, why: `This is the **${breadth ? 'depth' : 'breadth'}-first** order.`},
        {text: '0 1 2 3 4 5', why: 'The order of the visits depends on the edges, not on the numbers of the nodes.'},
        {text: row((breadth ? bfs : dfs)(down, 0)), why: 'Here the largest neighbor goes first. The question asks for the smallest one first.'},
        {text: row((breadth ? dfs : bfs)(down, 0)), why: ''},
      ];
      const right = breadth ? b : d;
      if (b === d || right === '0 1 2 3 4 5' || new Set([right, ...wrong.map((w) => w.text)]).size < 4) continue;
      return {
        text: `A graph has the undirected edges ${list.map((e) => e.join('–')).join(', ')}. In which order does a **${breadth ? 'breadth' : 'depth'}-first** search visit the nodes from 0, taking always the smallest neighbor first?`,
        ...choices(rng, right, wrong),
        explanation: breadth
          ? 'First 0, then all its neighbors, then the neighbors of those that had not been seen, and so on. A queue keeps the pending ones.'
          : 'From each node, go to its smallest neighbor that has not been visited, and go back only when there are none left.',
        mono: true,
      };
    }
  },
};

const TASKS = ['A', 'B', 'C', 'D', 'E'];
export const topological = {
  id: 'topological', topic: 'basics', title: 'An order for the tasks', lesson: '/concepts/trees-and-graphs/topological-order',
  make(rng) {
    const base = rng.shuffle(TASKS);
    const edges = [];
    for (let i = 0; i < 5; i += 1) for (let j = i + 1; j < 5; j += 1) if (rng.chance(j === i + 1 ? 0.65 : 0.3)) edges.push([base[i], base[j]]);
    while (edges.length < 4) { const [i, j] = rng.distinct(2, 0, 4).sort((x, y) => x - y); if (!edges.some(([a, b]) => a === base[i] && b === base[j])) edges.push([base[i], base[j]]); }
    const broken = (o) => edges.find(([a, b]) => o.indexOf(a) > o.indexOf(b));
    const wrong = [];
    while (wrong.length < 3) {
      const o = rng.shuffle(TASKS); const e = broken(o);
      if (e && !wrong.some((w) => w.text === row(o))) wrong.push({text: row(o), why: `${e[0]} must go before ${e[1]}.`});
    }
    return {
      text: `These are the dependencies between five tasks (X → Y: X goes before Y): ${rng.shuffle(edges).map((e) => e.join(' → ')).join(', ')}. Which order is valid?`,
      ...choices(rng, row(base), wrong),
      explanation: 'An order is valid if every arrow goes forwards. There may be several: here only one of the four is.',
      mono: true, meta: {edges},
    };
  },
};

// -- Searching --------------------------------------------------------------

export function binaryProbes(list, value, {up = false} = {}) {
  const out = []; let left = 0; let right = list.length - 1;
  while (left <= right) {
    const k = left + (up ? Math.ceil((right - left) / 2) : Math.floor((right - left) / 2));
    out.push(list[k]);
    if (list[k] === value) break;
    if (value > list[k]) left = k + 1; else right = k - 1;
  }
  return out;
}

export const binarySearch = {
  id: 'binary-search', topic: 'analysis', title: 'Binary search, step by step', lesson: '/concepts/analysis-of-algorithms/searching-case-studies',
  make(rng) {
    for (;;) {
      const list = rng.distinct(rng.int(10, 13), 1, 60).sort((a, b) => a - b);
      const present = rng.chance(0.7);
      const value = present ? rng.pick(list) : rng.int(2, 59);
      if (!present && list.includes(value)) continue;
      const probes = binaryProbes(list, value);
      if (probes.length < 3) continue;
      const right = row(probes);
      const until = list.filter((x) => x <= value).slice(0, 5);
      const wrong = [
        {text: row(binaryProbes(list, value, {up: true})), why: 'Here the center has been rounded up. In the course it is rounded down.'},
        {text: row(probes.slice(0, -1)), why: present ? `The search ends when it finds ${value}, and that is one more comparison.` : 'There is still one element left in the interval.'},
        until.length > 1 ? {text: row(until), why: 'This is a **sequential** search. Binary search starts in the center.'} : null,
        {text: row([probes[0], ...probes.slice(1).reverse()]), why: ''},
        {text: row(probes.slice(1)), why: 'The first comparison is with the center of the whole array.'},
      ].filter(Boolean);
      if (new Set([right, ...wrong.map((w) => w.text)]).size < 4) continue;
      return {
        text: `Sorted array: **${row(list)}**\nBinary search looks for **${value}**. With which elements does it compare it, in order? (The center is rounded down.)`,
        ...choices(rng, right, wrong),
        explanation: `The first center is position ⌊(0 + ${list.length - 1})/2⌋ = ${Math.floor((list.length - 1) / 2)}, with the value ${probes[0]}. Each comparison discards half of what is left. ${present ? 'It ends when it finds it.' : `It ends when the interval is empty: ${value} is not there.`}`,
        mono: true,
      };
    }
  },
};

export const rangeSum = {
  id: 'range-sum', topic: 'brute', title: 'Prefix sums', lesson: '/concepts/brute-force/avoiding-repeated-work',
  make(rng) {
    const a = Array.from({length: 7}, () => rng.int(-5, 9));
    const prefix = a.reduce((p, x) => [...p, p.at(-1) + x], [0]);
    const from = rng.int(1, 3); const to = rng.int(from + 1, 6);
    const v = prefix[to + 1] - prefix[from];
    return {
      text: `The prefix sums of an array of 7 elements are **${row(prefix)}** (the first one is the sum of no elements). How much do the elements from position ${from} to position ${to} add up to, both included? Positions start at 0.`,
      ...number(v),
      explanation: `prefix[${to + 1}] − prefix[${from}] = ${prefix[to + 1]} − ${prefix[from] < 0 ? `(${prefix[from]})` : prefix[from]} = ${v}. The array was ${row(a)}.`,
    };
  },
};

export const candidates = {
  id: 'candidates', topic: 'brute', title: 'How many candidates?', lesson: '/concepts/brute-force/brute-force-and-exhaustive-search',
  make(rng) {
    const fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
    const n = rng.int(4, 7);
    const cases = [
      {q: `choosing some of ${n + 2} objects for a knapsack`, v: 2 ** (n + 2), why: `Each object is taken or not: 2^(${n + 2}).`},
      {q: `assigning ${n} tasks to ${n} people, one each`, v: fact(n), why: `The first person has ${n} options, the next one ${n - 1}, and so on: ${n}!`},
      {q: `a password of ${n - 1} digits, from 0 to 9`, v: 10 ** (n - 1), why: `Each position has 10 options: 10^(${n - 1}).`},
      {q: `choosing 2 different points out of ${n * 3}, to find the closest pair`, v: (n * 3 * (n * 3 - 1)) / 2, why: `n(n − 1)/2 pairs, with n = ${n * 3}.`},
      {q: `coloring ${n} regions with 3 colors, without thinking about the neighbors`, v: 3 ** n, why: `Each region has 3 options: 3^(${n}).`},
    ];
    const c = rng.pick(cases);
    return {text: `How many candidates does exhaustive search examine when ${c.q}?`, ...number(c.v), explanation: `${c.why} In total, ${c.v}.`};
  },
};
