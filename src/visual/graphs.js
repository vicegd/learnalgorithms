/**
 * Graph algorithms of the course, recorded step by step for /visualizer. They
 * start with the graph of their lesson, so that the reader finds the same trace.
 *
 * Graph: {directed, nodes: [{label, x, y}], edges: [[u, v, weight]]}.
 * Frame: {text, nodes: [state], edges: [state], notes: [text under each node],
 * lists: [{name, items: [{t, s}]}], line (of the pseudocode, see code.js), ask (a
 * question for the mode "Predict")}. States: see Views.jsx.
 */
const N = (label, x, y) => ({label: String(label), x, y});

export const GRAPHS = {
  search: {
    directed: false, nodes: [N(0, 260, 40), N(1, 160, 145), N(2, 360, 145), N(3, 100, 255), N(4, 260, 255), N(5, 420, 255)],
    edges: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5]],
  },
  subjects: {
    directed: true, nodes: [N('Maths', 80, 60), N('Prog.', 80, 200), N('Data S.', 220, 200), N('Algor.', 350, 60), N('Datab.', 350, 200), N('Project', 460, 130)],
    edges: [[0, 3], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5]],
  },
  oneWay: {
    directed: true, nodes: [N(0, 60, 50), N(1, 165, 145), N(2, 60, 240), N(3, 270, 50), N(4, 420, 50), N(5, 345, 145), N(6, 230, 250), N(7, 420, 250)],
    edges: [[0, 1], [1, 2], [2, 0], [1, 3], [3, 4], [4, 5], [5, 3], [2, 6], [5, 7], [6, 7]],
  },
  paths: {
    directed: true, nodes: [N('A', 50, 150), N('B', 180, 55), N('C', 180, 245), N('D', 320, 150), N('E', 470, 150)],
    edges: [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 5], [1, 4, 6], [3, 4, 3]],
  },
  tree: {
    directed: false, nodes: [N(1, 260, 35), N(2, 80, 130), N(3, 260, 150), N(4, 440, 130), N(5, 145, 265), N(6, 375, 265)],
    edges: [[0, 1, 6], [0, 2, 1], [0, 3, 5], [1, 2, 5], [1, 4, 3], [2, 3, 5], [2, 4, 6], [2, 5, 4], [3, 5, 2], [4, 5, 6]],
  },
};

// Positions and possible edges of the random graphs: no edge crosses another, and all of them go to the right.
const MESH = {
  at: [[45, 150], [160, 55], [160, 245], [295, 45], [265, 150], [295, 255], [420, 90], [440, 220]],
  edges: [[0, 1], [0, 2], [1, 2], [1, 3], [1, 4], [2, 4], [2, 5], [3, 4], [4, 5], [3, 6], [4, 6], [4, 7], [5, 7], [6, 7]],
};

const shuffled = (list, random) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i -= 1) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/** Another graph of 8 nodes, connected (and, if directed, with every node reachable from A). */
export function randomGraph({directed = false, weighted = false, cycles = false} = {}, random = Math.random) {
  const n = MESH.at.length;
  const chosen = new Set();
  for (let v = 1; v < n; v += 1) { const into = MESH.edges.filter((e) => e[1] === v); chosen.add(into[Math.floor(random() * into.length)]); }
  for (const e of shuffled(MESH.edges, random)) { if (chosen.size >= 11) break; chosen.add(e); }
  const weights = shuffled(Array.from({length: 14}, (_, i) => i + 1), random);
  return {
    directed,
    nodes: MESH.at.map(([x, y], i) => N('ABCDEFGH'[i], x, y)),
    edges: MESH.edges.filter((e) => chosen.has(e)).map(([u, v], i) => (weighted ? [u, v, weights[i]] : cycles && random() < 0.45 ? [v, u] : [u, v])),
  };
}

/** neighbors[u] = [[v, edge index]], in the order of the nodes. */
export function neighbors(g) {
  const adj = g.nodes.map(() => []);
  g.edges.forEach(([u, v], i) => { adj[u].push([v, i]); if (!g.directed) adj[v].push([u, i]); });
  adj.forEach((l) => l.sort((a, b) => a[0] - b[0]));
  return adj;
}

class Recorder {
  constructor(g) {
    this.g = g;
    this.frames = [];
    this.nodes = g.nodes.map(() => '');
    this.edges = g.edges.map(() => '');
    this.notes = g.nodes.map(() => '');
  }

  name(v) { return this.g.nodes[v].label; }

