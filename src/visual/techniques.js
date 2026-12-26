/** Greedy algorithms and searches in a tree of decisions, recorded step by step for /visualizer. */
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// -- Activity selection ---------------------------------------------------------------

export function activities({requests}) {
  // the names go by start, as in the figure of the lesson
  const named = [...requests].sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([from, to], i) => ({name: String.fromCharCode(65 + i), from, to, s: ''}));
  const list = [...named].sort((a, b) => a.to - b.to || a.from - b.from);
  const frames = []; let free = null; let chosen = 0;
  const frame = (text, rest = {}) => frames.push({text, bars: list.map((x) => ({...x, ...(rest.now === x.name ? {now: true} : {})})), free, vars: {'free from': free ?? '−∞', accepted: chosen}, ...rest});
  frame('Sort the requests by the time at which they end.', {line: 'sort'});
  for (const x of list) {
    const yes = free === null || x.from >= free;
    const ask = {q: `${x.name} goes from ${x.from} to ${x.to}${free === null ? '' : `, and the room is free from ${free}`}. Is it accepted?`, options: ['Yes', 'No'], answer: yes ? 'Yes' : 'No'};
    x.s = yes ? 'sorted' : 'out';
    const before = free;
    if (yes) { free = x.to; chosen += 1; }
    frame(yes ? `${x.name} starts at ${x.from}${before === null ? ', and the room is empty' : `, and the room is free from ${before}`}: accept it. Now the room is free from ${x.to}.` : `${x.name} starts at ${x.from}, but the room is busy until ${free}: reject it.`, {line: yes ? 'yes' : 'no', ask, now: x.name});
  }
  frame(`${plural(chosen, 'activity is', 'activities are')} accepted: ${list.filter((x) => x.s === 'sorted').map((x) => x.name).join(', ')}. No other choice accepts more.`, {line: 'end', result: chosen});
  return frames;
}

// -- Huffman ----------------------------------------------------------------------------

export function huffman({text}) {
  const frames = []; const nodes = []; let id = 0;
  const count = new Map(); for (const c of text) count.set(c, (count.get(c) || 0) + 1);
  // from the least frequent; if there is a tie, the one that was made first
  let queue = [...count].sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1)).map(([c, f]) => { const x = {id: id += 1, letter: c, f, kids: []}; nodes.push(x); return x; });
  const codes = [];
  const listOf = (marks, bits) => {
    const out = [];
    const go = (x, parent, side) => { out.push({id: x.id, parent, label: x.letter || String(x.f), sub: x.letter ? `${x.f}${x.f === 1 ? ' time' : ' times'}` : undefined, s: marks[x.id] || '', edge: parent !== null && bits ? String(side) : undefined, leaf: Boolean(x.letter)}); x.kids.forEach((k, i) => go(k, x.id, i)); };
    queue.forEach((x) => go(x, null));
    return out;
  };
  const say = (x) => (x.letter ? `${x.letter} (${x.f})` : `the tree of ${x.f}`);
  const frame = (t, marks = {}, rest = {}, bits = false) => frames.push({text: t, tree: listOf(marks, bits), lists: [{name: 'Trees, from the smallest frequency', items: queue.map((x) => ({t: x.letter ? `${x.letter} ${x.f}` : String(x.f), s: marks[x.id] ? 'wait' : ''}))}, {name: 'Codes', items: codes.map((t2) => ({t: t2, s: 'done'}))}], ...rest});
  frame(`Count the letters of ${text}, and sort them from the least frequent.`, {}, {line: 'count'});
  while (queue.length > 1) {
    const [a, b] = queue;
    frame(`The two smallest ones are ${say(a)} and ${say(b)}.`, {[a.id]: 'key', [b.id]: 'key'}, {line: 'take'});
    const x = {id: id += 1, f: a.f + b.f, kids: [a, b]};
    const rest = queue.slice(2); const at = rest.findIndex((y) => y.f > x.f);
    queue = at === -1 ? [...rest, x] : [...rest.slice(0, at), x, ...rest.slice(at)];
    frame(`Join them: ${a.f} + ${b.f} = ${x.f}. The new tree goes to its place among the others.`, {[x.id]: 'sorted', [a.id]: 'compare', [b.id]: 'compare'}, {line: 'join', joined: true, ask: {q: `The two smallest frequencies are ${a.f} and ${b.f}. Which is that of the new tree?`, number: x.f}});
  }
  let bits = 0;
  const walk = (x, code) => { if (x.letter) { const c = code || '0'; bits += c.length * x.f; codes.push(`${x.letter} ${c}`); } x.kids.forEach((k, i) => walk(k, code + i)); };
  frame('There is only one tree left. Going down to the left is a 0, and to the right, a 1.', {}, {line: 'one'}, true);
  walk(queue[0], '');
  const all = Object.fromEntries(nodes.filter((x) => x.letter).map((x) => [x.id, 'sorted']));
  frame(`The most frequent letters have the shortest codes. ${text} takes ${plural(bits, 'bit')}, instead of ${8 * text.length} with 8 for each letter.`, all, {line: 'codes', result: bits}, true);
  return frames;
}

