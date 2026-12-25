/** Questions on the design techniques: divide and conquer, greedy, dynamic programming, backtracking, branch and bound. */
import {choices, num, number, row} from './helpers.js';

const minus = (x) => (x < 0 ? `(${x})` : String(x));

export const kadane = {
  id: 'kadane', topic: 'dc', title: 'The maximum subarray', lesson: '/concepts/divide-and-conquer/maximum-subarray',
  make(rng) {
    let a; let best;
    do {
      a = Array.from({length: 8}, () => rng.int(-9, 9)).map((x) => x || 1);
      best = -Infinity; let here = -Infinity;
      for (const x of a) { here = Math.max(x, here + x); best = Math.max(best, here); }
    } while (a.filter((x) => x < 0).length < 3 || best === Math.max(...a) || best === a.filter((x) => x > 0).reduce((s, x) => s + x, 0));
    const trace = []; let here = -Infinity;
    for (const x of a) { here = Math.max(x, here + x); trace.push(here); }
    return {
      text: `What is the largest sum of a group of **consecutive** elements of **${row(a)}**?`,
      ...number(best),
      explanation: `The best sum that ends at each position is ${row(trace)}. The largest of them is ${best}.`,
    };
  },
};

// -- Greedy -----------------------------------------------------------------

export function selectActivities(list) {
  const out = []; let free = -Infinity;
  for (const [s, e] of [...list].sort((a, b) => a[1] - b[1] || a[0] - b[0])) if (s >= free) { out.push([s, e]); free = e; }
  return out;
}

export const activities = {
  id: 'activities', topic: 'greedy', title: 'The meeting room', lesson: '/concepts/greedy-algorithms/classic-problems#the-meeting-room',
  make(rng) {
    const list = [];
    while (list.length < 7) {
      const s = rng.int(8, 17); const e = Math.min(20, s + rng.int(1, 4));
      if (!list.some(([x, y]) => x === s && y === e)) list.push([s, e]);
    }
    const show = (l) => l.map(([s, e]) => `${s}–${e}`).join(', ');
    const chosen = selectActivities(list);
    return {
      text: `A room receives these requests (start–end): ${show(list)}. One activity may start exactly when another ends. How many can be accepted, at most?`,
      ...number(chosen.length),
      explanation: `Taking always the compatible one that **ends first**: ${show(chosen)}. This criterion is always optimal.`,
    };
  },
};

function greedyCoins(amount, coins) {
  const used = [];
  let left = amount;
  for (const c of [...coins].sort((a, b) => b - a)) while (left >= c) { used.push(c); left -= c; }
  return used;
}
export function fewestCoins(amount, coins) {
  const best = [0];
  for (let j = 1; j <= amount; j += 1) best[j] = 1 + Math.min(...coins.filter((c) => c <= j).map((c) => best[j - c]));
  return best;
}

export const greedyChange = {
  id: 'greedy-change', topic: 'greedy', title: 'Is the greedy change optimal?', lesson: '/concepts/greedy-algorithms/greedy-method#the-problem-of-the-change',
  make(rng) {
    const bad = rng.chance(0.6);
    let coins; let amount; let g; let best;
    do {
      const x = rng.int(3, 7);
      coins = bad ? [1, x, rng.int(x + 1, 2 * x - 1)] : rng.pick([[1, 2, 5, 10], [1, 5, 10], [1, 3, 9], [1, 2, 4, 8]]);
      amount = rng.int(6, 24);
      g = greedyCoins(amount, coins); best = fewestCoins(amount, coins)[amount];
    } while (bad ? g.length === best : g.length < 3);
    const text = (k) => `${k} coins`;
    const options = bad ? choices(rng, `No: greedy uses ${g.length} coins, and ${best} are enough`, [
      {text: `Yes: ${g.length} coins is the minimum`, why: `There is a way with ${best}. Try without the largest coin.`},
      {text: `No: greedy uses ${g.length + 1} coins, and ${g.length} are enough`, why: `Greedy gives ${g.join(' + ')}: ${text(g.length)}.`},
      {text: 'Greedy cannot pay this amount', why: 'With a coin of 1, any amount can be paid.'},
    ]) : choices(rng, `Yes: ${g.length} coins is the minimum`, [
      {text: `No: greedy uses ${g.length} coins, and ${g.length - 1} are enough`, why: 'With this system there is no better way: greedy is always optimal.'},
      {text: `No: greedy uses ${g.length + 1} coins, and ${g.length} are enough`, why: `Greedy gives ${g.join(' + ')}: ${text(g.length)}.`},
      {text: 'Greedy cannot pay this amount', why: 'With a coin of 1, any amount can be paid.'},
    ]);
    return {
      text: `There are coins of **${row(coins)}**, as many as needed. Paying **${amount}** with the greedy algorithm (always the largest coin that fits), is the number of coins minimum?`,
      ...options,
      explanation: `Greedy pays ${g.join(' + ')}: ${g.length} coins. The minimum is ${best}.${bad ? ' A single counterexample is enough to prove that greedy is not optimal for this system.' : ''}`,
      meta: {coins, amount, greedy: g.length, best},
    };
  },
};

