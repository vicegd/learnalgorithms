/** Questions on amortized cost, games, more dynamic programming, and chapters 14 to 17. */
import {choices, num, number, row} from './helpers.js';

const C = '/concepts/';

// -- Lessons added to the first chapters --------------------------------------

export const counterBits = {
  id: 'counter-bits', topic: 'analysis', title: 'The binary counter', lesson: `${C}analysis-of-algorithms/amortized-analysis`,
  make(rng) {
    const n = rng.int(9, 90);
    if (rng.chance(0.5)) {
      const bits = (n ^ (n + 1)).toString(2).length;
      return {
        text: `A binary counter goes from ${n} to ${n + 1}. How many of its bits change?`,
        ...number(bits),
        explanation: `${n} is ${n.toString(2)} in binary, and ${n + 1} is ${(n + 1).toString(2)}. The ones at the end become zeros, and the first zero becomes a one: ${bits}.`,
      };
    }
    let total = 0; const parts = [];
    for (let p = 1; p <= n; p *= 2) { total += Math.floor(n / p); parts.push(Math.floor(n / p)); }
    return {
      text: `A binary counter starts at 0, and we add one ${n} times. How many changes of a bit are there in total?`,
      ...number(total),
      explanation: `The last bit changes every time, the previous one every two times, the next one every four…: ${parts.join(' + ')} = ${total}. It is less than 2 · ${n} = ${2 * n}: less than 2 per operation, on average.`,
    };
  },
};

export function matrixOrder(d) {
  const left = d[0] * d[1] * d[2] + d[0] * d[2] * d[3];
  const right = d[1] * d[2] * d[3] + d[0] * d[1] * d[3];
  return {left, right};
}

export const matrixChainQuestion = {
  id: 'matrix-order', topic: 'dp', title: 'The order of the matrices', lesson: `${C}dynamic-programming/intervals-subsets-and-trees#intervals-multiplying-matrices`,
  make(rng) {
    for (;;) {
      const d = Array.from({length: 4}, () => rng.pick([2, 3, 4, 5, 6, 8, 10, 20]));
      const {left, right} = matrixOrder(d);
      if (left === right) continue;
      return {
        text: `A is ${d[0]} × ${d[1]}, B is ${d[1]} × ${d[2]} and C is ${d[2]} × ${d[3]}. How many products of numbers are needed, at least, to calculate A · B · C?`,
        ...number(Math.min(left, right)),
        explanation: `(A · B) · C needs ${d[0]}·${d[1]}·${d[2]} + ${d[0]}·${d[2]}·${d[3]} = ${num(left)}. A · (B · C) needs ${d[1]}·${d[2]}·${d[3]} + ${d[0]}·${d[1]}·${d[3]} = ${num(right)}.`,
      };
    }
  },
};

export const subsetBits = {
  id: 'subset-bits', topic: 'dp', title: 'A set in a number', lesson: `${C}dynamic-programming/intervals-subsets-and-trees#a-set-in-a-number`,
  make(rng) {
    const elements = rng.distinct(rng.int(2, 4), 0, 6).sort((a, b) => a - b);
    const value = elements.reduce((s, e) => s + 2 ** e, 0);
    const reversed = elements.map((e) => 6 - e).sort((a, b) => a - b);
    if (rng.chance(0.5)) {
      return {
        text: `A set is written as a number, in which bit 0 is the last one. Which number is the set of the elements **${row(elements)}**?`,
        ...number(value),
        explanation: `Each element e adds 2^(e): ${elements.map((e) => 2 ** e).join(' + ')} = ${value}, which is ${value.toString(2)} in binary.`,
      };
    }
    return {
      text: `The number **${value}** represents a set, in which bit 0 is the last one. Which elements does it have?`,
      ...choices(rng, row(elements), [
        {text: row(elements.map((e) => e + 1)), why: 'The bits are counted from 0, not from 1.'},
        {text: row(reversed), why: 'The bits are counted from the right, not from the left.'},
        {text: row([...Array(7).keys()].filter((e) => !elements.includes(e))), why: 'Those are the bits that are 0.'},
        {text: row(elements.slice(1)), why: 'There is one bit left.'},
        {text: row([...new Set([...elements, elements.at(-1) + 1])]), why: 'There is one element too many.'},
      ]),
      explanation: `${value} is ${value.toString(2)} in binary. From right to left, the ones are at ${row(elements)}.`,
      mono: true,
    };
  },
};

