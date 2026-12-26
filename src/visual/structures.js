/**
 * Data structures, recorded step by step for /visualizer: a hash table with lists,
 * a search tree, an AVL tree and disjoint sets.
 *
 * Frame of a tree: {text, tree: [{id, parent, side, label, sub, s}], line, vars, ask}.
 * `side` (0 left, 1 right) only in binary trees. src/visual/layout.js places them.
 */
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const MAX_ELEMENTS = 15;

// -- Hash table -------------------------------------------------------------------

export function hashTable({list, value}) {
  const frames = []; let table = Array.from({length: 7}, () => []); let size = 0;
  const frame = (text, marks = {}, rest = {}) => frames.push({text, table: table.map((l, i) => ({s: i === marks.at ? 'key' : '', items: l.map((t) => ({t, s: t === marks.on ? marks.s : i === marks.at && marks.all ? 'compare' : ''}))})), vars: {size, positions: table.length}, ...rest});
  frame('The table has 7 positions, and each one has a list. At the beginning, they are empty.', {}, {line: 'init'});
  const grow = () => {
    const old = table.flat();
    table = Array.from({length: 2 * table.length + 1}, () => []);
    old.forEach((x) => table[x % table.length].push(x));
    frame(`There are as many elements as positions: grow to ${table.length} positions. Each element goes to its new place, x mod ${table.length}.`, {}, {line: 'grow', grown: true});
  };
  for (const x of list) {
    const m = table.length; const p = x % m;
    frame(`Add ${x}: ${x} mod ${m} = ${p}. It goes to position ${p}.`, {at: p}, {line: 'place', ask: {q: `The table has ${m} positions. Where does ${x} go?`, number: p}});
    if (table[p].includes(x)) { frame(`${x} is already in the list. A set has no repetitions, so nothing changes.`, {at: p, on: x, s: 'wrong'}, {line: 'there'}); continue; }
    if (size === m) grow();
    const q = x % table.length; const others = table[q].length;
    table[q].push(x); size += 1;
    frame(others ? `Position ${q} already has ${plural(others, 'element')}: a collision. ${x} goes to the end of the list.` : `The list of position ${q} is empty: ${x} is the first one.`, {at: q, on: x, s: 'sorted'}, {line: 'put'});
  }
  if (value !== null && value !== undefined) {
    const p = value % table.length; const l = table[p]; const there = l.includes(value);
    frame(`Look for ${value}: ${value} mod ${table.length} = ${p}. If it is in the table, it is in position ${p}.`, {at: p}, {line: 'look', ask: {q: `Look for ${value}, with ${table.length} positions. Which one do we go to?`, number: p}});
    frame(there ? `It is in the list. We have looked at ${plural(l.indexOf(value) + 1, 'element')}, and not at the ${size} of the table.` : `It is not in that list${l.length ? '' : ', which is empty'}, so it is not in the table. The other positions do not matter.`, {at: p, on: value, s: 'sorted', all: !there}, {line: 'answer', result: there});
  }
  return frames;
}

// -- Trees --------------------------------------------------------------------------

/** A binary tree {value, left, right, height} as a list for the picture. `state(node)` gives its color. */
const listOf = (root, state, sub) => {
  const out = [];
  const go = (n, parent, side) => { if (!n) return; out.push({id: n.value, parent, side, label: String(n.value), sub: sub?.(n), s: state(n) || ''}); go(n.left, n.value, 0); go(n.right, n.value, 1); };
  go(root, null);
  return out;
};
const heightOf = (n) => (n ? 1 + Math.max(heightOf(n.left), heightOf(n.right)) : -1);