  frame(text, lists = [], {node = {}, edge = {}, ...rest} = {}) {
    this.frames.push({
      text, lists, notes: [...this.notes],
      nodes: this.nodes.map((s, i) => node[i] || s), edges: this.edges.map((s, i) => edge[i] || s), ...rest,
    });
  }
}

/** A question whose answer is a node: it is asked before the frame, on the previous picture. */
const which = (q, node) => ({q, node});
const items = (list, state) => list.map((t) => ({t: String(t), s: state}));

export function bfs(g, start) {
  const r = new Recorder(g); const adj = neighbors(g);
  const queue = [start]; const order = []; const distance = g.nodes.map(() => -1);
  const lists = () => [{name: 'Queue', items: items(queue.map((v) => r.name(v)), 'wait')}, {name: 'Visited, in order', items: items(order.map((v) => r.name(v)), 'done')}];
  const reach = (v, d) => { distance[v] = d; r.notes[v] = String(d); r.nodes[v] = 'wait'; };
  reach(start, 0);
  r.frame(`Mark ${r.name(start)}, the start, with distance 0, and put it in the queue.`, lists(), {line: 'init'});
  while (queue.length) {
    const u = queue.shift(); order.push(u);
    r.nodes[u] = 'now';
    r.frame(`Take ${r.name(u)} out of the queue, and look at its neighbors.`, lists(), {line: 'take', ask: order.length > 1 ? which('Which node leaves the queue now?', u) : undefined});
    for (const [v, e] of adj[u]) {
      if (distance[v] === -1) {
        reach(v, distance[u] + 1); queue.push(v); r.edges[e] = 'tree';
        r.frame(`${r.name(v)} is new: its distance is ${distance[v]}, and it goes to the end of the queue.`, lists(), {line: 'new'});
      } else r.frame(`${r.name(v)} was already marked: nothing to do.`, lists(), {line: 'old', edge: {[e]: 'look'}});
    }
    r.nodes[u] = 'done';
  }
  r.frame(`The queue is empty. The numbers are the distances from ${r.name(start)}, in edges.`, lists(), {line: 'end', result: order.map((v) => r.name(v)).join(' ')});
  return r.frames;
}

export function dfs(g, start) {
  const r = new Recorder(g); const adj = neighbors(g);
  const stack = []; const order = []; const seen = new Set();
  const lists = () => [{name: 'Calls that have not finished', items: items(stack.map((v) => r.name(v)), 'wait')}, {name: 'Visited, in order', items: items(order.map((v) => r.name(v)), 'done')}];
  const visit = (u) => {
    seen.add(u); stack.push(u); order.push(u);
    r.notes[u] = `#${order.length}`;
    r.nodes[u] = 'wait';
    r.frame(order.length === 1 ? `Visit ${r.name(u)}, the start, and look at its neighbors.` : `Visit ${r.name(u)} at once, before the other neighbors of ${r.name(stack.at(-2))}.`, lists(), {line: 'visit', node: {[u]: 'now'}, ask: order.length > 1 ? which('Which node is visited now?', u) : undefined});
    for (const [v, e] of adj[u]) {
      if (!seen.has(v)) {
        r.edges[e] = 'tree';
        visit(v);
        r.frame(`Back in ${r.name(u)}, to look at the rest of its neighbors.`, lists(), {line: 'back', node: {[u]: 'now'}});
      } else if (r.edges[e] !== 'tree') r.frame(`${r.name(v)} was already visited: nothing to do.`, lists(), {line: 'old', node: {[u]: 'now'}, edge: {[e]: 'look'}});
    }
    stack.pop();
    r.nodes[u] = 'done';
  };
  visit(start);
  r.frame(`The first call has finished. The numbers are the order of the visits from ${r.name(start)}.`, lists(), {result: order.map((v) => r.name(v)).join(' ')});
  return r.frames;
}

