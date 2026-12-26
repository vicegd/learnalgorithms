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
  negative: { // the edges are in the order in which Bellman-Ford looks at them
    directed: true, nodes: [N('A', 50, 150), N('B', 185, 55), N('C', 185, 245), N('D', 330, 100), N('E', 470, 185)],
    edges: [[3, 4, 1], [1, 3, 2], [2, 1, -3], [0, 1, 4], [0, 2, 5]],
  },
  ring: { // a cycle of 5 nodes: two colors are not enough
    directed: false, nodes: [N(0, 260, 40), N(1, 425, 130), N(2, 360, 262), N(3, 160, 262), N(4, 95, 130)],
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [0, 4]],
  },
  pipes: {
    directed: true, nodes: [N('S', 45, 152), N('A', 180, 55), N('B', 180, 250), N('C', 345, 55), N('D', 345, 250), N('T', 475, 152)],
    edges: [[0, 1, 10], [0, 2, 9], [1, 3, 6], [1, 4, 4], [2, 4, 9], [4, 3, 5], [3, 5, 8], [4, 5, 10]],
  },
  pairs: {
    directed: true, nodes: [N('A', 80, 45), N('B', 440, 45), N('C', 260, 125), N('D', 260, 265)],
    edges: [[0, 1, 6], [0, 2, 2], [1, 3, 2], [2, 1, 1], [2, 3, 7], [3, 0, 4]],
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
export function randomGraph({directed = false, weighted = false, cycles = false, negative = false, size = MESH.at.length} = {}, random = Math.random) {
  const n = size; const mesh = MESH.edges.filter(([, v]) => v < n);
  const chosen = new Set();
  for (let v = 1; v < n; v += 1) { const into = mesh.filter((e) => e[1] === v); chosen.add(into[Math.floor(random() * into.length)]); }
  for (const e of shuffled(mesh, random)) { if (chosen.size >= 11) break; chosen.add(e); }
  const weights = shuffled(Array.from({length: 14}, (_, i) => i + 1), random);
  return {
    directed,
    nodes: MESH.at.slice(0, n).map(([x, y], i) => N('ABCDEFGH'[i], x, y)),
    // they go to the right, so a negative weight cannot make a negative cycle
    edges: mesh.filter((e) => chosen.has(e)).map(([u, v], i) => {
      const w = weighted ? [negative && random() < 0.3 ? -Math.ceil(weights[i] / 4) : weights[i]] : [];
      return cycles && random() < 0.45 ? [v, u, ...w] : [u, v, ...w];
    }),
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

const signed = (w) => (w < 0 ? `(${w})` : String(w)); // the page writes the minus sign
const show = (x) => (x === Infinity ? '∞' : String(x));

export function bellmanFord(g, start) {
  const r = new Recorder(g); const n = g.nodes.length;
  const d = g.nodes.map(() => Infinity); const via = g.nodes.map(() => -1); let round = 0;
  const lists = (e) => [{name: round ? `Round ${round}: the edges, in order` : 'The edges, in order', items: g.edges.map(([u, v, w], i) => ({t: `${r.name(u)}→${r.name(v)} (${w})`, s: i < e ? 'done' : i === e ? 'wait' : ''}))}];
  const note = () => { d.forEach((x, v) => { r.notes[v] = show(x); r.nodes[v] = x < Infinity ? 'wait' : ''; }); r.edges = g.edges.map((_, i) => (via.includes(i) ? 'tree' : '')); };
  d[start] = 0; note();
  r.frame(`The distance of ${r.name(start)} is 0, and the others are infinite. There are ${n} nodes, so at most ${n - 1} rounds can improve something.`, lists(-1), {line: 'init'});
  for (round = 1; round <= n; round += 1) {
    let changed = 0;
    g.edges.forEach(([u, v, w], e) => {
      if (d[u] === Infinity) { r.frame(`${r.name(u)}→${r.name(v)}: we do not know how to reach ${r.name(u)} yet.`, lists(e), {line: 'no', round: e === 0, edge: {[e]: 'look'}}); return; }
      const now = d[u] + w; const before = d[v]; const better = now < before; const sum = `${d[u]} + ${signed(w)} = ${now}`;
      const ask = {q: `${r.name(u)}→${r.name(v)}: ${r.name(v)} is at ${show(before)}, and through ${r.name(u)} it would be at ${sum}. Does it improve?`, options: ['Yes', 'No'], answer: better ? 'Yes' : 'No'};
      if (better) { d[v] = now; via[v] = e; changed += 1; note(); }
      r.frame(better ? `${r.name(u)}→${r.name(v)}: ${sum}, ${before === Infinity ? 'the first path that we find' : `better than ${before}`}.` : `${r.name(u)}→${r.name(v)}: ${sum}, not better than ${before}.`, lists(e), {line: better ? 'yes' : 'no', round: e === 0, ask, node: better ? {[v]: 'now'} : {}, edge: better ? {} : {[e]: 'look'}});
    });
    if (!changed) {
      r.nodes = d.map((x) => (x < Infinity ? 'done' : ''));
      const away = d.map((x, v) => (x === Infinity ? r.name(v) : null)).filter((x) => x !== null);
      r.frame(`Nothing has changed in round ${round}: the distances are final.${away.length ? ` There is no path to ${away.join(', ')}.` : ''}`, lists(g.edges.length), {line: 'stop', result: d.map(show).join(' ')});
      return r.frames;
    }
  }
  round = n;
  r.frame(`Round ${n} has still improved something. A shortest path has at most ${n - 1} edges, so there is a negative cycle: each time around it, the path is shorter.`, lists(g.edges.length), {line: 'cycle', result: null});
  return r.frames;
}

/** Its frames also have `grid`: the matrix of distances. */
export function floydWarshall(g) {
  const r = new Recorder(g); const n = g.nodes.length;
  const d = Array.from({length: n}, (_, i) => Array.from({length: n}, (__, j) => (i === j ? 0 : Infinity)));
  const next = d.map((row) => row.map(() => -1)); // the edge with which the path starts
  g.edges.forEach(([u, v, w], e) => { d[u][v] = w; next[u][v] = e; });
  const path = (i, j) => { const out = []; let u = i; while (u !== j && next[u][j] !== -1 && out.length < n) { out.push(next[u][j]); u = g.edges[next[u][j]][1]; } return out; };
  const frame = (text, k, i, j, state, rest = {}) => r.frame(text, [], {
    vars: k === null ? {} : {k: r.name(k), ...(i === null ? {} : {i: r.name(i), j: r.name(j)})},
    grid: d.map((row, x) => row.map((v, y) => ({t: show(v), s: x === i && y === j ? state : i !== null && ((x === i && y === k) || (x === k && y === j)) ? 'compare' : i === null && k !== null && (x === k || y === k) ? 'compare' : ''}))), ...rest,
  });
  frame('The matrix has the edges, 0 in the diagonal, and ∞ if there is no edge.', null, null, null, '', {line: 'init'});
  for (let k = 0; k < n; k += 1) {
    frame(`Now ${r.name(k)} is allowed in the middle. Its row and its column say how to reach it, and where to go from it.`, k, null, null, '', {line: 'k', round: true, node: {[k]: 'now'}});
    for (let i = 0; i < n; i += 1) for (let j = 0; j < n; j += 1) {
      if (i === k || j === k || i === j || d[i][k] === Infinity || d[k][j] === Infinity) continue;
      const sum = d[i][k] + d[k][j]; const before = d[i][j]; const better = sum < before;
      const said = `From ${r.name(i)} to ${r.name(j)} through ${r.name(k)}: ${d[i][k]} + ${d[k][j]} = ${sum}`;
      if (better) { d[i][j] = sum; next[i][j] = next[i][k]; }
      const through = [...path(i, k), ...path(k, j)];
      frame(`${said}, ${better ? before === Infinity ? 'the first path that we find' : `better than ${before}` : `not better than ${before}`}.`, k, i, j, better ? 'sorted' : 'wrong', {
        line: better ? 'yes' : 'no', node: {[i]: 'wait', [j]: 'wait', [k]: 'now'}, edge: Object.fromEntries(through.map((e) => [e, better ? 'tree' : 'look'])),
        ask: {q: `From ${r.name(i)} to ${r.name(j)}: we had ${show(before)}. Through ${r.name(k)}, ${d[i][k]} + ${d[k][j]}. Which number is left in the cell?`, number: d[i][j]},
      });
    }
  }
  frame('All the nodes have been allowed: these are the distances between every pair of nodes.', null, null, null, '', {line: 'end', result: d.map((row) => row.map(show).join(' '))});
  return r.frames;
}

/** Colors the nodes in order, with backtracking. Its states are c0, c1, c2. */
export const COLORS = ['blue', 'orange', 'green'];
export function coloring(g) {
  const r = new Recorder(g); const n = g.nodes.length; const m = COLORS.length; const color = Array(n).fill(-1); let nodes = 0; let backs = 0;
  const adj = neighbors(g).map((l) => l.map(([v, e]) => [v, e]));
  const paint = () => { r.nodes = color.map((c) => (c < 0 ? '' : `c${c}`)); };
  const frame = (text, rest = {}) => { paint(); r.frame(text, [], {tried: nodes, backs, ...rest}); };
  frame(`${m} colors for ${n} nodes: two nodes with an edge cannot have the same one. Go through the nodes in order.`, {line: 'init'});
  const go = (v) => {
    if (v === n) return true;
    for (let c = 0; c < m; c += 1) {
      nodes += 1; const clash = adj[v].find(([u]) => u < v && color[u] === c);
      const ask = {q: `Can ${r.name(v)} be ${COLORS[c]}?`, options: ['Yes', 'No'], answer: clash ? 'No' : 'Yes'};
      if (clash) { frame(`${r.name(v)} cannot be ${COLORS[c]}: ${r.name(clash[0])} already is.`, {line: 'no', ask, node: {[v]: 'now'}, edge: {[clash[1]]: 'no'}}); continue; }
      color[v] = c; frame(`Paint ${r.name(v)} ${COLORS[c]}.`, {line: 'paint', ask});
      if (go(v + 1)) return true;
      color[v] = -1; backs += 1; frame(`With ${r.name(v)} in ${COLORS[c]}, there is no way to go on: take the color away.`, {line: 'erase', back: true, node: {[v]: 'now'}});
    }
    return false;
  };
  const ok = go(0);
  frame(ok ? 'All the nodes have a color, and no edge joins two equal ones. It is the first solution: without stopping here, it would find the others.' : `It cannot be done with ${m} colors.`, {line: ok ? 'end' : 'none', result: ok ? [...color] : null});
  return r.frames;
}

/** Edmonds-Karp, from the first node to the last one. `labels`: what each edge carries, of what fits. */
export function maximumFlow(g) {
  const r = new Recorder(g); const n = g.nodes.length; const [s, t] = [0, n - 1]; const flow = g.edges.map(() => 0); let total = 0;
  const free = (e, back) => (back ? flow[e] : g.edges[e][2] - flow[e]);
  const adj = g.nodes.map(() => []); g.edges.forEach(([u, v], e) => { adj[u].push([v, e, false]); adj[v].push([u, e, true]); }); adj.forEach((l) => l.sort((a, b) => a[0] - b[0]));
  const frame = (text, rest = {}) => r.frame(text, [], {labels: g.edges.map((x, e) => `${flow[e]}/${x[2]}`), total, vars: {flow: total}, ...rest});
  r.nodes[s] = 'done'; r.nodes[t] = 'done';
  frame(`How much can go from ${r.name(s)} to ${r.name(t)}? On each edge, what it carries, and what fits in it.`, {line: 'init'});
  for (;;) {
    const from = Array(n).fill(null); const queue = [s]; from[s] = [];
    while (queue.length && !from[t]) { const u = queue.shift(); for (const [v, e, back] of adj[u]) if (!from[v] && free(e, back) > 0) { from[v] = [u, e, back]; queue.push(v); } }
    if (!from[t]) {
      const side = g.nodes.map((_, v) => Boolean(from[v])); const cut = g.edges.map((_, e) => e).filter((e) => side[g.edges[e][0]] && !side[g.edges[e][1]]);
      frame(`There are no more paths with room. The maximum is ${total}. ${cut.length ? 'The marked edges are full, and separate the two sides: together, exactly the same amount fits in them.' : ''}`, {line: 'end', result: total, cut: cut.reduce((x, e) => x + g.edges[e][2], 0), edge: Object.fromEntries(cut.map((e) => [e, 'no'])), node: Object.fromEntries(side.map((x, v) => [v, x ? 'done' : 'wait']))});
      return r.frames;
    }
    const path = []; for (let v = t; v !== s; v = from[v][0]) path.unshift([v, from[v][1], from[v][2]]);
    const amount = Math.min(...path.map(([, e, back]) => free(e, back))); const names = [r.name(s), ...path.map(([v]) => r.name(v))].join(' → '); const returned = path.filter(([, , back]) => back);
    const look = {edge: Object.fromEntries(path.map(([, e]) => [e, 'look'])), node: Object.fromEntries(path.slice(0, -1).map(([v]) => [v, 'now']))};
    frame(`The path with the fewest edges that still has room: ${names}.${returned.length ? ' One of its edges is followed backwards: part of what it carries can be returned.' : ''}`, {line: 'path', path: true, ...look});
    path.forEach(([, e, back]) => { flow[e] += back ? -amount : amount; }); total += amount;
    frame(`Send ${amount}, which is what fits through its narrowest edge. In total, ${total}.`, {line: 'send', ...look, edge: Object.fromEntries(path.map(([, e]) => [e, 'tree'])), ask: {q: `Along ${names}, there is room for ${path.map(([, e, back]) => (back ? flow[e] + amount : g.edges[e][2] - flow[e] + amount)).join(', ')}. How much can we send?`, number: amount}});
  }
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
  bellman: {name: 'Bellman-Ford', idea: 'Shortest paths, also with negative weights: looks at every edge, round after round, until nothing improves.', lesson: '/concepts/dynamic-programming/shortest-paths#bellman-ford-with-at-most-k-edges', graph: 'negative', directed: true, weighted: true, negative: true, start: true, run: bellmanFord},
  floyd: {name: 'Floyd-Warshall', idea: 'The distances between all the pairs of nodes: allows one more node in the middle each time.', lesson: '/concepts/dynamic-programming/shortest-paths#floyd-warshall-all-the-pairs', graph: 'pairs', directed: true, weighted: true, cycles: true, size: 5, run: floydWarshall},
  coloring: {name: 'Graph coloring', idea: 'Three colors, and no edge between two equal ones. Paints the nodes in order, and goes back if a node has no color left.', lesson: '/concepts/backtracking/tours-assignments-and-sudoku#graph-coloring', graph: 'ring', own: true, run: coloring},
  flow: {name: 'Maximum flow', idea: 'How much can go from the first node to the last one? Looks for paths with room, until there are none. A bad decision can be returned.', lesson: '/concepts/graphs-text-and-geometry/maximum-flow#being-able-to-change-your-mind', graph: 'pipes', directed: true, weighted: true, own: true, run: maximumFlow},
};