export function searchTree({list, value}) {
  const frames = []; let root = null; let comparisons = 0;
  const frame = (text, marks = {}, rest = {}) => frames.push({text, tree: listOf(root, (n) => marks[n.value]), comparisons, vars: {height: heightOf(root)}, ...rest});
  // goes down from the root, and returns the last node and the side where the value should be
  const down = (x, line) => {
    let node = root; let parent = null; let side = 0; const path = {};
    while (node) {
      comparisons += 1;
      if (x === node.value) return {node};
      side = x < node.value ? 0 : 1;
      frame(`${x} is ${side ? 'larger' : 'smaller'} than ${node.value}: go to the ${side ? 'right' : 'left'}.`, {...path, [node.value]: 'key'}, {line, ...(side && line === 'down' ? {code: 'downRight'} : {}), ask: {q: `Compare ${x} with ${node.value}. Where do we go?`, options: ['Left', 'Right'], answer: side ? 'Right' : 'Left'}});
      path[node.value] = 'compare'; parent = node; node = side ? node.right : node.left;
    }
    return {parent, side, path};
  };
  frame('The tree is empty.', {}, {line: 'init'});
  for (const x of list) {
    if (!root) { root = {value: x}; frame(`${x} is the first one: it is the root.`, {[x]: 'sorted'}, {line: 'put', added: true}); continue; }
    const {node, parent, side, path} = down(x, 'down');
    if (node) { frame(`${x} is already in the tree: nothing changes.`, {[x]: 'wrong'}, {line: 'there'}); continue; }
    parent[side ? 'right' : 'left'] = {value: x};
    frame(`There is nobody there, so that is its place: ${x} hangs from ${parent.value}.`, {...path, [x]: 'sorted'}, {line: 'put', added: true});
  }
  if (value !== null && value !== undefined) {
    const before = comparisons;
    const {node, path} = down(value, 'look');
    if (node) frame(`${value} is here: found with ${plural(comparisons - before, 'comparison')}. The tree has ${plural(new Set(list).size, 'element')}.`, {[value]: 'sorted'}, {line: 'yes', result: true});
    else frame(`There is nobody there, so ${value} is not in the tree. It took ${plural(comparisons - before, 'comparison')}.`, path, {line: 'no', result: false});
  }
  return frames;
}