/** Leaves that alpha-beta looks at, with the root choosing the maximum. */
export function alphaBetaLeaves(groups) {
  let alpha = -Infinity; let seen = 0;
  for (const g of groups) {
    let worst = Infinity;
    for (const v of g) { seen += 1; worst = Math.min(worst, v); if (worst <= alpha) break; }
    alpha = Math.max(alpha, worst);
  }
  return {value: alpha, seen};
}

export const minimaxTree = {
  id: 'minimax-tree', topic: 'backtracking', title: 'Your move, and your rival’s', lesson: `${C}backtracking/games-and-minimax`,
  make(rng) {
    const groups = Array.from({length: 3}, () => rng.distinct(3, 1, 20));
    const {value, seen} = alphaBetaLeaves(groups);
    const shown = groups.map((g) => `[${g.join(', ')}]`).join(' ');
    const cut = rng.chance(0.5);
    return {
      text: `You choose one of three moves, and then your rival chooses one of three answers. You want the largest number, and your rival, the smallest. The results are:\n**${shown}**\n${cut ? 'How many of the nine results does alpha-beta pruning look at, from left to right?' : 'Which result will you get if both play well?'}`,
      ...number(cut ? seen : value),
      explanation: cut
        ? `The first group is seen complete, and guarantees ${Math.min(...groups[0])}. In each of the others, it stops as soon as it finds a result that is not better than what is already guaranteed. In total, ${seen}.`
        : `The rival would leave the smallest one of each group: ${groups.map((g) => Math.min(...g)).join(', ')}. You choose the largest of them, ${value}.`,
    };
  },
};

// -- Chapter 14: large data and online decisions -------------------------------

export function cacheFailures(requests, places, lru) {
  const cache = []; let failures = 0;
  for (const x of requests) {
    const at = cache.indexOf(x);
    if (at === -1) { failures += 1; if (cache.length === places) cache.shift(); cache.push(x); } else if (lru) { cache.splice(at, 1); cache.push(x); }
  }
  return failures;
}

export const cacheQuestion = {
  id: 'cache-failures', topic: 'large', title: 'What the cache throws out', lesson: `${C}large-data-and-online-decisions/deciding-without-the-future#what-do-i-throw-out-of-the-cache`,
  make(rng) {
    const lru = rng.chance(0.6);
    const requests = ['A', 'B', ...Array.from({length: 7}, () => rng.pick(['A', 'B', 'C', 'D']))];
    const right = cacheFailures(requests, 3, lru); const other = cacheFailures(requests, 3, !lru);
    return {
      text: `A cache has 3 places and removes ${lru ? 'the element that has not been used for the longest time (**LRU**)' : 'the element that has been inside for the longest time (**FIFO**)'}. How many failures are there with these requests?\n**${row(requests)}**`,
      ...number(right),
      explanation: `Go through them one by one: the first appearance of each element is always a failure. ${lru ? 'With LRU, each use makes an element the most recent one.' : 'With FIFO, using an element again does not change its turn to leave.'} There are ${right} failures${right === other ? '' : ` (${other} with ${lru ? 'FIFO' : 'LRU'})`}.`,
    };
  },
};

export function misraGries(stream, k) {
  let counters = new Map();
  for (const x of stream) {
    if (counters.has(x) || counters.size < k - 1) counters.set(x, (counters.get(x) || 0) + 1);
    else counters = new Map([...counters].filter(([, c]) => c > 1).map(([y, c]) => [y, c - 1]));
  }
  return counters;
}

export const frequentQuestion = {
  id: 'frequent', topic: 'large', title: 'The most frequent ones', lesson: `${C}large-data-and-online-decisions/data-that-passes-once#the-most-frequent-ones`,
  make(rng) {
    for (;;) {
      const stream = Array.from({length: 8}, () => rng.pick(['a', 'a', 'b', 'c', 'd']));
      const show = (m) => (m.size ? [...m].sort().map(([x, c]) => `${x}: ${c}`).join(', ') : 'none');
      const right = show(misraGries(stream, 3));
      const real = new Map(); for (const x of stream) real.set(x, (real.get(x) || 0) + 1);
      const top = new Map([...real].sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1)).slice(0, 2));
      const wrong = [
        {text: show(top), why: 'Those are the real numbers of appearances. This algorithm loses some of them when it subtracts.'},
        {text: show(misraGries(stream, 4)), why: 'That would be with three counters.'},
        {text: show(misraGries(stream, 2)), why: 'That would be with a single counter.'},
        {text: show(misraGries(stream.slice(0, -1), 3)), why: 'The last element is missing.'},
        {text: show(misraGries(stream.slice(0, -2), 3)), why: 'The last two elements are missing.'},
      ];
      if (new Set([right, ...wrong.map((w) => w.text)]).size < 4) continue;
      return {
        text: `Misra–Gries goes through this stream with **two** counters: **${row(stream)}**\nWhich counters are left at the end?`,
        ...choices(rng, right, wrong),
        explanation: 'If the element has a counter, add one. If not, and there is a free counter, use it. If there is none, subtract one from both, and the ones that reach 0 become free.',
        mono: true,
      };
    }
  },
};

