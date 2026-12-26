/** Recursion, recorded step by step for /visualizer: the tree of calls, with and without memory, and the towers of Hanoi. */
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const MAX_STEPS = 7; export const MAX_DISCS = 5;

/** In how many ways can we climb n steps, one or two at a time? */
function climb(n, memory) {
  const frames = []; const tree = []; const known = new Map(); const seen = new Set(); let calls = 0;
  const frame = (text, rest) => frames.push({
    text, tree: tree.map((x) => ({...x})), calls,
    ...(memory ? {rows: [{name: 'Memory: the answers that we know', cells: Array.from({length: n + 1}, (_, i) => ({t: known.has(i) ? String(known.get(i)) : '', s: known.has(i) ? 'sorted' : ''}))}], at: {}} : {}), ...rest,
  });
  const ways = (k, parent) => {
    calls += 1;
    const me = {id: calls, parent, label: String(k), s: 'key'};
    if (parent !== null) tree.find((x) => x.id === parent).s = 'swap';
    tree.push(me);
    const back = (value, text, rest) => {
      me.s = 'sorted'; me.sub = `= ${value}`;
      if (parent !== null) tree.find((x) => x.id === parent).s = 'key';
      frame(text, rest);
      return value;
    };
    const asked = {q: `What does ways(${k}) return?`};
    if (k <= 1) { seen.add(k); return back(1, `ways(${k}): nothing left to decide, so it returns 1.`, {line: 'base'}); }
    if (memory && known.has(k)) return back(known.get(k), `ways(${k}) is in the memory: it returns ${known.get(k)}, without any more calls.`, {line: 'known', ask: {q: `ways(${k}) again. How many more calls does it need?`, number: 0}});
    frame(!memory && seen.has(k) ? `ways(${k}) again. We already knew the answer, but the program does not remember it: it repeats all the work.` : `ways(${k}) needs ways(${k - 1}) and ways(${k - 2}). First, ways(${k - 1}).`, {line: 'call', repeated: seen.has(k)});
    seen.add(k);
    const a = ways(k - 1, me.id); const b = ways(k - 2, me.id);
    known.set(k, a + b);
    return back(a + b, `ways(${k}) = ${a} + ${b} = ${a + b}.${memory ? ' Write it down.' : ''}`, {line: 'sum', ask: {...asked, q: `The two calls have returned ${a} and ${b}. ${asked.q}`, number: a + b}});
  };
  const total = ways(n, null);
  frame(`There ${total === 1 ? 'is one way' : `are ${total} ways`} of climbing ${plural(n, 'step')}. It took ${plural(calls, 'call')}, for ${plural(Math.max(1, n + (n > 1 ? 1 : 0)), 'different question')}.`, {line: 'end', result: total});
  return frames;
}
export const callTree = ({n}) => climb(n, false);
export const withMemory = ({n}) => climb(n, true);

export function hanoi({n}) {
  const frames = []; const rods = {source: Array.from({length: n}, (_, i) => n - i), work: [], target: []}; const stack = []; let moves = 0;
  const frame = (text, rest = {}) => frames.push({text, rods: Object.entries(rods).map(([name, discs]) => ({name, discs: [...discs]})), moves, lists: [{name: 'Calls that are waiting', items: stack.map(([k, a, b]) => ({t: `${plural(k, 'disc')}: ${a} → ${b}`, s: 'wait'}))}], ...rest});
  const others = Object.keys(rods);
  const moveDisc = (from, to, line, big) => {
    const disc = rods[from].pop(); rods[to].push(disc); moves += 1;
    frame(`Move disc ${disc} from ${from} to ${to}.${big ? ` It was the largest one of its ${big}, and now it is in its place.` : ''}`, {line, disc, ask: {q: `Disc ${disc} is going to move from ${from}. Where?`, options: others.filter((r) => r !== from), answer: to}});
  };
  const move = (k, from, help, to) => {
    if (k === 1) { moveDisc(from, to, 'one'); return; }
    frame(`To move ${k} discs from ${from} to ${to}, first the ${plural(k - 1, 'disc', 'discs')} on top must go to ${help}.`, {line: 'call'});
    stack.push([k, from, to]);
    move(k - 1, from, to, help);
    moveDisc(from, to, 'big', k);
    move(k - 1, help, from, to);
    stack.pop();
  };
  frame(`${plural(n, 'disc')} on the source rod. Never put a disc on top of a smaller one.`, {});
  move(n, 'source', 'work', 'target');
  frame(`Done, with ${plural(moves, 'move')}: 2^${n} − 1. One disc more would need ${2 * moves + 1}.`, {line: 'end', result: moves});
  return frames;
}

const upTo = (max) => (text) => { const x = String(text ?? '').trim(); return /^\d$/.test(x) && Number(x) >= 1 && Number(x) <= max ? {n: Number(x)} : null; };
export const RECURSION = {
  calls: {name: 'The tree of calls', idea: 'In how many ways can you climb n steps, one or two at a time? Each call makes two more.', lesson: '/concepts/first-steps/recursion#two-calls-from-a-line-to-a-tree', data: {n: 5}, run: callTree, sizes: [2, 3, 4, 5, 6, 7], read: upTo(MAX_STEPS)},
  memo: {name: 'Calls with memory', idea: 'The same question, but each answer is written down. No question is calculated twice.', lesson: '/concepts/dynamic-programming/dynamic-programming-method', data: {n: 6}, run: withMemory, sizes: [2, 3, 4, 5, 6, 7], read: upTo(MAX_STEPS)},
  hanoi: {name: 'Towers of Hanoi', idea: 'To move a tower: move all but the largest disc out of the way, then that disc, and then the others on top.', lesson: '/concepts/divide-and-conquer/classic-problems#the-towers-of-hanoi', data: {n: 3}, run: hanoi, sizes: [1, 2, 3, 4, 5], read: upTo(MAX_DISCS)},
};