/** A heap in an array: adds `value`, and then removes the smallest. The nodes keep their id while they move. */
export function priorityQueue({list, value}) {
  const frames = []; let id = 0; const heap = []; let exchanges = 0;
  const up = (i, on) => { while (i > 0 && heap[i].v < heap[(i - 1) >> 1].v) { const p = (i - 1) >> 1; [heap[i], heap[p]] = [heap[p], heap[i]]; i = p; on?.(i); } return i; };
  for (const v of list) { heap.push({id: id += 1, v}); up(heap.length - 1); } // the one of the beginning, without showing it
  const frame = (text, marks = {}, rest = {}) => frames.push({text, exchanges, vars: {size: heap.length}, at: {}, ...rest,
    tree: heap.map((x, i) => ({id: x.id, parent: i ? heap[(i - 1) >> 1].id : null, side: i % 2 ? 0 : 1, label: String(x.v), s: marks[i] || ''})), rows: [{name: 'The same heap, in an array', cells: heap.map((x, i) => ({t: String(x.v), s: marks[i] || ''}))}]});
  frame('A heap: each node is not larger than its children. The smallest is always at the root.', {}, {line: 'init'});
  heap.push({id: id += 1, v: value}); let i = heap.length - 1;
  frame(`Add ${value}: it goes to the first free place, at the end.`, {[i]: 'sorted'}, {line: 'add', op: true});
  while (i > 0) {
    const p = (i - 1) >> 1; const goes = heap[i].v < heap[p].v; const [x, y] = [heap[i].v, heap[p].v];
    const ask = {q: `${x} is under ${y}. Do we exchange them?`, options: ['Yes', 'No'], answer: goes ? 'Yes' : 'No'};
    if (!goes) { frame(`${x} is not smaller than its parent, ${y}: it is in its place.`, {[i]: 'sorted', [p]: 'compare'}, {line: 'stay', ask}); break; }
    [heap[i], heap[p]] = [heap[p], heap[i]]; exchanges += 1;
    frame(`${x} is smaller than its parent, ${y}: it goes up.`, {[p]: 'swap', [i]: 'compare'}, {line: 'up', ask}); i = p;
  }
  const smallest = heap[0].v; const last = heap.pop();
  frame(`Now remove the smallest, ${smallest}.${heap.length ? ` To keep the shape, the last one, ${last.v}, will go to the root.` : ''}`, {0: 'wrong'}, {line: 'remove', op: true});
  if (heap.length) {
    heap[0] = last; i = 0;
    frame(`${last.v} is at the root.`, {0: 'key'}, {line: 'root'});
    for (;;) {
      const [l, r] = [2 * i + 1, 2 * i + 2]; if (l >= heap.length) break;
      const child = r < heap.length && heap[r].v < heap[l].v ? r : l; const goes = heap[child].v < heap[i].v; const [x, y] = [heap[i].v, heap[child].v];
      const kids = r < heap.length && heap[l].v !== heap[r].v ? {q: `${x} has two children, ${heap[l].v} and ${heap[r].v}. What happens?`, options: [`${heap[l].v} goes up`, `${heap[r].v} goes up`, 'Nothing'], answer: goes ? `${y} goes up` : 'Nothing'} : undefined;
      if (!goes) { frame(`${x} is not larger than its smaller child, ${y}: it is in its place.`, {[i]: 'sorted', [child]: 'compare'}, {line: 'fits', ask: kids}); break; }
      [heap[i], heap[child]] = [heap[child], heap[i]]; exchanges += 1;
      frame(`${x} is larger than its smaller child, ${y}: it goes down.`, {[child]: 'swap', [i]: 'compare'}, {line: 'down', ask: kids}); i = child;
    }
  }
  frame(`It is a heap again. Each operation has followed only one path, of at most ${Math.floor(Math.log2(list.length + 1))} steps.`, {}, {line: 'end', result: heap.map((x) => x.v)});
  return frames;
}