// -- Subset sum --------------------------------------------------------------------------

export function subsets({list: v, target: c}) {
  const n = v.length; const frames = []; const tree = []; const found = []; const taken = []; let calls = 0;
  const remaining = Array(n + 1).fill(0); for (let i = n - 1; i >= 0; i -= 1) remaining[i] = v[i] + remaining[i + 1];
  const frame = (text, rest = {}, level = -1) => frames.push({
    text, tree: tree.map((x) => ({...x})), calls, at: level >= 0 && level < n ? {level} : {},
    rows: [{name: 'Numbers', cells: v.map((t, i) => ({t: String(t), s: taken[i] ? 'sorted' : level > i ? 'out' : level === i ? 'key' : ''}))}], vars: {found: found.length}, ...rest,
  });
  const yesNo = (q, yes) => ({q, options: ['Yes', 'No'], answer: yes ? 'Yes' : 'No'});
  const go = (level, total, parent, take) => {
    calls += 1;
    const me = {id: calls, parent, label: String(total), s: 'key', edge: parent === null ? undefined : take ? `+${v[level - 1]}` : 'no', dashed: parent !== null && !take};
    tree.push(me); const up = parent === null ? null : tree.find((x) => x.id === parent); if (up) up.s = 'swap';
    const leave = () => { if (me.s !== 'sorted') me.s = ''; if (up) up.s = 'key'; };
    if (total === c) { me.s = 'sorted'; found.push(v.filter((_, i) => taken[i])); frame(`The sum is ${c}: ${found.at(-1).join(' + ')} is a solution. The numbers are positive, so there is no need to go on.`, {line: 'found', found: true}, level); leave(); return; }
    if (level === n) { frame(`There are no more numbers, and the sum is ${total}.`, {line: 'found'}, level); leave(); return; }
    const x = v[level];
    const fits = total + x <= c; const reach = total + remaining[level + 1] >= c;
    frame(parent === null ? `Decide about the numbers in order. First, ${x}: take it or leave it.` : `${take ? `Take ${v[level - 1]}` : `Leave ${v[level - 1]}`}: the sum is ${total}. Now, ${x}.`, {line: parent === null ? 'start' : take ? 'take' : 'leave'}, level);
    if (fits) { taken[level] = true; go(level + 1, total + x, me.id, true); taken[level] = false; } else frame(`${total} + ${x} = ${total + x} is more than ${c}: do not take ${x}.`, {line: 'much', cut: true, ask: yesNo(`The sum is ${total}, and we want ${c}. Can we take ${x}?`, false)}, level);
    if (reach) go(level + 1, total, me.id, false); else frame(`Without ${x}, all the others only give ${total} + ${remaining[level + 1]} = ${total + remaining[level + 1]}, and we want ${c}: do not go on.`, {line: 'little', cut: true, ask: yesNo(`Without ${x}, the sum is ${total}, and the numbers that remain add up to ${remaining[level + 1]}. Can we still reach ${c}?`, false)}, level);
    leave();
  };
  go(0, 0, null);
  frame(`${found.length ? `${plural(found.length, 'solution')}: ${found.map((s) => s.join(' + ')).join('; ')}` : 'There is no solution'}. It took ${plural(calls, 'call')}. The complete tree has ${2 ** (n + 1) - 1}.`, {line: 'end', result: found});
  return frames;
}

