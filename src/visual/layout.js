/**
 * Where each node of a tree goes, for the pictures of /visualizer.
 * `tree`: [{id, parent, side}]. If `binary`, the
 * nodes go in order, so that left and right are seen even with one child. If not,
 * the leaves go one after another, and each parent in the middle of its children.
 * Returns {at: Map(id → [column, level]), columns, levels}.
 */
export function place(tree, binary = false) {
  const kids = new Map(tree.map((n) => [n.id, []])); const roots = [];
  tree.forEach((n) => (n.parent === null || n.parent === undefined ? roots : kids.get(n.parent)).push(n));
  const at = new Map(); let column = 0; let levels = 0;
  const go = (n, level) => {
    levels = Math.max(levels, level + 1);
    const k = kids.get(n.id);
    if (binary) {
      k.filter((x) => x.side === 0).forEach((x) => go(x, level + 1));
      at.set(n.id, [column, level]); column += 1;
      k.filter((x) => x.side === 1).forEach((x) => go(x, level + 1));
      return;
    }
    if (!k.length) { at.set(n.id, [column, level]); column += 1; return; }
    k.forEach((x) => go(x, level + 1));
    at.set(n.id, [(at.get(k[0].id)[0] + at.get(k.at(-1).id)[0]) / 2, level]);
  };
  roots.forEach((r) => go(r, 0));
  return {at, columns: column, levels};
}