export function avlTree({list}) {
  const frames = []; let root = null; let rotations = 0; let current = null;
  const height = (n) => (n ? n.height : -1);
  const update = (n) => { n.height = 1 + Math.max(height(n.left), height(n.right)); };
  const frame = (text, marks = {}, rest = {}) => frames.push({text, tree: listOf(root, (n) => marks[n.value], (n) => `h ${n.height}`), rotations, vars: current === null ? {} : {adding: current}, ...rest});
  // the path from the root to the place of x: [{node, side}]
  const hang = (path, i, n) => { if (i === 0) root = n; else path[i - 1].node[path[i - 1].side ? 'right' : 'left'] = n; };
  const right = (n) => { const up = n.left; n.left = up.right; up.right = n; update(n); update(up); rotations += 1; return up; };
  const left = (n) => { const up = n.right; n.right = up.left; up.left = n; update(n); update(up); rotations += 1; return up; };
  frame('The tree is empty. Under each node we will write its height.', {}, {line: 'init'});
  for (const x of list) {
    current = x;
    const path = []; let n = root; let there = false;
    while (n) { if (n.value === x) { there = true; break; } const side = x < n.value ? 0 : 1; path.push({node: n, side}); n = side ? n.right : n.left; }
    if (there) { frame(`${x} is already in the tree: nothing changes.`, {[x]: 'wrong'}, {line: 'there'}); continue; }
    const marks = Object.fromEntries(path.map((p) => [p.node.value, 'compare']));
    hang(path, path.length, {value: x, height: 0});
    frame(path.length ? `Add ${x}, as in any search tree: it hangs from ${path.at(-1).node.value}.` : `${x} is the root.`, {...marks, [x]: 'sorted'}, {line: 'put', added: true});
    for (let i = path.length - 1; i >= 0; i -= 1) {
      const {node} = path[i]; update(node);
      const l = height(node.left); const r = height(node.right); const bad = Math.abs(l - r) > 1;
      const ask = {q: `Under ${node.value}: height ${l} on the left, and ${r} on the right. Is it balanced?`, options: ['Yes', 'No'], answer: bad ? 'No' : 'Yes'};
      if (!bad) { frame(`Back in ${node.value}: height ${l} on the left, and ${r} on the right. It is balanced.`, {[node.value]: 'key'}, {line: 'check', ask}); continue; }
      frame(`${node.value} is too tall on the ${l > r ? 'left' : 'right'}: height ${l} on the left, and ${r} on the right (−1 is an empty side).`, {[node.value]: 'wrong'}, {line: 'check', ask});
      const side = l > r ? 'left' : 'right'; const child = node[side];
      const middle = side === 'left' ? height(child.left) < height(child.right) : height(child.right) < height(child.left);
      if (middle) {
        node[side] = side === 'left' ? left(child) : right(child);
        frame(`The tall part is in the middle, so first we rotate ${child.value} to the ${side}.`, {[node.value]: 'wrong', [child.value]: 'swap', [node[side].value]: 'swap'}, {line: 'double', ...(side === 'left' ? {code: 'doubleRight'} : {})});
      }
      const up = side === 'left' ? right(node) : left(node);
      hang(path, i, up);
      frame(`Rotate ${node.value} to the ${side === 'left' ? 'right' : 'left'}: ${up.value} goes up to its place.`, {[up.value]: 'sorted', [node.value]: 'swap'}, {line: 'rotate', ...(side === 'left' ? {code: 'rotateRight'} : {}), rotated: true});
    }
  }
  current = null;
  frame(`${plural(new Set(list).size, 'element')}, and height ${height(root)}, with ${plural(rotations, 'rotation')}.`, {}, {line: 'end', result: height(root)});
  return frames;
}

export function disjointSets({n, pairs}) {
  const frames = []; const parent = Array.from({length: n}, (_, i) => i); const size = Array(n).fill(1); let steps = 0;
  const groups = () => parent.filter((p, i) => p === i).length;
  const frame = (text, marks = {}, rest = {}) => frames.push({
    text, tree: parent.map((p, i) => ({id: i, parent: p === i ? null : p, label: String(i), sub: p === i ? `size ${size[i]}` : undefined, s: marks[i] || ''})),
    rows: [{name: 'Parent of each element', cells: parent.map((p, i) => ({t: String(p), s: marks[i] || ''}))}], at: {}, steps, vars: {groups: groups()}, ...rest,
  });
  const find = (a, marks) => {
    let x = a;
    while (parent[x] !== x) {
      const before = parent[x]; parent[x] = parent[parent[x]]; steps += 1;
      frame(before === parent[x] ? `Go up from ${x} to ${parent[x]}.` : `Go up from ${x}. On the way, hang it from ${parent[x]}, the parent of its parent: it is closer to the root.`, {...marks, [x]: 'key', [parent[x]]: 'compare'}, {line: before === parent[x] ? 'up' : 'halve'});
      x = parent[x];
    }
    return x;
  };
  frame(`${n} elements, each one alone in its group. Each one is its own parent, so all of them are roots.`, {}, {line: 'init'});
  for (const [a, b] of pairs) {
    frame(`Join the groups of ${a} and ${b}. First, look for their roots.`, {[a]: 'key', [b]: 'key'}, {line: 'union', union: true});
    let ra = find(a, {[b]: 'key'}); let rb = find(b, {[ra]: 'swap'});
    const ask = {q: `The root of ${a} is ${ra}, and that of ${b} is ${rb}. Do we join them?`, options: ['Yes', 'No'], answer: ra === rb ? 'No' : 'Yes'};
    if (ra === rb) { frame(`Both have the same root, ${ra}: they were already in the same group.`, {[ra]: 'wrong'}, {line: 'same', ask}); continue; }
    if (size[ra] < size[rb]) [ra, rb] = [rb, ra];
    const sizes = [size[ra], size[rb]];
    parent[rb] = ra; size[ra] += size[rb];
    frame(sizes[0] === sizes[1] ? `The two groups have the same size: ${rb} hangs from ${ra}.` : `The smaller group hangs from the larger one: ${rb}, of size ${sizes[1]}, from ${ra}, of size ${sizes[0]}.`, {[ra]: 'sorted', [rb]: 'swap'}, {line: 'hang', ask});
  }
  frame(`${plural(groups(), 'group is', 'groups are')} left. Two elements are in the same group if they have the same root.`, {}, {line: 'end', result: groups()});
  return frames;
}

