/** Sums and minimums of a part of an array, recorded step by step for /visualizer: prefix sums, and the Fenwick and segment trees. */
const cells = (list, state = () => '') => list.map((t, i) => ({t: String(t), s: state(i)}));
const bin = (n) => n.toString(2);
const NAME = ['', 'first one', 'first two', 'first three'];
const first = (n) => (n === 0 ? 'nothing' : NAME[n] || `first ${n}`);

export function prefixSums({list, from, to}) {
  const frames = []; const prefix = [0];
  const frame = (text, a, p, rest) => frames.push({text, rows: [{name: 'Array', cells: cells(list, a)}, {name: 'Sums from the beginning', cells: cells(Array.from({length: list.length + 1}, (_, i) => prefix[i] ?? ''), p)}], at: {}, ...rest});
  const no = () => '';
  frame('Before the first element, the sum is 0.', no, (i) => (i === 0 ? 'key' : ''), {line: 'init'});
  list.forEach((x, i) => {
    prefix.push(prefix[i] + x);
    frame(`${prefix[i]} + ${x} = ${prefix[i + 1]}: the sum of the ${first(i + 1)}.`, (k) => (k === i ? 'compare' : ''), (k) => (k === i ? 'compare' : k === i + 1 ? 'key' : ''), {line: 'add', vars: {i}, ask: {q: `The last sum is ${prefix[i]}, and now comes ${x}. What is the next sum?`, number: prefix[i + 1]}});
  });
  const inside = (i) => (i >= from && i <= to ? 'key' : ''); const total = prefix[to + 1] - prefix[from];
  frame(`Now, any question. How much do the positions from ${from} to ${to} add up to?`, inside, no, {line: 'ask', band: [from, to]});
  frame(`Everything up to ${to}, minus what comes before ${from}: ${prefix[to + 1]} − ${prefix[from]} = ${total}. One subtraction, however long the part is.`, inside, (i) => (i === to + 1 ? 'sorted' : i === from ? 'wrong' : ''), {line: 'answer', band: [from, to], result: total, ask: {q: `Up to position ${to} there are ${prefix[to + 1]}, and before position ${from}, ${prefix[from]}. How much does the part add up to?`, number: total}});
  return frames;
}

export function fenwick({list, first: count, change, amount = 10}) {
  const n = list.length; const values = [...list]; const tree = Array(n + 1).fill(0); const frames = [];
  const last = (i) => i & -i;
  values.forEach((x, k) => { for (let i = k + 1; i <= n; i += last(i)) tree[i] += x; });
  // each position of the tree has a group that finishes in it
  const frame = (text, group, t, rest = {}) => frames.push({text, rows: [{name: 'Values', from: 1, cells: cells(values, (i) => group(i + 1))}, {name: 'Tree: each position adds up a group', from: 1, cells: cells(tree.slice(1), (i) => t(i + 1))}], at: {}, ...rest});
  const no = () => '';
  frame('Each position of the tree has the sum of a group of values that finishes there. Odd positions have one value, and the even ones, more.', no, no, {line: 'init'});
  let total = 0; let i = count; const seen = [];
  while (i > 0) {
    const size = last(i); const before = total; const at = i; total += tree[i]; seen.push(i);
    frame(`Position ${at}, ${bin(at)} in binary: its group has ${size}. ${before} + ${tree[at]} = ${total}.${at - size ? ` ${at - size} are left.` : ''}`, (k) => (k > at - size && k <= at ? 'key' : k > at && k <= count ? 'sorted' : ''), (k) => (k === at ? 'key' : seen.includes(k) ? 'sorted' : ''), {line: 'sum', vars: {i: at, total}, ask: before || at !== count ? {q: `${at} are left to add up. In binary, ${at} is ${bin(at)}. How many values does its group have?`, number: size} : undefined});
    i -= size;
  }
  frame(`The ${first(count)} add up to ${total}, with ${seen.length} ${seen.length === 1 ? 'look' : 'looks'}.`, (k) => (k <= count ? 'sorted' : ''), (k) => (seen.includes(k) ? 'sorted' : ''), {line: 'total', sum: total});
  values[change - 1] += amount;
  frame(`Now add ${amount} to value ${change}. Which groups have it?`, (k) => (k === change ? 'swap' : ''), no, {line: 'change'});
  for (let j = change; j <= n; j += last(j)) {
    tree[j] += amount;
    frame(`Position ${j} has it: now, ${tree[j]}. ${j + last(j) <= n ? `The next one is ${j} + ${last(j)} = ${j + last(j)}.` : 'There are no more.'}`, (k) => (k === change ? 'swap' : k > j - last(j) && k <= j ? 'compare' : ''), (k) => (k === j ? 'swap' : ''), {line: 'add', vars: {i: j}});
  }
  frame('The tree is up to date, without calculating everything again.', no, no, {line: 'end', result: [...tree]});
  return frames;
}