export const externalSort = {
  id: 'external-sort', topic: 'large', title: 'Sorting a file that does not fit', lesson: `${C}large-data-and-online-decisions/data-that-does-not-fit#sorting-a-file-that-does-not-fit`,
  make(rng) {
    const memory = rng.pick([2, 4, 8, 16, 32]); const runs = rng.int(5, 40);
    const file = memory * runs - (rng.chance(0.5) ? 0 : rng.int(1, memory - 1));
    if (rng.chance(0.5)) {
      return {
        text: `We sort a file of ${file} GB with ${memory} GB of memory, with external sorting. How many sorted runs are created?`,
        ...number(runs), explanation: `Each run is what fits in memory: ${file} / ${memory}, rounded up, is ${runs}.`,
      };
    }
    return {
      text: `We sort a file of ${file} GB with ${memory} GB of memory, with external sorting and a single merge. How many GB are read and written in total?`,
      ...number(4 * file), explanation: `Everything is read and written twice: once to create the runs, and once to merge them. 4 · ${file} = ${4 * file}.`,
    };
  },
};

// -- Chapter 15: advanced data structures --------------------------------------

export function fenwickPath(i, n) {
  const read = []; const changed = [];
  for (let k = i; k > 0; k -= k & -k) read.push(k);
  for (let k = i; k <= n; k += k & -k) changed.push(k);
  return {read, changed};
}

export const fenwickQuestion = {
  id: 'fenwick', topic: 'advanced', title: 'The positions of a Fenwick tree', lesson: `${C}advanced-data-structures/fenwick-and-segment-trees#the-fenwick-tree`,
  make(rng) {
    const n = 16; const i = rng.pick([3, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15]);
    const {read, changed} = fenwickPath(i, n); const sum = rng.chance(0.5);
    const halves = []; for (let k = i; k > 0; k = Math.floor(k / 2)) halves.push(k);
    return {
      text: `A Fenwick tree has ${n} positions, from 1 to ${n}. ${sum ? `Which ones are read to calculate the sum of the first **${i}** values?` : `Which ones change when an amount is added to position **${i}**?`}`,
      ...choices(rng, row(sum ? read : changed), [
        {text: row(sum ? changed : read), why: sum ? 'Those are the ones that change when position ' + i + ' does: the last 1 is added.' : 'Those are the ones read to calculate a sum: the last 1 is removed.'},
        {text: row(halves), why: 'That is going up in a heap. Here the last 1 of the number is what matters.'},
        {text: row(sum ? Array.from({length: Math.min(i, 5)}, (_, k) => i - k) : [i, i + 1, i + 2].filter((x) => x <= n)), why: 'Going one by one would be linear. Each position has the sum of a whole group.'},
        {text: row([i]), why: 'One position is not enough.'},
        {text: row([i, n]), why: ''},
      ]),
      explanation: `${i} is ${i.toString(2)} in binary. ${sum ? 'Remove the last 1 again and again' : 'Add the last 1 again and again'}: ${row(sum ? read : changed)}.`,
      mono: true,
    };
  },
};

export const bTreeSplit = {
  id: 'b-tree-split', topic: 'advanced', title: 'A full node of a B-tree', lesson: `${C}advanced-data-structures/b-trees-and-indexes#growing-from-the-root`,
  make(rng) {
    const keys = rng.distinct(5, 1, 99); const added = keys.pop();
    const all = [...keys, added].sort((a, b) => a - b); keys.sort((a, b) => a - b);
    if (rng.chance(0.6)) {
      return {
        text: `In a B-tree with at most 4 keys per node, this leaf is full: **${row(keys)}**. We add **${added}**. Which key goes up to the parent?`,
        ...number(all[2]),
        explanation: `With the new key it would have 5: ${row(all)}. It splits, and the one in the middle, ${all[2]}, goes up. ${row(all.slice(0, 2))} stay on the left, and ${row(all.slice(3))} go to a new node.`,
      };
    }
    const m = rng.pick([9, 49, 99]); const levels = rng.int(2, 3);
    const total = (m + 1) ** levels - 1;
    return {
      text: `Each node of a B-tree has at most ${m} keys. How many keys fit, at most, in ${levels} levels?`,
      ...number(total),
      explanation: `Each node has up to ${m + 1} children, so the levels have ${Array.from({length: levels}, (_, k) => num((m + 1) ** k)).join(' + ')} nodes, with ${m} keys each: ${num(total)}, which is ${m + 1}^(${levels}) − 1.`,
    };
  },
};