export const fractional = {
  id: 'fractional', topic: 'greedy', title: 'The knapsack with objects that can be broken', lesson: '/concepts/greedy-algorithms/classic-problems#the-knapsack-problem',
  make(rng) {
    for (;;) {
      const ratio = rng.distinct(4, 1, 9); const w = Array.from({length: 4}, () => rng.int(2, 9));
      const v = w.map((x, i) => x * ratio[i]);
      const order = [0, 1, 2, 3].sort((a, b) => ratio[b] - ratio[a]);
      const total = w.reduce((s, x) => s + x, 0);
      const W = rng.int(Math.ceil(total / 3), total - 2);
      let left = W; let value = 0; const say = []; let broken = false;
      for (const i of order) {
        if (left === 0) break;
        const take = Math.min(left, w[i]); value += take * ratio[i]; left -= take;
        if (take < w[i]) broken = true;
        say.push(take === w[i] ? `object ${i + 1} whole (${v[i]})` : `${take}/${w[i]} of object ${i + 1} (${take * ratio[i]})`);
      }
      if (!broken) continue;
      return {
        text: `A knapsack holds a weight of **${W}**, and the objects **can be broken**. What is the largest value it can carry?`,
        table: {head: ['Object', '1', '2', '3', '4'], rows: [['Weight', ...w], ['Value', ...v]]},
        ...number(value),
        explanation: `By decreasing value per weight (${order.map((i) => `object ${i + 1}: ${ratio[i]}`).join(', ')}): ${say.join(', then ')}. Total: ${value}.`,
      };
    }
  },
};

/** Total bits of an optimal prefix code: the sum of all the merges. */
export function huffmanMerges(frequencies) {
  const pending = [...frequencies]; const merges = [];
  while (pending.length > 1) {
    pending.sort((a, b) => a - b);
    const [x, y] = pending.splice(0, 2);
    merges.push([x, y]); pending.push(x + y);
  }
  return merges;
}