// -- Minimax with alpha-beta ----------------------------------------------------------------

/** My three moves, and the three answers of the rival to each one. */
export function alphaBeta({leaves}) {
  const frames = []; let looked = 0; let alpha = -Infinity; let beta = Infinity; const INF = (x) => (x === Infinity ? '∞' : x === -Infinity ? '−∞' : x);
  const tree = [{id: 'me', parent: null, label: '?', s: 'swap', sub: 'me: max'}];
  for (let i = 0; i < 3; i += 1) { tree.push({id: `r${i}`, parent: 'me', label: '?', s: '', sub: i === 0 ? 'rival: min' : undefined}); for (let j = 0; j < 3; j += 1) tree.push({id: `l${i}${j}`, parent: `r${i}`, label: '·', s: '', box: true}); }
  const at = (id) => tree.find((x) => x.id === id);
  const frame = (text, rest = {}) => frames.push({text, tree: tree.map((x) => ({...x})), looked, vars: {alpha: INF(alpha), beta: INF(beta)}, ...rest});
  frame('I have three moves, and my rival, three answers to each one. I want the largest value, and my rival, the smallest.', {line: 'init'});
  for (let i = 0; i < 3; i += 1) {
    const r = at(`r${i}`); beta = Infinity; r.s = 'key'; at('me').s = 'swap';
    frame(`${['First', 'Second', 'Third'][i]} move: what will my rival answer?${i ? ` I already have a ${alpha}.` : ''}`, {line: 'rival'});
    for (let j = 0; j < 3; j += 1) {
      const x = leaves[3 * i + j]; const leaf = at(`l${i}${j}`); looked += 1;
      const lower = x < beta; const before = beta; beta = Math.min(beta, x);
      leaf.label = String(x); leaf.s = 'compare'; r.label = j < 2 ? `≤${beta}` : String(beta);
      const cut = beta <= alpha; const last = j === 2;
      frame(`This answer is worth ${x}. ${before === Infinity ? `My rival will get ${x} or less.` : lower ? `It is better for my rival: ${beta} or less.` : `My rival already had ${beta}.`}`, {line: 'leaf', ask: j ? {q: `My rival had ${before}, and this answer is worth ${x}. How much is this move worth for now?`, number: beta} : undefined});
      leaf.s = beta === x ? 'swap' : '';
      if (last) break;
      if (cut) {
        r.s = 'wrong';
        for (let k = j + 1; k < 3; k += 1) { at(`l${i}${k}`).s = 'out'; at(`l${i}${k}`).cut = true; }
        frame(`This move is worth ${beta} or less, and I already have ${alpha}: I will not choose it. The ${plural(2 - j, 'answer', 'answers')} that ${j === 1 ? 'remains does' : 'remain do'} not matter.`, {line: 'cut', cut: true, ask: {q: `This move is worth ${beta} or less, and I already have ${alpha}. Do we look at the other answers?`, options: ['Yes', 'No'], answer: 'No'}});
        break;
      }
    }
    if (r.s === 'wrong') continue;
    const better = beta > alpha; if (better) { tree.filter((x) => x.id[0] === 'r' && x.s === 'sorted').forEach((x) => { x.s = ''; }); alpha = beta; at('me').label = `≥${alpha}`; }
    r.s = better ? 'sorted' : '';
    frame(better ? `This move is worth ${beta}${i ? ', better than what I had' : ''}: I have a ${beta} guaranteed.` : `This move is worth ${beta}, and I already have ${alpha}.`, {line: 'best'});
  }
  at('me').label = String(alpha); at('me').s = 'sorted';
  frame(`The game is worth ${alpha} for me. We have looked at ${looked} of the 9 final positions.`, {line: 'end', result: alpha});
  return frames;
}

// -- Branch and bound -------------------------------------------------------------------------

