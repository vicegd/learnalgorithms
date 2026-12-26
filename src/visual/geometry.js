/** The convex hull, recorded step by step for /visualizer: {text, points: [[x, y]], states, path: [[from, to, state]], line, ask}. */
export const turn = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);

export function convexHull({points}) {
  const order = points.map((_, i) => i).sort((a, b) => points[a][0] - points[b][0] || points[a][1] - points[b][1]);
  const frames = []; const done = []; let turns = 0;
  const name = (i) => String.fromCharCode(65 + order.indexOf(i));
  const frame = (text, stack = [], state = {}, rest = {}, extra = []) => frames.push({
    text, points, names: points.map((_, i) => name(i)), states: points.map((_, i) => state[i] || (stack.includes(i) || done.some((e) => e.includes(i)) ? 'compare' : '')),
    path: [...done.map((e) => [...e, 'tree']), ...stack.slice(1).map((p, k) => [stack[k], p, 'look']), ...extra], turns, lists: [{name: 'Candidates, as a stack', items: stack.map((i) => ({t: name(i), s: 'wait'}))}], ...rest,
  });
  frame('Sort the points from left to right, and name them in that order.', [], {}, {line: 'sort'});
  const half = (list, what) => {
    const stack = [];
    frame(`The ${what} half: from ${name(list[0])} to ${name(list.at(-1))}, always turning left.`, [], {[list[0]]: 'key'}, {line: 'half', half: true});
    for (const p of list) {
      while (stack.length >= 2) {
        const [a, b] = stack.slice(-2); const t = turn(points[a], points[b], points[p]); turns += 1; const bad = t <= 0;
        const ask = {q: `From ${name(a)} to ${name(b)}, and then to ${name(p)}. Is it a turn to the left?`, options: ['Yes', 'No'], answer: bad ? 'No' : 'Yes'};
        if (!bad) { frame(`From ${name(a)} to ${name(b)} and ${name(p)}, it turns left: ${name(b)} may be a corner.`, stack, {[p]: 'key'}, {line: 'ok', ask}, [[b, p, 'look']]); break; }
        frame(`From ${name(a)} to ${name(b)} and ${name(p)}, it ${t ? 'turns right' : 'goes straight on'}: ${name(b)} is not a corner. Remove it.`, stack, {[p]: 'key', [b]: 'wrong'}, {line: 'pop', ask}, [[b, p, 'no']]);
        stack.pop();
      }
      stack.push(p);
      if (stack.length <= 2) frame(`${name(p)} goes to the stack.`, stack, {[p]: 'key'}, {line: 'push'});
    }
    stack.slice(1).forEach((p, k) => done.push([stack[k], p]));
    return stack.slice(0, -1);
  };
  const hull = [...half(order, 'lower'), ...half([...order].reverse(), 'upper')];
  frame(`The convex hull has ${hull.length} corners: ${hull.map(name).join(', ')}. The other points are inside.`, [], Object.fromEntries(hull.map((i) => [i, 'sorted'])), {line: 'end', result: hull.map((i) => points[i])});
  return frames;
}
/** Points in a grid of 20 × 12, not too close to each other. */
export function somePoints(n = 11, random = Math.random) {
  const out = [];
  for (let k = 0; out.length < n && k < 900; k += 1) { const p = [1 + Math.floor(random() * 19), 1 + Math.floor(random() * 11)]; if (out.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 2)) out.push(p); }
  return out;
}
export const readPoints = (text) => {
  const p = String(text || '').trim().split(/[\s;]+/).filter(Boolean).map((x) => x.match(/^(\d{1,2}),(\d{1,2})$/));
  if (p.length < 3 || p.length > 16 || p.some((m) => !m || Number(m[1]) > 20 || Number(m[2]) > 12) || new Set(p.map((m) => m[0])).size < p.length) return null;
  const points = p.map((m) => [Number(m[1]), Number(m[2])]);
  return points.every((c) => turn(points[0], points[1], c) === 0) ? null : {points};
};
export const GEOMETRY = {
  hull: {name: 'Convex hull', idea: 'The smallest fence around some points: go from left to right, and remove the corners that turn the wrong way.', lesson: '/concepts/graphs-text-and-geometry/points-in-the-plane', data: {points: [[2, 5], [4, 2], [5, 8], [7, 5], [9, 10], [10, 4], [12, 7], [14, 2], [16, 9], [18, 5]]}, run: convexHull, read: readPoints},
};