export const huffman = {
  id: 'huffman', topic: 'greedy', title: 'Huffman coding', lesson: '/concepts/greedy-algorithms/huffman-story#how-to-build-the-tree-step-by-step',
  make(rng) {
    const letters = ['A', 'B', 'C', 'D', 'E']; const f = rng.distinct(5, 1, 20);
    const merges = huffmanMerges(f); const bits = merges.reduce((s, [x, y]) => s + x + y, 0);
    return {
      text: 'A text has only these five letters. How many **bits** does it need, in total, with a Huffman code? (Without counting the table of codes.)',
      table: {head: ['Letter', ...letters], rows: [['Times', ...f]]},
      ...number(bits),
      explanation: `Join always the two least frequent: ${merges.map(([x, y]) => `${x} + ${y} = ${x + y}`).join('; ')}. Each time that a letter is inside a join, its code grows by one bit, so the total is the sum of the joins: ${bits}. With 3 bits per letter it would need ${3 * f.reduce((s, x) => s + x, 0)}.`,
      meta: {f, bits},
    };
  },
};

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function weightedGraph(rng, n, extra) {
  const edges = []; const has = (a, b) => edges.some((e) => e.a === Math.min(a, b) && e.b === Math.max(a, b));
  const weights = rng.distinct(n - 1 + extra, 1, 14);
  for (let v = 1; v < n; v += 1) edges.push({a: rng.int(0, v - 1), b: v, w: weights.pop()});
  while (weights.length) { const [x, y] = rng.distinct(2, 0, n - 1); if (!has(x, y)) edges.push({a: Math.min(x, y), b: Math.max(x, y), w: weights.pop()}); }
  return edges;
}
const showEdges = (edges) => [...edges].sort((x, y) => x.a - y.a || x.b - y.b).map((e) => `${LETTERS[e.a]}–${LETTERS[e.b]} ${e.w}`).join(', ');

export function kruskalCost(n, edges) {
  const group = Array.from({length: n}, (_, i) => i); const used = []; const dropped = [];
  for (const e of [...edges].sort((x, y) => x.w - y.w)) {
    if (group[e.a] === group[e.b]) { dropped.push(e); continue; }
    const from = group[e.b]; group.forEach((g, i) => { if (g === from) group[i] = group[e.a]; });
    used.push(e);
  }
  return {cost: used.reduce((s, e) => s + e.w, 0), used, dropped};
}

export const spanningTree = {
  id: 'spanning-tree', topic: 'greedy', title: 'Minimum spanning tree', lesson: '/concepts/greedy-algorithms/heuristics-and-spanning-trees#minimum-spanning-trees-prim-and-kruskal',
  make(rng) {
    const edges = weightedGraph(rng, 5, 3);
    const {cost, used, dropped} = kruskalCost(5, edges);
    const say = (l) => l.map((e) => `${LETTERS[e.a]}–${LETTERS[e.b]} (${e.w})`).join(', ');
    return {
      text: `A graph has the edges ${showEdges(edges)}. What is the total cost of its minimum spanning tree?`,
      ...number(cost),
      explanation: `Kruskal takes the edges from the cheapest one, except those that close a cycle: ${say(used)}. The rest, ${say(dropped)}, would close a cycle. Total: ${cost}.`,
      meta: {edges},
    };
  },
};

export function dijkstra(n, edges, s) {
  const d = Array(n).fill(Infinity); const done = new Set(); const prev = Array(n).fill(null); d[s] = 0;
  while (done.size < n) {
    let u = -1;
    for (let v = 0; v < n; v += 1) if (!done.has(v) && (u === -1 || d[v] < d[u])) u = v;
    if (d[u] === Infinity) break;
    done.add(u);
    for (const e of edges) for (const [x, y] of [[e.a, e.b], [e.b, e.a]]) if (x === u && d[u] + e.w < d[y]) { d[y] = d[u] + e.w; prev[y] = u; }
  }
  return {d, prev, order: [...done]};
}

export const shortestPath = {
  id: 'shortest-path', topic: 'greedy', title: 'Dijkstra', lesson: '/concepts/greedy-algorithms/shortest-paths',
  make(rng) {
    for (;;) {
      const edges = weightedGraph(rng, 6, 4);
      const {d, prev} = dijkstra(6, edges, 0);
      const path = (v) => (v === 0 ? [0] : [...path(prev[v]), v]);
      const goals = [1, 2, 3, 4, 5].filter((v) => path(v).length >= 4);
      if (!goals.length) continue;
      const g = rng.pick(goals);
      return {
        text: `A graph has the undirected edges ${showEdges(edges)}. How long is the shortest path from A to ${LETTERS[g]}?`,
        ...number(d[g]),
        explanation: `The path is ${path(g).map((v) => LETTERS[v]).join('–')}, with ${d[g]}. The distances from A are ${d.slice(1).map((x, i) => `${LETTERS[i + 1]} ${x}`).join(', ')}.`,
        meta: {edges, goal: g},
      };
    }
  },
};