/** Task assignment: agents a, b, c, d; the last two are decided together, as in the lesson. */
export function assignment({cost}) {
  const n = cost.length; const frames = []; const tree = [{id: 'root', parent: null, label: 'start', s: '', assign: []}]; const names = 'abcd'; let order = 0; let expanded = 0;
  const sum = (as) => as.reduce((x, t, i) => x + cost[i][t], 0);
  const free = (as) => cost.map((_, t) => t).filter((t) => !as.includes(t));
  const best = (as) => free(as).map((t) => cost.map((row, i) => [i, row[t]]).filter(([i]) => i >= as.length).reduce((x, y) => (y[1] < x[1] ? y : x))); // for each free task, its cheapest free agent
  const bound = (as) => sum(as) + best(as).reduce((x, [, c]) => x + c, 0);
  const diagonal = cost.reduce((x, r, i) => x + r[i], 0); const other = cost.reduce((x, r, i) => x + r[n - 1 - i], 0);
  let limit = Math.min(diagonal, other); let solution = diagonal <= other ? cost.map((_, i) => i) : cost.map((_, i) => n - 1 - i);
  let live = [];
  const grid = (as, whole) => cost.map((r, i) => r.map((c, t) => ({t: String(c), s: as?.[i] === t ? 'sorted' : as && !whole && i >= as.length && free(as).includes(t) && best(as)[free(as).indexOf(t)][0] === i ? 'compare' : as && (i < as.length || as.includes(t)) ? 'out' : ''})));
  const frame = (text, rest = {}, as = null, whole = false) => frames.push({text, tree: tree.map(({assign, ...x}) => ({...x})), grid: grid(as, whole), lists: [{name: 'Live nodes, from the best bound', items: live.map((x) => ({t: `${x.name} ${x.bound}`, s: 'wait'}))}], expanded, vars: {limit}, ...rest});
  const nameOf = (as) => as.map((t, i) => `${names[i]}${t + 1}`).join(' ');
  frame(`The two diagonals are valid assignments, and cost ${diagonal} and ${other}. So the best one costs ${limit} or less: that is the first limit.`, {line: 'limit'});
  live = [{node: tree[0], as: [], bound: bound([]), name: 'start', k: 0}];
  while (live.length) {
    const x = live[0];
    if (x.bound >= limit) { live.forEach((y) => { y.node.s = 'out'; }); const m = live.length; live = []; frame(`The best live node cannot cost less than ${x.bound}, and we already have a solution of ${limit}: stop, without expanding the ${plural(m, 'node')} that ${m === 1 ? 'remains' : 'remain'}.`, {line: 'stop'}); break; }
    const ask = live.length > 1 ? {q: 'Which live node do we expand now?', options: live.slice(0, 4).map((y) => `${y.name} (${y.bound})`).sort(), answer: `${x.name} (${x.bound})`} : undefined;
    live = live.slice(1); expanded += 1; x.node.s = 'key';
    frame(x.as.length ? `Expand ${x.name}, the live node with the best bound, ${x.bound}.` : `Expand the root: which task does ${names[0]} do?`, {line: 'expand', ask}, x.as);
    for (const t of free(x.as)) {
      const as = [...x.as, t]; const last = as.length === n - 1; if (last) as.push(free(as)[0]);
      const b = last ? sum(as) : bound(as); const label = last ? `${names[n - 2]}${t + 1} ${names[n - 1]}${as[n - 1] + 1}` : `${names[as.length - 1]}${t + 1}`;
      const node = {id: `n${order += 1}`, parent: x.node.id, label, sub: String(b), s: 'compare'}; tree.push(node);
      const no = b >= limit;
      if (last) {
        node.s = no ? 'wrong' : 'sorted';
        const before = limit; if (!no) { tree.filter((y) => y !== node && y.s === 'sorted').forEach((y) => { y.s = ''; }); limit = b; solution = as; }
        frame(no ? `${nameOf(as)} is complete, and costs ${b}: not better than ${limit}.` : `${nameOf(as)} is complete, and costs ${b}, less than ${before}: it is the new limit.`, {line: 'solution', solution: !no}, as, true);
      } else {
        const sorted = () => { live.push({node, as, bound: b, name: nameOf(as), k: order}); live.sort((p, q) => p.bound - q.bound || p.k - q.k); };
        if (!no) sorted(); else node.s = 'wrong';
        frame(`${nameOf(as)}: ${sum(as)} assigned, and at least ${best(as).map(([, c]) => c).join(' + ')} for the other tasks. Bound: ${b}. ${no ? `It is not less than ${limit}: prune it.` : 'It stays alive.'}`, {line: no ? 'prune' : 'child', ask: {q: `The bound of ${nameOf(as)} is ${b}, and the limit is ${limit}. Is it pruned?`, options: ['Yes', 'No'], answer: no ? 'Yes' : 'No'}}, as);
        if (!no) node.s = '';
      }
    }
    x.node.s = x.node.s === 'key' ? 'swap' : x.node.s;
  }
  frame(`The best assignment is ${nameOf(solution)}, and costs ${limit}. We have expanded ${plural(expanded, 'node')}.`, {line: 'end', result: limit}, solution, true);
  return frames;
}