const WORDS = ['car', 'card', 'care', 'cat', 'can', 'cane', 'do', 'dog', 'dot', 'tea', 'ten', 'team', 'to', 'top', 'sea', 'seat', 'set', 'sun'];
export function trieNodes(words) {
  const nodes = new Set();
  for (const w of words) for (let i = 1; i <= w.length; i += 1) nodes.add(w.slice(0, i));
  return nodes.size;
}

export const trieQuestion = {
  id: 'trie-nodes', topic: 'advanced', title: 'The nodes of a trie', lesson: `${C}advanced-data-structures/tries`,
  make(rng) {
    const words = rng.shuffle(WORDS).slice(0, rng.int(4, 6));
    const letters = words.join('').length; const nodes = trieNodes(words);
    return {
      text: `How many nodes, without counting the root, does the trie of these words have?\n**${words.join(', ')}**`,
      ...number(nodes),
      explanation: `The words have ${letters} letters in total, but the ones that begin in the same way share the path. There is one node for each different beginning: ${nodes}.`,
    };
  },
};

// -- Chapter 16: graphs, text and geometry --------------------------------------

export function strongComponents(n, edges) {
  const reach = Array.from({length: n}, (_, i) => Array.from({length: n}, (__, j) => i === j));
  for (const [a, b] of edges) reach[a][b] = true;
  for (let k = 0; k < n; k += 1) for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) if (reach[i][k] && reach[k][j]) reach[i][j] = true;
  return new Set(reach.map((r, i) => r.findIndex((x, j) => x && reach[j][i]))).size;
}

export const componentsQuestion = {
  id: 'strong-components', topic: 'further', title: 'Who can go and come back', lesson: `${C}graphs-text-and-geometry/strongly-connected-components`,
  make(rng) {
    const n = 6; const seen = new Set();
    while (seen.size < 7) { const [a, b] = rng.distinct(2, 0, n - 1); seen.add(`${a}-${b}`); }
    const edges = [...seen].map((e) => e.split('-').map(Number)).sort((p, q) => p[0] - q[0] || p[1] - q[1]);
    const count = strongComponents(n, edges);
    return {
      text: `A directed graph has the nodes 0 to ${n - 1} and these edges: ${edges.map(([a, b]) => `${a} → ${b}`).join(', ')}. How many strongly connected components does it have?`,
      ...number(count),
      explanation: `Two nodes are in the same component only if there is a path from each one to the other. ${count === n ? 'There are no cycles, so each node is on its own.' : 'The nodes of a cycle are together, and each of the others is on its own.'} In total, ${count}.`,
    };
  },
};

export function borders(p) {
  const b = Array(p.length).fill(0);
  for (let i = 1, m = 0; i < p.length; i += 1) { while (m && p[i] !== p[m]) m = b[m - 1]; if (p[i] === p[m]) m += 1; b[i] = m; }
  return b;
}

export const bordersQuestion = {
  id: 'kmp-borders', topic: 'further', title: 'The borders of a pattern', lesson: `${C}graphs-text-and-geometry/searching-in-text#do-not-forget-what-you-have-seen`,
  make(rng) {
    for (;;) {
      const p = Array.from({length: 7}, () => rng.pick(['a', 'a', 'b'])).join('').replace(/b$/, () => rng.pick(['b', 'c']));
      const b = borders(p);
      if (Math.max(...b) < 2) continue;
      const reset = []; { let m = 0; reset.push(0); for (let i = 1; i < p.length; i += 1) { m = p[i] === p[m] ? m + 1 : 0; reset.push(m); } }
      const wrong = [
        {text: row(reset), why: 'When a letter does not match, it has to try with a **shorter** border, not go straight back to 0.'},
        {text: row(b.map((x, i) => (i ? x + 1 : x))), why: 'Those would be positions counted from 1, not lengths.'},
        {text: row([...p].map((c, i) => [...p.slice(0, i)].filter((d) => d === c).length)), why: 'That is how many times each letter has already appeared.'},
        {text: row([0, ...b.slice(0, -1)]), why: 'It is moved one position.'},
        {text: row([...b].reverse()), why: ''},
      ];
      if (new Set([row(b), ...wrong.map((w) => w.text)]).size < 4) continue;
      return {
        text: `For each beginning of the pattern **${p}**, how long is its longest border (a beginning that is also its end, without being all of it)?`,
        ...choices(rng, row(b), wrong),
        explanation: `The largest one is ${Math.max(...b)}: ${p.slice(0, b.indexOf(Math.max(...b)) + 1)} begins and ends with ${p.slice(0, Math.max(...b))}.`,
        mono: true,
      };
    }
  },
};