export function segmentTree({list, from, to}) {
  const n = list.length; const tree = [...Array(n).fill(null), ...list]; const frames = []; let looked = 0;
  const shape = (state) => tree.map((v, i) => i).slice(1).map((i) => ({id: i, parent: i === 1 ? null : i >> 1, side: i % 2, label: tree[i] === null ? '?' : String(tree[i]), s: state(i) || '', box: i >= n}));
  const frame = (text, state, rest = {}) => frames.push({text, tree: shape(state), looked, rows: [{name: 'Values', cells: list.map((x, i) => ({t: String(x), s: rest.inside && i >= from && i <= to ? 'key' : ''}))}], at: {}, ...rest});
  frame('The values are the leaves. Each node above will have the smallest of its two children.', () => '', {line: 'init'});
  for (let i = n - 1; i > 0; i -= 1) {
    const [a, b] = [tree[2 * i], tree[2 * i + 1]]; tree[i] = Math.min(a, b);
    frame(`The smallest of ${a} and ${b} is ${tree[i]}.`, (k) => (k === i ? 'key' : k >> 1 === i ? 'compare' : ''), {line: 'build', ask: {q: `Two children with ${a} and ${b}. What does the parent have?`, number: tree[i]}});
  }
  let best = Infinity; let left = from + n; let right = to + n + 1; const taken = [];
  const range = (k) => (taken.includes(k) ? 'sorted' : k === left || k === right - 1 ? 'key' : '');
  frame(`What is the minimum from position ${from} to ${to}? Go up from both ends.`, range, {line: 'ask', inside: true});
  while (left < right) {
    if (left % 2 === 1) { best = Math.min(best, tree[left]); taken.push(left); looked += 1; const x = tree[left]; left += 1; frame(`The left end is a right child: its parent would also have values from outside. Take it on its own: ${x}. The best is ${best}.`, range, {line: 'left', inside: true, vars: {best}}); }
    if (right % 2 === 1) { right -= 1; best = Math.min(best, tree[right]); taken.push(right); looked += 1; const x = tree[right]; frame(`The right end is a left child: take it on its own: ${x}. The best is ${best}.`, range, {line: 'right', inside: true, vars: {best}}); }
    left >>= 1; right >>= 1;
    if (left < right) frame('Both ends go up one level.', range, {line: 'up', inside: true, vars: {best}});
  }
  frame(`The minimum from ${from} to ${to} is ${best}. ${looked === 1 ? 'One node was' : `${looked} nodes were`} enough, for ${to - from + 1} values.`, (k) => (taken.includes(k) ? 'sorted' : ''), {line: 'end', inside: true, result: best});
  return frames;
}

const numbers = (text, min, max, low = 0) => { const p = String(text || '').trim().split(/[\s,;]+/).filter(Boolean); return p.length >= min && p.length <= max && p.every((x) => /^\d{1,2}$/.test(x) && Number(x) >= low) ? p.map(Number) : null; };
const one = (text, low, high) => { const x = String(text ?? '').trim(); return /^\d{1,2}$/.test(x) && Number(x) >= low && Number(x) <= high ? Number(x) : null; };
const between = (l, a, b) => { if (!l) return null; const from = one(a, 0, l.length - 1); const to = one(b, 0, l.length - 1); return from !== null && to !== null && from <= to ? {list: l, from, to} : null; };
const RANGES = '/concepts/advanced-data-structures/fenwick-and-segment-trees';
export const PREFIX = {
  prefix: {name: 'Prefix sums', idea: 'Adds up once from the beginning. Then, the sum of any part is one subtraction.', lesson: '/concepts/brute-force/avoiding-repeated-work#prefix-sums-prepare-the-data-once', data: {list: [4, 2, 7, 1, 3, 5, 6], from: 2, to: 4}, run: prefixSums, read: (a, f, t) => between(numbers(a, 1, 14), f, t)},
};
export const RANGE_TREES = {
  fenwick: {name: 'Fenwick tree', idea: 'Sums from the beginning, with values that change: each position adds up a group, whose size is in its binary number.', lesson: `${RANGES}`, data: {list: [3, 1, 4, 1, 5, 9, 2, 6], first: 7, change: 5}, run: fenwick, read: (a, f, c) => { const list = numbers(a, 2, 16); const count = list && one(f, 1, list.length); const change = list && one(c, 1, list.length); return count && change ? {list, first: count, change} : null; }},
  segment: {name: 'Segment tree', idea: 'The minimum of any part of an array: each node knows that of its group, and a few nodes cover any part.', lesson: `${RANGES}`, data: {list: [3, 1, 4, 1, 5, 9, 2, 6], from: 2, to: 6}, run: segmentTree, read: (a, f, t) => between(numbers(a, 8, 8), f, t)},
};