// -- Fractional knapsack ---------------------------------------------------------------------

export function fraction({weights, values, capacity}) {
  const items = weights.map((w, i) => ({n: i + 1, w, v: values[i], r: values[i] / w, part: null})).sort((a, b) => b.r - a.r || a.n - b.n);
  const frames = []; let load = 0; let worth = 0; const round = (x) => String(Math.round(x * 100) / 100); const bars = [];
  const rowsOf = [['Weight', (x) => x.w], ['Value', (x) => x.v], ['Value of each unit', (x) => round(x.r)], ['How much we take', (x) => (x.part === null ? '' : round(x.part))]];
  const frame = (text, now, rest = {}) => frames.push({text, bars: [{name: `room for ${capacity}`, from: 0, to: capacity, s: load === capacity ? 'out' : ''}, ...bars.map((b) => ({...b}))], free: load, vars: {weight: load, value: round(worth)}, at: {},
    names: rowsOf.map(([name]) => name), columns: items.map((x) => String(x.n)), grid: rowsOf.map(([, f]) => items.map((x, i) => ({t: String(f(x)), s: i === now ? 'key' : x.part ? 'sorted' : x.part === 0 ? 'out' : ''}))), ...rest});
  frame('Calculate the value of each unit of weight, and sort the objects from the best one.', -1, {line: 'sort'});
  items.forEach((x, i) => {
    const left = capacity - load; const take = Math.min(left, x.w); const from = load;
    const ask = {q: `There is room for ${left}, and object ${x.n} weighs ${x.w}. What do we do?`, options: ['Take it all', 'Take a part', 'Leave it'], answer: !take ? 'Leave it' : take === x.w ? 'Take it all' : 'Take a part'};
    x.part = take / x.w; load += take; worth += x.part * x.v;
    if (take) bars.push({name: `object ${x.n}`, from, to: load, s: 'sorted'});
    frame(!take ? `The knapsack is full: leave object ${x.n}.` : take === x.w ? `Object ${x.n} fits: take it all. The weight is ${load}, and the value, ${round(worth)}.` : `Only ${take} of the ${x.w} of object ${x.n} fit: take ${round(x.part)} of it. The value is ${round(worth)}.`, i, {line: !take ? 'full' : take === x.w ? 'all' : 'part', ask});
  });
  frame(`The knapsack has a value of ${round(worth)}. No other choice gives more, because no unit of weight could be worth more.`, -1, {line: 'end', result: Math.round(worth * 1e6) / 1e6});
  return frames;
}

// -- Multiplying matrices --------------------------------------------------------------------