export function maxFlow(n, edges, s, t) {
  const free = Array.from({length: n}, () => Array(n).fill(0));
  for (const [a, b, c] of edges) free[a][b] += c;
  let total = 0;
  for (;;) {
    const from = Array(n).fill(-1); from[s] = s; const queue = [s];
    for (const u of queue) for (let v = 0; v < n; v += 1) if (from[v] === -1 && free[u][v] > 0) { from[v] = u; queue.push(v); }
    if (from[t] === -1) return total;
    let f = Infinity; for (let v = t; v !== s; v = from[v]) f = Math.min(f, free[from[v]][v]);
    for (let v = t; v !== s; v = from[v]) { free[from[v]][v] -= f; free[v][from[v]] += f; }
    total += f;
  }
}

export const flowQuestion = {
  id: 'max-flow', topic: 'further', title: 'How much arrives', lesson: `${C}graphs-text-and-geometry/maximum-flow`,
  make(rng) {
    const names = ['S', 'A', 'B', 'T'];
    const c = () => rng.int(1, 9);
    const edges = [[0, 1, c()], [0, 2, c()], [1, 2, c()], [1, 3, c()], [2, 3, c()]];
    const v = maxFlow(4, edges, 0, 3); const cap = edges.map((e) => e[2]);
    const cuts = [['S', cap[0] + cap[1]], ['S and A', cap[1] + cap[2] + cap[3]], ['S and B', cap[0] + cap[4]], ['S, A and B', cap[3] + cap[4]]];
    return {
      text: `These are the pipes of a network and how much fits in each one: ${edges.map(([a, b, x]) => `${names[a]} → ${names[b]} (${x})`).join(', ')}. What is the maximum flow from S to T?`,
      ...number(v),
      explanation: `The bottleneck is the minimum cut. Leaving ${cuts.find(([, x]) => x === v)[0]} on one side and the rest on the other, the pipes that cross forwards add up to ${v}, and there is a way of filling them.`,
      meta: {cuts: cuts.map(([, x]) => x)},
    };
  },
};

export const turnQuestion = {
  id: 'which-turn', topic: 'further', title: 'Left or right?', lesson: `${C}graphs-text-and-geometry/points-in-the-plane#left-or-right`,
  make(rng) {
    const p = () => [rng.int(0, 9), rng.int(0, 9)];
    for (;;) {
      const [a, b, c] = [p(), p(), p()];
      if (row(a) === row(b) || row(b) === row(c) || row(a) === row(c)) continue;
      const x = (b[0] - a[0]) * (c[1] - a[1]); const y = (b[1] - a[1]) * (c[0] - a[0]); const t = x - y;
      if (Math.abs(t) > 60) continue;
      const at = (q) => `(${q[0]}, ${q[1]})`;
      return {
        text: `You go from A = ${at(a)} to B = ${at(b)}, and then to C = ${at(c)}. Calculate turn(A, B, C) = (B_(x) − A_(x))(C_(y) − A_(y)) − (B_(y) − A_(y))(C_(x) − A_(x)).`,
        ...number(t),
        explanation: `${x < 0 ? `(${x})` : x} − ${y < 0 ? `(${y})` : y} = ${t}. ${t > 0 ? 'It is positive: you turn **left**.' : t < 0 ? 'It is negative: you turn **right**.' : 'It is zero: the three points are on a line.'}`,
      };
    }
  },
};

// -- Chapter 17: randomness and approximation --------------------------------------