// -- What the reader writes ------------------------------------------------------------

const list = (text, max = MAX_ELEMENTS) => { const p = String(text || '').trim().split(/[\s,;]+/).filter(Boolean); return p.length && p.length <= max && p.every((x) => /^\d{1,2}$/.test(x)) ? p.map(Number) : null; };
const optional = (text) => { const x = String(text ?? '').trim(); return x === '' ? null : /^\d{1,2}$/.test(x) ? Number(x) : undefined; };
const withValue = (a, v) => { const l = list(a); const value = optional(v); return l && value !== undefined ? {list: l, value} : null; };
/** '0-1 2-3', with elements from 0 to 9. */
export const readPairs = (text) => {
  const p = String(text || '').trim().split(/[\s,;]+/).filter(Boolean).map((x) => x.match(/^(\d)[-–](\d)$/));
  if (!p.length || p.length > 14 || p.some((m) => !m || m[1] === m[2])) return null;
  const pairs = p.map((m) => [Number(m[1]), Number(m[2])]);
  return {n: Math.max(2, 1 + Math.max(...pairs.flat())), pairs};
};

export const STRUCTURES = {
  hash: {name: 'Hash table', idea: 'Calculates the position of each element from its value. Those that share a position go to a small list.', lesson: '/concepts/first-steps/hash-tables#collisions', data: {list: [15, 24, 10, 5, 40, 27], value: 10}, run: hashTable, fields: ['Add', 'Look for'], read: withValue},
  bst: {name: 'Binary search tree', idea: 'Smaller elements to the left, larger ones to the right. Each comparison goes down one level.', lesson: '/concepts/trees-and-graphs/trees#binary-search-trees', data: {list: [40, 20, 60, 10, 30, 50, 70], value: 50}, run: searchTree, fields: ['Add', 'Look for'], read: withValue},
  priority: {name: 'Priority queue', idea: 'A heap: the smallest is always at the top. Adding goes up one path, and removing goes down another.', lesson: '/concepts/trees-and-graphs/heaps#adding-and-removing', data: {list: [2, 5, 3, 9, 6, 8], value: 1}, run: priorityQueue, fields: ['Heap', 'Add'], read: (a, v) => { const l = list(a, 14); const value = optional(v); return l && Number.isInteger(value) ? {list: l, value} : null; }},
  avl: {name: 'AVL tree', idea: 'A search tree that repairs itself: when one side is too tall, a rotation balances it.', lesson: '/concepts/advanced-data-structures/balanced-trees#the-code', data: {list: [10, 20, 30, 40, 50, 60]}, run: avlTree, fields: ['Add'], read: (a) => { const l = list(a); return l && {list: l}; }},
  sets: {name: 'Disjoint sets', idea: 'Each group is a tree that points upwards. To join two groups, the root of the smaller one hangs from the larger one.', lesson: '/concepts/trees-and-graphs/disjoint-sets#trees-that-point-upwards', data: {n: 6, pairs: [[0, 1], [2, 3], [0, 2], [4, 5], [3, 5], [1, 3]]}, run: disjointSets, fields: ['Join'], read: readPairs},
};
