/**
 * Adding keys to a B-tree, recorded step by step for /visualizer.
 * Frame: {text, levels: [[{keys, state, x, parent}]], pending}.
 */
export const MAX_KEYS = 4;
export const START_KEYS = [10, 20, 30, 40, 50, 60, 70, 80, 25, 27, 29];

export function readKeys(text) {
  const parts = String(text || '').trim().split(/[\s,;-]+/).filter(Boolean);
  if (parts.length < 1 || parts.length > 24 || !parts.every((p) => /^\d{1,2}$/.test(p))) return null;
  return parts.map(Number);
}

export function bTree(keys) {
  const frames = []; let root = {keys: [], children: []};
  const levelsOf = (marks) => {
    const levels = [];
    const walk = (node, depth, parent) => {
      levels[depth] = levels[depth] || [];
      const box = {keys: [...node.keys], state: marks.get(node) || '', parent, childIndex: parent ? parent.count++ : 0, count: 0, children: []};
      levels[depth].push(box); if (parent) parent.children.push(box);
      node.children.forEach((c) => walk(c, depth + 1, box));
    };
    walk(root, 0, null);
    return levels;
  };
  const frame = (text, marks = [], rest = {}) => frames.push({text, levels: levelsOf(new Map(marks)), ...rest});
  const split = (parent, i) => {
    const left = parent.children[i]; const middle = Math.floor(left.keys.length / 2);
    const right = {keys: left.keys.splice(middle + 1), children: left.children.splice(middle + 1)};
    const up = left.keys.pop();
    parent.keys.splice(i, 0, up); parent.children.splice(i + 1, 0, right);
    return {left, right, up};
  };
  frame('An empty tree: one node, which is the root and also a leaf.');
  for (const key of keys) {
    const path = []; let node = root; let there = false;
    for (;;) {
      const i = node.keys.filter((k) => k < key).length;
      if (node.keys[i] === key) { there = true; frame(`${key} is already in the tree.`, [[node, 'key']], {pending: key}); break; }
      if (!node.children.length) { path.push([node, i]); break; }
      frame(`Add ${key}: ${i === 0 ? `it is smaller than ${node.keys[0]}` : i === node.keys.length ? `it is larger than ${node.keys.at(-1)}` : `it is between ${node.keys[i - 1]} and ${node.keys[i]}`}, so go down to child ${i + 1}.`, [[node, 'key']], {pending: key});
      path.push([node, i]); node = node.children[i];
    }
    if (there) continue;
    const [leaf, at] = path.at(-1);
    leaf.keys.splice(at, 0, key);
    frame(leaf.keys.length > MAX_KEYS ? `${key} goes into this leaf, but now it has ${leaf.keys.length} keys: one too many.` : `${key} goes into this leaf, in its place. It fits.`, [[leaf, leaf.keys.length > MAX_KEYS ? 'bad' : 'sorted']]);
    for (let d = path.length - 1; d >= 0 && path[d][0].keys.length > MAX_KEYS; d -= 1) {
      let parent; let i;
      const grows = d === 0;
      if (grows) { root = {keys: [], children: [root]}; parent = root; i = 0; } else [parent, i] = path[d - 1];
      const {left, right, up} = split(parent, i);
      const over = parent.keys.length > MAX_KEYS;
      frame(`It splits in two, and the key in the middle, ${up}, goes up${grows ? ' to a new root. The tree is one level taller' : ''}.${over ? ' Now the parent has one too many.' : ''}`, [[left, 'compare'], [right, 'compare'], [parent, over ? 'bad' : 'swap']], {split: true});
    }
  }
  const count = (n) => n.keys.length + n.children.reduce((s, c) => s + count(c), 0);
  const last = levelsOf(new Map());
  frame(`${count(root)} keys in ${last.length} ${last.length === 1 ? 'level' : 'levels'}. All the leaves are at the same depth.`, [], {result: last.map((l) => l.map((b) => b.keys.join(' ')).join(' | '))});
  return frames;
}