// -- Dynamic programming: fill the missing cell ------------------------------

export function knapsackTable(w, v, W) {
  const t = [Array(W + 1).fill(0)];
  for (let i = 1; i <= w.length; i += 1) t.push(t[i - 1].map((up, j) => (w[i - 1] <= j ? Math.max(up, t[i - 1][j - w[i - 1]] + v[i - 1]) : up)));
  return t;
}

/** Shows a table up to the missing cell. */
function partial(t, i, j, rowNames, colNames, corner) {
  return {
    head: [corner, ...colNames],
    rows: t.map((r, y) => [rowNames[y], ...r.map((x, z) => (y < i || (y === i && z < j) ? x : y === i && z === j ? '?' : ''))]),
    mark: [i, j + 1],
  };
}

export const knapsackCell = {
  id: 'knapsack-cell', topic: 'dp', title: 'A cell of the knapsack table', lesson: '/concepts/dynamic-programming/classic-problems#the-01-knapsack-problem',
  make(rng) {
    for (;;) {
      const w = rng.distinct(3, 1, 5); const v = Array.from({length: 3}, () => rng.int(2, 12)); const W = 8;
      const t = knapsackTable(w, v, W);
      const i = rng.int(2, 3); const j = rng.int(w[i - 1], W);
      const leave = t[i - 1][j]; const take = t[i - 1][j - w[i - 1]] + v[i - 1];
      if (leave === take || (t[i - 1][j - w[i - 1]] === 0 && rng.chance(0.8))) continue;
      return {
        text: `0/1 knapsack. The weights are **${row(w)}** and the values **${row(v)}**. The cell of row i and column j is the best value with the first i objects and capacity j. What goes in the cell marked with ?`,
        table: partial(t, i, j, ['0', '1', '2', '3'], t[0].map((_, z) => z), 'i \\ j'),
        ...number(t[i][j]),
        visual: {algorithm: 'knapsack', data: [w.join('.'), v.join('.'), W]},
        explanation: `Leave object ${i}: V(${i - 1}, ${j}) = ${leave}. Take it: V(${i - 1}, ${j} − ${w[i - 1]}) + ${v[i - 1]} = ${t[i - 1][j - w[i - 1]]} + ${v[i - 1]} = ${take}. The larger one: ${t[i][j]}.`,
      };
    }
  },
};

export const changeCell = {
  id: 'change-cell', topic: 'dp', title: 'A cell of the change table', lesson: '/concepts/dynamic-programming/classic-problems#the-problem-of-the-change',
  make(rng) {
    for (;;) {
      const x = rng.int(3, 4); const coins = [1, x, rng.int(x + 1, 6)]; const A = 9;
      const t = [Array.from({length: A + 1}, (_, j) => j)];
      for (let i = 1; i < 3; i += 1) { t.push([]); for (let j = 0; j <= A; j += 1) t[i][j] = j >= coins[i] ? Math.min(t[i - 1][j], 1 + t[i][j - coins[i]]) : t[i - 1][j]; }
      const i = rng.int(1, 2); const j = rng.int(coins[i] + 1, A);
      const without = t[i - 1][j]; const using = 1 + t[i][j - coins[i]];
      if (without === using) continue;
      return {
        text: `Paying with the fewest coins, with coins of **${row(coins)}**, as many as needed. Each row can use its coin and those of the rows above, and each column is an amount. What goes in the cell marked with ?`,
        table: partial(t, i, j, coins.map((c) => `coin ${c}`), t[0].map((_, z) => z), ''),
        ...number(t[i][j]),
        visual: {algorithm: 'change', data: [coins.join('.'), A]},
        explanation: `Without the coin of ${coins[i]}: ${without}, the cell above. Using it once: 1 + the cell ${coins[i]} positions to the left, 1 + ${t[i][j - coins[i]]} = ${using}. The smaller one: ${t[i][j]}.`,
      };
    }
  },
};

