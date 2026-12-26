/** The data that the reader gives to the sorting algorithms of /visualizer, and the graphs in an address. */
export const MIN = 2;
export const MAX = 20;
export const START = [14, 5, 11, 3, 18, 9, 7, 16, 2, 12];

/** n different numbers, from 1 to 20 (or to n, if there are more). */
export const random = (n) => {
  const pool = Array.from({length: Math.max(20, n)}, (_, i) => i + 1);
  for (let i = pool.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, n);
};
const up = (n) => random(n).sort((a, b) => a - b);
export const KINDS = {
  random: ['Random', random],
  sorted: ['Sorted', up],
  reversed: ['In reverse', (n) => up(n).reverse()],
  almost: ['Almost sorted', (n) => { const a = up(n); for (let k = 0; k < Math.max(1, n / 12) && n > 3; k += 1) { const i = Math.floor(Math.random() * (n - 2)); [a[i], a[i + 2]] = [a[i + 2], a[i]]; } return a; }],
  repeated: ['With repetitions', (n) => { const top = Math.max(15, n); return Array.from({length: n}, () => Math.round(((1 + Math.floor(Math.random() * 5)) * top) / 5)); }],
};

/** Numbers separated by spaces, commas or hyphens → the array, or null if it is not valid. */
export function readData(text) {
  const parts = String(text || '').trim().split(/[\s,;-]+/).filter(Boolean);
  if (parts.length < MIN || parts.length > MAX || !parts.every((p) => /^\d{1,2}$/.test(p))) return null;
  return parts.map(Number);
}

/** A graph → text for the address: nodes A,50,150;B,… | edges 0,1,4;… */
export const MAX_NODES = 10;
export const packGraph = (g) => `${g.nodes.map((n) => [n.label, n.x, n.y].join(',')).join(';')}|${g.edges.map((e) => e.filter((x) => x !== undefined).join(',')).join(';')}`;
export function unpackGraph(text, {directed = false, weighted = false, negative = false} = {}) {
  const [a, b] = String(text || '').split('|');
  if (!a || b === undefined) return null;
  const nodes = a.split(';').map((s) => { const [label, x, y] = s.split(','); return {label, x: Number(x), y: Number(y)}; });
  const inside = (x, max) => Number.isInteger(x) && x >= 0 && x <= max;
  if (nodes.length > MAX_NODES || !nodes.every((n) => /^[\p{L}\d. ]{1,7}$/u.test(n.label) && inside(n.x, 520) && inside(n.y, 305))) return null;
  const edges = b ? b.split(';').map((s) => s.split(',').map(Number)) : [];
  const seen = new Set();
  for (const e of edges) {
    const [u, v, w] = e; const key = [u, v].sort((x, y) => x - y).join('-');
    if (e.length !== (weighted ? 3 : 2) || !inside(u, nodes.length - 1) || !inside(v, nodes.length - 1) || u === v || seen.has(key) || (weighted && (!Number.isInteger(w) || w < (negative ? -99 : 1) || w > 99))) return null;
    seen.add(key);
  }
  return {directed, nodes, edges};
}

/** The label of a new node: the next letter, or the next number. */
export function nextLabel(nodes) {
  const used = new Set(nodes.map((n) => n.label));
  if (nodes.length && nodes.every((n) => /^\d+$/.test(n.label))) { let i = Number(nodes[0].label) ? 1 : 0; while (used.has(String(i))) i += 1; return String(i); }
  return [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((l) => !used.has(l));
}