export function topological(g) {
  const r = new Recorder(g); const adj = neighbors(g);
  const waiting = g.nodes.map(() => 0);
  g.edges.forEach(([, v]) => { waiting[v] += 1; });
  waiting.forEach((w, v) => { r.notes[v] = String(w); });
  const ready = []; const order = [];
  const lists = () => [{name: 'Queue of tasks that are ready', items: items(ready.map((v) => r.name(v)), 'wait')}, {name: 'Order', items: items(order.map((v) => r.name(v)), 'done')}];
  r.frame('For each task, count how many others it is waiting for: the edges that arrive.', lists(), {line: 'count'});
  waiting.forEach((w, v) => { if (w === 0) { ready.push(v); r.nodes[v] = 'wait'; } });
  r.frame(`Those with 0 are ready, and go into the queue: ${ready.map((v) => r.name(v)).join(' and ')}.`, lists(), {line: 'ready'});
  while (ready.length) {
    const u = ready.shift(); order.push(u);
    r.nodes[u] = 'now';
    r.frame(`Do ${r.name(u)}, the first one of the queue.`, lists(), {line: 'take'});
    for (const [v, e] of adj[u]) {
      waiting[v] -= 1; r.notes[v] = String(waiting[v]); r.edges[e] = 'out';
      if (waiting[v] === 0) { ready.push(v); r.nodes[v] = 'wait'; }
      r.frame(waiting[v] === 0 ? `${r.name(v)} was waiting only for it: now it is ready.` : `${r.name(v)} still waits for ${waiting[v]} more.`, lists(), {line: waiting[v] === 0 ? 'free' : 'less', ask: {q: `${r.name(u)} is done. How many does ${r.name(v)} wait for now?`, number: waiting[v]}, edge: {[e]: 'look'}});
    }
    r.nodes[u] = 'done';
  }
  if (order.length < g.nodes.length) {
    const rest = g.nodes.map((_, v) => v).filter((v) => !order.includes(v)).map((v) => r.name(v)).join(', ');
    r.frame(`The queue is empty, but there are nodes left: ${rest}. They wait for one another in a cycle, so there is no valid order.`, lists(), {result: ''});
    return r.frames;
  }
  r.frame('All the tasks are done, so this is a valid order: every edge goes forwards.', lists(), {result: order.map((v) => r.name(v)).join(' ')});
  return r.frames;
}

/** Kosaraju: the order in which a depth-first search finishes, and another search with the edges reversed. */
export function components(g) {
  const r = new Recorder(g); const adj = neighbors(g);
  const back = g.nodes.map(() => []);
  g.edges.forEach(([u, v], i) => back[v].push([u, i]));
  back.forEach((l) => l.sort((a, b) => a[0] - b[0]));
  const finished = []; const groups = []; const seen = g.nodes.map(() => false); const of = g.nodes.map(() => -1);
  const lists = () => [
    {name: 'Finished, in order', items: finished.map((v) => ({t: r.name(v), s: of[v] === -1 ? 'wait' : 'done'}))},
    {name: 'Components', items: items(groups.map((c) => c.map((v) => r.name(v)).join(' ')), 'done')},
  ];
  r.frame('First search: we want to know in which order the nodes finish.', lists(), {line: 'one'});
  const visit = (u) => {
    seen[u] = true; r.nodes[u] = 'now';
    r.frame(`Visit ${r.name(u)}.`, lists(), {line: 'visit'});
    for (const [v, e] of adj[u]) {
      if (seen[v]) { r.frame(`${r.name(v)} was already visited.`, lists(), {line: 'seen', edge: {[e]: 'look'}}); continue; }
      r.nodes[u] = 'wait'; r.edges[e] = 'tree';
      visit(v);
      r.nodes[u] = 'now';
    }
    finished.push(u); r.nodes[u] = 'done'; r.notes[u] = String(finished.length);
    r.frame(`${r.name(u)} has nothing left to visit: it finishes, number ${finished.length}.`, lists(), {line: 'finish', ask: which('Which node finishes now?', u)});
  };
  g.nodes.forEach((_, u) => { if (!seen[u]) visit(u); });
  r.nodes.fill(''); r.edges.fill('');
  r.frame('Second search: from the last to finish to the first, and going through the arrows backwards.', lists(), {line: 'two'});
  const mark = (u, c) => {
    of[u] = c; groups[c].push(u); r.nodes[u] = 'now';
    r.frame(`${r.name(u)} belongs to component ${c + 1}. Who points to it?`, lists(), {line: 'mark'});
    for (const [v, e] of back[u]) {
      if (of[v] === -1) { r.edges[e] = 'tree'; r.nodes[u] = 'wait'; mark(v, c); r.nodes[u] = 'now'; } else if (of[v] !== c) r.frame(`${r.name(v)} points to it, but it is already in component ${of[v] + 1}.`, lists(), {line: 'other', edge: {[e]: 'look'}});
    }
    r.nodes[u] = 'done';
  };
  for (let i = finished.length - 1; i >= 0; i -= 1) {
    const u = finished[i];
    if (of[u] !== -1) continue;
    groups.push([]);
    mark(u, groups.length - 1);
    r.frame(`Nobody else can be reached: component ${groups.length} is complete.`, lists(), {line: 'done'});
  }
  g.edges.forEach(([u, v], i) => { r.edges[i] = of[u] === of[v] ? 'tree' : 'out'; });
  of.forEach((c, v) => { r.notes[v] = `c${c + 1}`; });
  r.frame(`There are ${groups.length} strongly connected components. The dotted arrows go from one to another, always forwards.`, lists(), {result: groups.map((c) => [...c].sort((a, b) => a - b).map((v) => r.name(v)).join(' ')).join(' | ')});
  return r.frames;
}