export function lcsTable(a, b) {
  const t = Array.from({length: a.length + 1}, () => Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i += 1) for (let j = 1; j <= b.length; j += 1) t[i][j] = a[i - 1] === b[j - 1] ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]);
  return t;
}
export function editTable(a, b) {
  const t = Array.from({length: a.length + 1}, (_, i) => Array.from({length: b.length + 1}, (__, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i += 1) for (let j = 1; j <= b.length; j += 1) t[i][j] = a[i - 1] === b[j - 1] ? t[i - 1][j - 1] : 1 + Math.min(t[i - 1][j - 1], t[i - 1][j], t[i][j - 1]);
  return t;
}
const WORDS = [['SUN', 'SNOW'], ['CASA', 'CAUSA'], ['STONE', 'NOTES'], ['TREE', 'THREE'], ['HEAP', 'HELP'], ['GRAPH', 'GRASP'], ['STACK', 'TASK'], ['PATH', 'PART'], ['TABLE', 'CABLE'], ['MERGE', 'EMERGE'], ['SORT', 'SHORT'], ['QUEUE', 'QUEEN']];

const stringCell = (id, title, table, text, explain) => ({
  id, topic: 'dp', title, lesson: '/concepts/dynamic-programming/sequences-and-strings#dynamic-programming-on-strings',
  make(rng) {
    const [a, b] = rng.pick(WORDS);
    const t = table(a, b);
    const i = rng.int(2, a.length); const j = rng.int(2, b.length);
    return {
      text: text(a, b),
      table: partial(t, i, j, ['–', ...a], ['–', ...b], ''),
      ...number(t[i][j]),
      visual: {algorithm: id.replace('-cell', ''), data: [a, b]},
      explanation: explain(t, a[i - 1], b[j - 1], i, j),
    };
  },
});

export const lcsCell = stringCell('lcs-cell', 'A cell of the longest common subsequence', lcsTable,
  (a, b) => `Table for the longest common subsequence of **${a}** and **${b}**. Each cell is the length for the beginnings of both words, up to that row and that column. What goes in the cell marked with ?`,
  (t, x, y, i, j) => (x === y
    ? `The two letters are equal (${x}): the diagonal cell plus 1, ${t[i - 1][j - 1]} + 1 = ${t[i][j]}.`
    : `The letters are different (${x} and ${y}): the larger of the cell above and the one on the left, max(${t[i - 1][j]}, ${t[i][j - 1]}) = ${t[i][j]}.`));

export const editCell = stringCell('edit-cell', 'A cell of the edit distance', editTable,
  (a, b) => `Table for the edit distance between **${a}** and **${b}** (inserting, deleting or changing a letter costs 1). What goes in the cell marked with ?`,
  (t, x, y, i, j) => (x === y
    ? `The two letters are equal (${x}), so there is nothing to pay: the diagonal cell, ${t[i][j]}.`
    : `The letters are different (${x} and ${y}): 1 plus the smallest of the three neighbors, 1 + min(${t[i - 1][j - 1]}, ${t[i - 1][j]}, ${t[i][j - 1]}) = ${t[i][j]}.`));

// -- Backtracking ------------------------------------------------------------

export const safe = (cols, c) => cols.every((q, r) => q !== c && Math.abs(q - c) !== cols.length - r);

export const queens = {
  id: 'queens', topic: 'backtracking', title: 'The next queen', lesson: '/concepts/backtracking/classic-problems#n-queens',
  make(rng) {
    for (;;) {
      const n = 6; const cols = []; const k = rng.int(2, 3);
      for (let r = 0; r < k; r += 1) { const free = [...Array(n).keys()].filter((c) => safe(cols, c)); if (!free.length) break; cols.push(rng.pick(free)); }
      if (cols.length < k) continue;
      const all = [...Array(n).keys()]; const show = (l) => (l.length ? l.map((c) => c + 1).join(', ') : 'none');
      const free = all.filter((c) => safe(cols, c));
      const noColumn = all.filter((c) => !cols.includes(c));
      const last = all.filter((c) => c !== cols.at(-1) && Math.abs(c - cols.at(-1)) !== 1);
      const diagonal = all.filter((c) => cols.every((q, r) => Math.abs(q - c) !== cols.length - r));
      const wrong = [
        {text: show(noColumn), why: 'Queens also attack along the diagonals, not only along the columns.'},
        {text: show(last), why: 'You have looked only at the last queen. The ones above attack too.'},
        {text: show(diagonal), why: 'One of these columns already has a queen.'},
        {text: show(free.slice(1)), why: `Column ${free.length ? free[0] + 1 : ''} is also free: check it.`},
        {text: show([...free, ...cols].sort((a, b) => a - b)), why: 'One of these columns already has a queen.'},
      ];
      if (!free.length || new Set([show(free), ...wrong.map((w) => w.text)]).size < 4) continue;
      return {
        text: `On a board of 6 × 6, the first ${k} rows have their queens in columns **${show(cols)}**, in this order. In which columns can the queen of row ${k + 1} go? (Columns are numbered from 1.)`,
        board: {size: n, queens: cols},
        ...choices(rng, show(free), wrong),
        explanation: `Discard the columns that already have a queen (${show([...cols].sort((a, b) => a - b))}), and those on a diagonal: a queen that is d rows above attacks the columns at a distance d. What remains is ${show(free)}.`,
      };
    }
  },
};

export const subsetPrune = {
  id: 'subset-prune', topic: 'backtracking', title: 'Which state is pruned?', lesson: '/concepts/backtracking/classic-problems#subset-sum',
  make(rng) {
    for (;;) {
      const v = rng.distinct(5, 2, 12).sort((a, b) => b - a); const target = rng.int(14, 24);
      const states = [];
      for (let k = 2; k <= 3; k += 1) {
        for (let m = 0; m < 1 << k; m += 1) {
          const taken = v.slice(0, k).filter((_, i) => (m >> i) & 1); const sum = taken.reduce((s, x) => s + x, 0); const rest = v.slice(k).reduce((s, x) => s + x, 0);
          states.push({k, taken, sum, rest, pruned: sum > target ? 'over' : sum + rest < target ? 'under' : null});
        }
      }
      const pruned = states.filter((s) => s.pruned); const alive = states.filter((s) => !s.pruned && s.sum !== target);
      if (!pruned.length || alive.length < 3) continue;
      const right = rng.pick(pruned);
      const show = (s) => `${s.taken.length > 1 ? `${s.taken.join(' + ')} = ${s.sum}` : s.taken.length ? `only ${s.sum}` : 'nothing taken, 0'}, after deciding on the first ${s.k}`;
      return {
        text: `Subset sum: from the positive numbers **${row(v)}** we look for a group that adds up to **${target}**, deciding on them in that order. Which of these states can be **pruned**?`,
        ...choices(rng, show(right), rng.shuffle(alive).map((s) => ({text: show(s), why: `It can still get there: ${s.sum} is not too much, and with the remaining ones it can reach up to ${s.sum + s.rest}.`}))),
        explanation: right.pruned === 'over'
          ? `The sum is already ${right.sum}, more than ${target}. The numbers are positive, so it can only grow.`
          : `Even taking all the remaining ones (${v.slice(right.k).join(' + ')} = ${right.rest}), it only reaches ${right.sum + right.rest}, less than ${target}.`,
        meta: {v, target},
      };
    }
  },
};

// -- Branch and bound --------------------------------------------------------

export const pruneNodes = {
  id: 'prune-nodes', topic: 'bnb', title: 'Prune with the bound', lesson: '/concepts/branch-and-bound/branch-and-bound-scheme',
  make(rng) {
    const min = rng.chance(0.65);
    const names = LETTERS.slice(0, 5);
    const U = rng.int(22, 40);
    let b;
    do b = Array.from({length: 5}, () => U + rng.int(-9, 9)); while (new Set(b).size < 5 || b.filter((x) => (min ? x >= U : x <= U)).length < 2 || b.filter((x) => (min ? x < U : x > U)).length < 2);
    if (!b.includes(U) && rng.chance(0.6)) { const i = b.findIndex((x) => (min ? x > U : x < U)); b[i] = U; }
    const pick = (f) => names.filter((_, i) => f(b[i])).join(', ') || 'none';
    const right = pick((x) => (min ? x >= U : x <= U));
    return {
      text: `Branch and bound, in a problem of **${min ? 'minimizing a cost' : 'maximizing a value'}**. The best solution found so far ${min ? 'costs' : 'is worth'} **${U}**, and these are the live nodes, with their optimistic bounds. Which ones are pruned?`,
      table: {head: ['Node', ...names], rows: [['Bound', ...b]]},
      ...choices(rng, right, [
        {text: pick((x) => (min ? x > U : x < U)), why: `A node whose bound is exactly ${U} cannot **improve** the solution either: at best, it equals it.`},
        {text: pick((x) => (min ? x < U : x > U)), why: 'It is the other way round: these are the only ones that can still improve the solution.'},
        {text: pick((x) => (min ? x <= U : x >= U)), why: 'These are the promising ones.'},
        {text: names.join(', '), why: 'Some of them can still lead to a better solution.'},
        {text: names[b.indexOf(min ? Math.max(...b) : Math.min(...b))], why: 'It is pruned, but it is not the only one.'},
      ]),
      explanation: `The bound says the best that can be found below the node. If it is not better than ${U}, there is nothing to gain: prune when the bound is ${min ? '≥' : '≤'} ${U}.`,
    };
  },
};

export const nextNode = {
  id: 'next-node', topic: 'bnb', title: 'Which node is expanded?', lesson: '/concepts/branch-and-bound/branch-and-bound-scheme',
  make(rng) {
    const names = LETTERS.slice(0, 4); const min = rng.chance(0.6);
    const b = rng.distinct(4, 20, 45); const depth = [rng.int(1, 2), rng.int(2, 3), 4, rng.int(1, 3)];
    const best = b.indexOf(min ? Math.min(...b) : Math.max(...b)); const worst = b.indexOf(min ? Math.max(...b) : Math.min(...b));
    return {
      text: `Best-first branch and bound, **${min ? 'minimizing' : 'maximizing'}**. The nodes were generated in the order A, B, C, D. Which one is expanded next?`,
      table: {head: ['Node', ...names], rows: [['Bound', ...b], ['Depth', ...depth]]},
      ...choices(rng, names[best], names.map((n, i) => ({text: n, why: i === best ? '' : i === worst ? `Its bound is the worst one. We are ${min ? 'minimizing, so the smallest' : 'maximizing, so the largest'} is the most promising.` : i === 0 ? 'It would be the next one with a queue (breadth-first), but here the order is given by the bound.' : i === 2 ? 'Its depth does not matter: the order is given by the bound.' : i === 3 ? 'It would be the next one in depth-first order. Here the order is given by the bound.' : 'There is another one with a better bound.'})).filter((_, i) => i !== best)),
      explanation: `The priority queue gives the node with the ${min ? 'smallest' : 'largest'} bound: ${names[best]}, with ${b[best]}. It is the one that may lead to the best solution.`,
    };
  },
};

export const assignmentBound = {
  id: 'assignment-bound', topic: 'bnb', title: 'Calculate a bound', lesson: '/concepts/branch-and-bound/classic-problems#task-assignment',
  make(rng) {
    const m = Array.from({length: 4}, () => Array.from({length: 4}, () => rng.int(1, 20)));
    const t = rng.int(0, 3); const free = [0, 1, 2, 3].filter((j) => j !== t);
    const mins = free.map((j) => Math.min(m[1][j], m[2][j], m[3][j]));
    const bound = m[0][t] + mins.reduce((s, x) => s + x, 0);
    return {
      text: `Four agents (rows) and four tasks (columns), minimizing the total cost. We have given task ${t + 1} to agent a. The bound is the cost so far plus the **minimum of each free column**, among the agents that are left. What is it?`,
      table: {head: ['', '1', '2', '3', '4'], rows: m.map((r, i) => ['abcd'[i], ...r]), mark: [0, t + 1]},
      ...number(bound),
      explanation: `The cost so far is ${m[0][t]}. The minimums of columns ${free.map((j) => j + 1).join(', ')}, without the row of a, are ${mins.join(', ')}. In total, ${m[0][t]} + ${mins.join(' + ')} = ${bound}.`,
      meta: {m, t},
    };
  },
};

// -- Parallel ----------------------------------------------------------------

export const amdahl = {
  id: 'amdahl', topic: 'parallel', title: 'Amdahl’s law', lesson: '/concepts/parallel-algorithms/parallel-performance',
  make(rng) {
    const f = rng.pick([0.5, 0.6, 0.75, 0.8, 0.9, 0.95]); const p = rng.pick([2, 4, 8, 16]);
    const s = (x) => (Math.round(x * 100) / 100).toString();
    const limit = rng.chance(0.3);
    const right = limit ? 1 / (1 - f) : 1 / (1 - f + f / p);
    return {
      text: `${Math.round(f * 100)}% of a program can run in parallel, and the rest is sequential. ${limit ? 'What is the largest speedup possible, however many processors there are?' : `What is the maximum speedup with **${p}** processors?`}`,
      ...choices(rng, s(right), [
        {text: limit ? 'There is no limit' : s(p), why: 'The sequential part does not get any faster, and it sets a limit.'},
        {text: limit ? s(1 / f) : s(f * p), why: limit ? 'The limit depends on the **sequential** part, not on the parallel one.' : 'You cannot multiply the speedup by the fraction: the times are what is added.'},
        {text: limit ? s(100 * f) : s(1 / (1 - f)), why: limit ? '' : 'That is the limit with infinite processors.'},
        {text: limit ? s(10 * f) : s(1 / (f + (1 - f) / p)), why: limit ? '' : 'You have exchanged the parallel part and the sequential one.'},
        {text: s(right + 1), why: ''}, {text: s(right * 2), why: ''}, {text: s(right / 2 + 0.25), why: ''},
      ]),
      explanation: limit
        ? `With infinite processors, the parallel part takes no time, and the sequential ${Math.round((1 - f) * 100)}% remains: 1 / ${s(1 - f)} = ${s(right)}.`
        : `If the original time is 1, the new one is ${s(1 - f)} + ${f}/${p} = ${(1 - f + f / p).toFixed(3)}. The speedup is 1 divided by that: ${s(right)}.`,
      meta: {f, p, limit, right},
    };
  },
};

export const efficiency = {
  id: 'efficiency', topic: 'parallel', title: 'Speedup and efficiency', lesson: '/concepts/parallel-algorithms/parallel-performance#speedup-and-efficiency',
  make(rng) {
    const p = rng.pick([2, 4, 5, 8, 10]); const e = rng.pick([50, 60, 75, 80, 90]); const t = rng.pick([2, 3, 5, 10]);
    const sp = (p * e) / 100; const t1 = Math.round(sp * t * 100) / 100;
    return {
      text: `A program takes **${num(t1)} s** with one processor, and **${t} s** with **${p}**. What is its efficiency?`,
      ...choices(rng, `${e}%`, [
        {text: `${Math.round(sp * 100)}%`, why: 'That is the speedup. The efficiency divides it by the number of processors.'},
        {text: `${Math.round((t / t1) * 100)}%`, why: 'That is how much the time has been reduced to, not how well the processors are used.'},
        {text: `${100 - e}%`, why: 'That is the part that is wasted.'},
        {text: '100%', why: 'That would be a perfect speedup.'}, {text: `${e - 15}%`, why: ''}, {text: `${e + 5}%`, why: ''},
      ]),
      explanation: `The speedup is ${num(t1)} / ${t} = ${sp}. Divided by the ${p} processors: ${sp} / ${p} = ${e}%.`,
    };
  },
};