export function matrixChain({sizes}) {
  const n = sizes.length - 1; const names = 'ABCDEFG'; const cost = Array.from({length: n}, (_, i) => Array.from({length: n}, (__, j) => (i === j ? 0 : null))); const cut = cost.map((r) => r.map(() => -1)); const frames = [];
  const say = (x) => x.toLocaleString('en-US');
  const show = (i, j) => (i === j ? names[i] : cut[i][j] < 0 ? names.slice(i, j + 1) : `(${show(i, cut[i][j])}${show(cut[i][j] + 1, j)})`);
  const frame = (text, marks = {}, rest = {}) => frames.push({text, grid: cost.map((r, i) => r.map((c, j) => ({t: c === null ? '' : say(c), s: marks[`${i}-${j}`] || (j < i ? 'out' : '')}))), names: [...names.slice(0, n)], lists: [{name: 'Matrices', items: Array.from({length: n}, (_, i) => ({t: `${names[i]}: ${sizes[i]} × ${sizes[i + 1]}`, s: rest.from !== undefined && i >= rest.from && i <= rest.to ? 'wait' : ''}))}], ...rest});
  frame('Each cell is the lowest cost of multiplying from one matrix to another. A matrix on its own costs nothing.', {}, {line: 'init'});
  for (let len = 2; len <= n; len += 1) for (let i = 0; i + len <= n; i += 1) {
    const j = i + len - 1;
    for (let k = i; k < j; k += 1) {
      const last = sizes[i] * sizes[k + 1] * sizes[j + 1]; const total = cost[i][k] + cost[k + 1][j] + last; const before = cost[i][j]; const better = before === null || total < before;
      const ask = before === null ? undefined : {q: `${names.slice(i, j + 1)}: we had ${say(before)}. Splitting it into ${show(i, k)} and ${show(k + 1, j)} costs ${say(cost[i][k])} + ${say(cost[k + 1][j])} + ${say(last)}. Is it better?`, options: ['Yes', 'No'], answer: better ? 'Yes' : 'No'};
      if (better) { cost[i][j] = total; cut[i][j] = k; }
      frame(`${names.slice(i, j + 1)} as ${show(i, k)} by ${show(k + 1, j)}: ${say(cost[i][k])} + ${say(cost[k + 1][j])} + ${sizes[i]} · ${sizes[k + 1]} · ${sizes[j + 1]} = ${say(total)}${before === null ? '' : better ? `, better than ${say(before)}` : `, not better than ${say(before)}`}.`, {[`${i}-${k}`]: 'compare', [`${k + 1}-${j}`]: 'compare', [`${i}-${j}`]: better ? 'sorted' : 'wrong'}, {line: better ? 'better' : 'try', from: i, to: j, length: k === i && i === 0, ask});
    }
  }
  frame(`The best order is ${show(0, n - 1)}, with ${say(cost[0][n - 1])} multiplications of numbers.`, {[`0-${n - 1}`]: 'sorted'}, {line: 'end', result: cost[0][n - 1]});
  return frames;
}

// -- Permutations ------------------------------------------------------------------------------

export function permutations({n}) {
  const frames = []; const tree = []; const sol = []; const used = Array(n).fill(false); let found = 0; let calls = 0;
  const frame = (text, rest = {}) => frames.push({text, tree: tree.map((x) => ({...x})), found, calls, at: {}, vars: {level: sol.length}, rows: [{name: 'The permutation', cells: Array.from({length: n}, (_, i) => ({t: sol[i] === undefined ? '' : String(sol[i]), s: sol.length === n ? 'sorted' : i === sol.length - 1 ? 'key' : ''}))}], ...rest});
  const go = (parent, label) => {
    calls += 1; const me = {id: calls, parent, label, s: 'key'}; const up = tree.find((x) => x.id === parent); if (up) up.s = 'swap'; tree.push(me);
    if (sol.length === n) { found += 1; me.s = 'sorted'; frame(`There is an element in each place: ${sol.join(' ')}. It is permutation number ${found}.`, {line: 'found', complete: true}); up.s = 'key'; return; }
    if (parent === null) frame(`Place the elements from 0 to ${n - 1}, one position at a time. Nothing is placed yet.`, {line: 'start'});
    else frame(`Put ${label} in position ${sol.length - 1}. ${used.filter((u) => !u).length === 1 ? 'Only one is' : `${used.filter((u) => !u).length} are`} left.`, {line: 'choose'});
    for (let i = 0; i < n; i += 1) {
      if (used[i]) continue;
      used[i] = true; sol.push(i); go(me.id, String(i)); sol.pop(); used[i] = false;
      const next = Array.from({length: n}, (_, k) => k).find((k) => k > i && !used[k]);
      frame(`Take ${i} away from position ${sol.length}${next === undefined ? '. There are no more to try here: go back' : `, and try ${next}`}.`, {line: 'undo', ask: {q: `We take ${i} away from position ${sol.length}. ${sol.length ? `Before it there is ${sol.join(' ')}. ` : ''}What is next?`, options: [...Array.from({length: n}, (_, k) => k).filter((k) => k > i && !used[k]).map((k) => `Try ${k}`), 'Go back'], answer: next === undefined ? 'Go back' : `Try ${next}`}});
    }
    me.s = ''; if (up) up.s = 'key';
  };
  go(null, '·');
  frame(`${found} permutations of ${n} elements, with ${calls} calls.`, {line: 'end', result: found});
  return frames;
}