export function dijkstra(g, start) {
  const r = new Recorder(g); const adj = neighbors(g);
  const d = g.nodes.map(() => Infinity); const via = g.nodes.map(() => -1); const done = [];
  const show = (x) => (x === Infinity ? '∞' : String(x));
  const lists = () => [
    {name: 'Provisional distances', items: d.map((x, v) => ({t: `${r.name(v)} ${show(x)}`, s: 'wait', v})).filter((x) => !done.includes(x.v) && d[x.v] < Infinity)},
    {name: 'Final distances', items: done.map((v) => ({t: `${r.name(v)} ${d[v]}`, s: 'done'}))},
  ];
  d[start] = 0; r.nodes[start] = 'wait';
  d.forEach((x, v) => { r.notes[v] = show(x); });
  r.frame(`The distance of ${r.name(start)} is 0, and the others are infinite until we find a path.`, lists(), {line: 'init'});
  for (;;) {
    let u = -1;
    d.forEach((x, v) => { if (!done.includes(v) && x < Infinity && (u === -1 || x < d[u])) u = v; });
    if (u === -1) break;
    done.push(u);
    r.nodes[u] = 'now';
    r.frame(`Choose ${r.name(u)}, the closest of those not chosen yet. Its distance, ${d[u]}, is final.`, lists(), {line: 'take', ask: done.length > 1 ? which('Which node is chosen now?', u) : undefined});
    for (const [v, e] of adj[u]) {
      if (done.includes(v)) continue;
      const w = g.edges[e][2]; const better = d[u] + w < d[v]; const before = d[v];
      if (better) {
        if (via[v] !== -1) r.edges[via[v]] = '';
        via[v] = e; r.edges[e] = 'tree'; d[v] = d[u] + w; r.notes[v] = show(d[v]); r.nodes[v] = 'wait';
      }
      r.frame(better
        ? `Through ${r.name(u)}, ${r.name(v)} is at ${d[u]} + ${w} = ${d[v]}, ${before === Infinity ? 'the first path that we find' : `better than ${before}`}.`
        : `Through ${r.name(u)}, ${r.name(v)} would be at ${d[u]} + ${w} = ${d[u] + w}, not better than ${d[v]}.`, lists(), better ? {line: 'yes'} : {line: 'no', edge: {[e]: 'look'}});
    }
    r.nodes[u] = 'done';
  }
  const away = d.map((x, v) => (x === Infinity ? r.name(v) : null)).filter((x) => x !== null);
  r.frame(`All the distances are final${away.length ? `, and there is no path to ${away.join(', ')}` : ''}. The marked edges form the shortest paths from ${r.name(start)}.`, lists(), {result: d.map(show).join(' ')});
  return r.frames;
}

const edgeName = (r, e) => { const [u, v, w] = r.g.edges[e]; return `${r.name(u)}–${r.name(v)} (${w})`; };

export function prim(g, start) {
  const r = new Recorder(g);
  const tree = new Set([start]); const chosen = []; let total = 0;
  const crossing = () => g.edges.map((_, i) => i).filter((i) => tree.has(g.edges[i][0]) !== tree.has(g.edges[i][1])).sort((a, b) => g.edges[a][2] - g.edges[b][2] || a - b);
  const lists = () => [{name: 'Edges that leave the tree', items: items(crossing().map((e) => edgeName(r, e)), 'wait')}, {name: `Tree: ${total}`, items: items(chosen.map((e) => edgeName(r, e)), 'done')}];
  r.nodes[start] = 'done';
  r.frame(`The tree starts with one node, ${r.name(start)}.`, lists(), {line: 'init', edge: Object.fromEntries(crossing().map((e) => [e, 'look']))});
  while (crossing().length) {
    const e = crossing()[0]; const [u, v, w] = g.edges[e]; const added = tree.has(u) ? v : u;
    tree.add(added); chosen.push(e); total += w;
    r.edges[e] = 'tree'; r.nodes[added] = 'done';
    r.frame(`The cheapest edge that leaves the tree is ${edgeName(r, e)}: it brings ${r.name(added)}. Total: ${total}.`, lists(), {line: 'add', ask: which('Which node joins the tree now?', added), node: {[added]: 'now'}, edge: Object.fromEntries(crossing().map((x) => [x, 'look']))});
  }
  r.frame(`${tree.size === g.nodes.length ? 'All the nodes are in the tree.' : 'No edge leaves the tree: the other nodes cannot be reached.'} It has ${chosen.length} edges, and costs ${total}.`, lists(), {result: String(total)});
  return r.frames;
}