export const repetitions = {
  id: 'repetitions', topic: 'random', title: 'How many times?', lesson: `${C}randomness-and-approximation/randomized-algorithms#making-the-error-small`,
  make(rng) {
    const p = rng.pick([2, 3, 4, 5, 10]); const [limit, name] = rng.pick([[100, 'one in 100'], [1000, 'one in 1,000'], [10000, 'one in 10,000'], [1000000, 'one in a million']]);
    let k = 0; let v = 1; while (v <= limit) { v *= p; k += 1; }
    const said = rng.pick([['a number is prime', '“yes”'], ['two texts are equal', '“yes”'], ['a multiplication is right', '“yes”']]);
    return {
      text: `A Monte Carlo algorithm says whether ${said[0]}. It is only wrong when it says ${said[1]}, with a probability of at most 1/${p}. How many independent repetitions are needed for the error to be **below** ${name}?`,
      ...number(k),
      explanation: `The error is multiplied by 1/${p} each time. ${p}^(${k - 1}) = ${num(p ** (k - 1))} is not enough, and ${p}^(${k}) = ${num(p ** k)} is.`,
    };
  },
};

export function share(tasks, machines) {
  const load = Array(machines).fill(0);
  for (const t of tasks) load[load.indexOf(Math.min(...load))] += t;
  return Math.max(...load);
}

export const shareWork = {
  id: 'share-work', topic: 'random', title: 'Sharing the work', lesson: `${C}randomness-and-approximation/approximation-algorithms#sharing-the-work`,
  make(rng) {
    const machines = rng.int(2, 3); const tasks = Array.from({length: rng.int(5, 7)}, () => rng.int(1, 9));
    const v = share(tasks, machines); const total = tasks.reduce((a, b) => a + b, 0);
    if (rng.chance(0.65)) {
      return {
        text: `There are ${machines} machines. Each task goes, in this order, to the machine with the least work (the first one, if they are equal): **${row(tasks)}**. When does the last machine finish?`,
        ...number(v),
        explanation: `It finishes at ${v}. The work adds up to ${total}, so nobody can finish before ${Math.max(Math.ceil(total / machines), ...tasks)}: this solution is at most ${Math.round(100 * (v / Math.max(Math.ceil(total / machines), ...tasks) - 1))}% worse than the best.`,
      };
    }
    const bound = Math.max(Math.ceil(total / machines), ...tasks);
    return {
      text: `There are ${machines} machines and tasks that last **${row(tasks)}**, in whole hours, which cannot be divided. Without looking for the best distribution, what is the largest lower bound that we can give with the longest task and the total?`,
      ...number(bound),
      explanation: `The longest task lasts ${Math.max(...tasks)}, and sharing the ${total} hours among ${machines} machines gives ${total}/${machines}, rounded up, ${Math.ceil(total / machines)}. The larger of the two is ${bound}.`,
    };
  },
};

export const twoOptChange = {
  id: 'two-opt', topic: 'random', title: 'A change with 2-opt', lesson: `${C}randomness-and-approximation/local-search#2-opt-removing-the-crossings-of-a-route`,
  make(rng) {
    const tour = rng.shuffle(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
    const i = rng.int(0, 2); const j = rng.int(i + 2, 5);
    const right = [...tour.slice(0, i + 1), ...tour.slice(i + 1, j + 1).reverse(), ...tour.slice(j + 1)];
    const swap = [...tour]; [swap[i + 1], swap[j]] = [swap[j], swap[i + 1]];
    const swap2 = [...tour]; [swap2[i], swap2[j]] = [swap2[j], swap2[i]];
    return {
      text: `The tour is **${row(tour)}**, and back to the start. 2-opt removes the edges ${tour[i]}–${tour[i + 1]} and ${tour[j]}–${tour[j + 1]}, and joins the pieces in the other possible way. What is the new tour?`,
      ...choices(rng, row(right), [
        {text: row([...tour.slice(0, i), ...tour.slice(i, j + 1).reverse(), ...tour.slice(j + 1)]), why: `${tour[i]} is before the first edge removed, so it does not move.`},
        {text: row([...tour.slice(0, i + 1), ...tour.slice(i + 1, j + 2).reverse(), ...tour.slice(j + 2)]), why: `${tour[j + 1]} is after the second edge removed, so it does not move.`},
        {text: row(swap2), why: 'Exchanging two cities changes four edges, not two.'},
        {text: row(swap), why: 'Exchanging two cities changes four edges, not two.'},
        {text: row([...tour].reverse()), why: 'It is the same tour, in the opposite direction.'},
      ].filter((w) => w.text !== row(right))),
      explanation: `The section between both edges, ${row(tour.slice(i + 1, j + 1))}, is reversed. The new edges are ${tour[i]}–${tour[j]} and ${tour[i + 1]}–${tour[j + 1]}.`,
      mono: true,
    };
  },
};