// -- Sudoku ---------------------------------------------------------------------------------------

/** The one of the lesson, with 4 × 4 cells and the digits from 1 to 4, so that all the steps can be seen. */
export function sudoku({given}) {
  const frames = []; const grid = [...given]; let writes = 0; let backs = 0; const N = 4;
  const why = (cell, v) => { const r = Math.floor(cell / N); const c = cell % N; for (let i = 0; i < 16; i += 1) { if (grid[i] !== v || i === cell) continue; const [x, y] = [Math.floor(i / N), i % N]; if (x === r) return ['row', i]; if (y === c) return ['column', i]; if (x >> 1 === r >> 1 && y >> 1 === c >> 1) return ['box', i]; } return null; };
  const frame = (text, marks = {}, rest = {}) => frames.push({text, sudoku: grid.map((v, i) => ({t: v ? String(v) : '', given: Boolean(given[i]), s: marks[i] || ''})), writes, backs, ...rest});
  if (grid.some((v, i) => v && why(i, v))) { frame('Two of the given digits contradict each other: there is nothing to solve.', Object.fromEntries(grid.map((v, i) => [i, v && why(i, v) ? 'wrong' : ''])), {line: 'load', result: null}); return frames; }
  frame('Each row, each column and each 2 × 2 box must have the digits from 1 to 4.', {}, {line: 'load'});
  const solve = () => {
    const cell = grid.indexOf(0); if (cell === -1) return true;
    const where = `row ${Math.floor(cell / N) + 1}, column ${(cell % N) + 1}`;
    for (let v = 1; v <= N; v += 1) {
      const no = why(cell, v); const ask = {q: `First empty cell: ${where}. Can it be a ${v}?`, options: ['Yes', 'No'], answer: no ? 'No' : 'Yes'};
      if (no) { frame(`${v} is already in the ${no[0]} of ${where}.`, {[cell]: 'key', [no[1]]: 'wrong'}, {line: 'no', ask}); continue; }
      grid[cell] = v; writes += 1; frame(`Write a ${v} in ${where}.`, {[cell]: 'sorted'}, {line: 'write', ask});
      if (solve()) return true;
      grid[cell] = 0; backs += 1; frame(`With ${v} in ${where}, there is no way to go on: erase it.`, {[cell]: 'wrong'}, {line: 'erase', back: true});
    }
    frame(`No digit fits in ${where}. Go back to the previous one.`, {[cell]: 'wrong'}, {line: 'back'});
    return false;
  };
  const ok = solve();
  frame(ok ? `Solved, with ${plural(writes, 'digit')} written and ${plural(backs, 'step')} back.` : 'It has no solution.', ok ? Object.fromEntries(given.map((v, i) => [i, v ? '' : 'sorted'])) : {}, {line: 'end', result: ok ? [...grid] : null});
  return frames;
}

// -- What the reader writes ---------------------------------------------------------------------

const numbers = (text, min, max, low, high) => { const p = String(text || '').trim().split(/[\s,;]+/).filter(Boolean); return p.length >= min && p.length <= max && p.every((x) => /^\d{1,2}$/.test(x) && Number(x) >= low && Number(x) <= high) ? p.map(Number) : null; };
/** '8-11 9-10': up to 10 requests, from 0 to 24. */
export const readRequests = (text) => {
  const p = String(text || '').trim().split(/[\s,;]+/).filter(Boolean).map((x) => x.match(/^(\d{1,2})[-–](\d{1,2})$/));
  if (!p.length || p.length > 10 || p.some((m) => !m || Number(m[1]) >= Number(m[2]) || Number(m[2]) > 24)) return null;
  return {requests: p.map((m) => [Number(m[1]), Number(m[2])])};
};
export const readWord = (text) => { const t = String(text || '').trim().toUpperCase(); return /^[A-Z]{2,16}$/.test(t) && new Set(t).size >= 2 && new Set(t).size <= 8 ? {text: t} : null; };
export const readSubset = (a, c) => { const list = numbers(a, 1, 6, 1, 99); const target = numbers(c, 1, 1, 1, 99); return list && target && new Set(list).size === list.length ? {list, target: target[0]} : null; };
export const readLeaves = (text) => { const leaves = numbers(text, 9, 9, 0, 99); return leaves && {leaves}; };
export const readCosts = (text) => { const p = numbers(text, 16, 16, 1, 99); return p && {cost: [0, 1, 2, 3].map((i) => p.slice(4 * i, 4 * i + 4))}; };