export function kruskal(g) {
  const r = new Recorder(g);
  const order = g.edges.map((_, i) => i).sort((a, b) => g.edges[a][2] - g.edges[b][2] || a - b);
  const group = g.nodes.map((_, i) => i); const state = {}; let total = 0; let count = 0;
  const lists = () => [{name: 'Edges, from the cheapest', items: order.map((e) => ({t: edgeName(r, e), s: state[e] || 'wait'}))}];
  const accept = (e, yes) => ({q: `The next edge is ${edgeName(r, e)}. Is it accepted?`, options: ['Yes', 'No'], answer: yes ? 'Yes' : 'No'});
  r.frame('Sort the edges by weight. At the beginning, each node is a tree on its own.', lists(), {line: 'sort'});
  for (const e of order) {
    if (count === g.nodes.length - 1) break;
    const [u, v, w] = g.edges[e];
    if (group[u] !== group[v]) {
      const old = group[v]; const now = group[u];
      group.forEach((x, i) => { if (x === old) group[i] = now; });
      total += w; count += 1; state[e] = 'done'; r.edges[e] = 'tree'; r.nodes[u] = 'done'; r.nodes[v] = 'done';
      r.frame(`${edgeName(r, e)} joins two different trees: accept it. Total: ${total}.`, lists(), {line: 'yes', ask: accept(e, true), node: {[u]: 'now', [v]: 'now'}});
    } else {
      state[e] = 'no'; r.edges[e] = 'out';
      r.frame(`${edgeName(r, e)}: ${r.name(u)} and ${r.name(v)} are already connected, and it would close a cycle. Reject it.`, lists(), {line: 'no', ask: accept(e, false), node: {[u]: 'now', [v]: 'now'}, edge: {[e]: 'no'}});
    }
  }
  r.frame(count === g.nodes.length - 1 ? `${count} edges connect the ${g.nodes.length} nodes, so we can stop. The tree costs ${total}.` : `There are no more edges, and some nodes are not connected. The trees cost ${total}.`, lists(), {line: 'end', result: String(total)});
  return r.frames;
}

export const GRAPH_ALGORITHMS = {
  bfs: {name: 'Breadth-first search', idea: 'Visits the nodes from the closest to the farthest. The pending ones wait in a queue.', lesson: '/concepts/trees-and-graphs/graphs#breadth-first-like-a-wave', graph: 'search', start: true, run: bfs},
  dfs: {name: 'Depth-first search', idea: 'Follows a path as far as it can, and then goes back. The pending ones wait in the stack of calls.', lesson: '/concepts/trees-and-graphs/graphs#depth-first-like-a-maze', graph: 'search', start: true, run: dfs},
  topological: {name: 'Topological order', idea: 'Orders tasks that depend on others: do the ones that wait for nobody, and discount them.', lesson: '/concepts/trees-and-graphs/topological-order', graph: 'subjects', directed: true, run: topological},
  scc: {name: 'Strongly connected components', idea: 'Groups of nodes that can all reach each other: a depth-first search, and another one with the arrows reversed.', lesson: '/concepts/graphs-text-and-geometry/strongly-connected-components', graph: 'oneWay', directed: true, cycles: true, run: components},
  dijkstra: {name: 'Dijkstra', idea: 'Shortest paths: choose the closest node, and improve its neighbors through it.', lesson: '/concepts/greedy-algorithms/shortest-paths', graph: 'paths', directed: true, weighted: true, start: true, run: dijkstra},
  prim: {name: 'Prim', idea: 'Minimum spanning tree: a single tree grows with the cheapest edge that leaves it.', lesson: '/concepts/greedy-algorithms/heuristics-and-spanning-trees#prims-algorithm', graph: 'tree', weighted: true, start: true, run: prim},
  kruskal: {name: 'Kruskal', idea: 'Minimum spanning tree: takes the edges from the cheapest one, except those that close a cycle.', lesson: '/concepts/greedy-algorithms/heuristics-and-spanning-trees#kruskals-algorithm', graph: 'tree', weighted: true, run: kruskal},
};