export const GREEDY = {
  activities: {name: 'Activity selection', idea: 'As many activities as possible in the same room: always the one that ends first.', lesson: '/concepts/greedy-algorithms/classic-problems#the-meeting-room', data: {requests: [[8, 11], [9, 10], [10, 12], [11, 14], [12, 13], [13, 16], [15, 17], [16, 18]]}, run: activities},
  huffman: {name: 'Huffman coding', idea: 'Short codes for the frequent letters: joins the two least frequent trees until there is only one.', lesson: '/concepts/greedy-algorithms/huffman-story#how-to-build-the-tree-step-by-step', data: {text: 'CARRERA'}, run: huffman},
  fraction: {name: 'Fractional knapsack', idea: 'Objects that can be broken: take first those whose units of weight are worth the most.', lesson: '/concepts/greedy-algorithms/classic-problems#the-knapsack-problem', data: {weights: [10, 20, 30, 40, 50], values: [20, 30, 66, 40, 60], capacity: 100}, run: fraction},
};
export const CHAIN = {
  chain: {name: 'Multiplying matrices', idea: 'In which order is it cheapest to multiply several matrices? From the short groups to the long ones.', lesson: '/concepts/dynamic-programming/intervals-subsets-and-trees', data: {sizes: [10, 100, 5, 50, 20]}, run: matrixChain},
};
export const readFraction = (w, v, c) => { const weights = numbers(w, 1, 7, 1, 99); const values = numbers(v, 1, 7, 1, 99); const x = String(c || '').trim(); return weights && values && weights.length === values.length && /^\d{1,3}$/.test(x) && Number(x) >= 1 && Number(x) <= 300 ? {weights, values, capacity: Number(x)} : null; };
export const readSizes = (text) => { const p = String(text || '').trim().split(/[\s,;]+/).filter(Boolean); return p.length >= 3 && p.length <= 7 && p.every((x) => /^\d{1,3}$/.test(x) && Number(x) >= 1) ? {sizes: p.map(Number)} : null; };
export const readSudoku = (text) => { const t = String(text || '').replace(/[\s|]/g, '').replace(/[.\-_]/g, '0'); return /^[0-4]{16}$/.test(t) ? {given: [...t].map(Number)} : null; };
export const DECISIONS = {
  permutations: {name: 'Permutations', idea: 'All the orders of some elements: choose one, go on with the others, and take it away to try the next one.', lesson: '/concepts/backtracking/classic-problems#permutations', data: {n: 3}, run: permutations, sizes: [2, 3, 4], read: (t) => { const n = Number(String(t).trim()); return [2, 3, 4].includes(n) ? {n} : null; }},
  subsets: {name: 'Subset sum', idea: 'Which numbers add up to a target? Each one is taken or left, and hopeless branches are cut.', lesson: '/concepts/backtracking/classic-problems#subset-sum', data: {list: [1, 2, 3, 4, 5], target: 10}, run: subsets},
  sudoku: {name: 'Sudoku', idea: 'Fills the first empty cell with a digit that fits, and goes back when there is none. Here, with 4 × 4 cells.', lesson: '/concepts/backtracking/tours-assignments-and-sudoku#sudoku', data: {given: [4, 0, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 0, 0, 0, 3]}, run: sudoku},
  alphabeta: {name: 'Minimax with alpha-beta', idea: 'Chooses a move thinking that the rival will also choose well, and does not look at what cannot change the result.', lesson: '/concepts/backtracking/games-and-minimax#alpha-beta-pruning', data: {leaves: [5, 3, 8, 2, 7, 9, 6, 4, 1]}, run: alphaBeta},
  assignment: {name: 'Branch and bound', idea: 'Four agents and four tasks, at the lowest cost: always expands the most promising node, and prunes those that cannot win.', lesson: '/concepts/branch-and-bound/classic-problems#task-assignment', data: {cost: [[11, 12, 18, 40], [14, 15, 13, 22], [11, 17, 19, 23], [17, 14, 20, 28]]}, run: assignment},
};
