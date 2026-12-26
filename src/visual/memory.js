/** Structures that remember something in a clever way, recorded step by step for /visualizer: a stack of brackets, a trie, a Bloom filter and an LRU cache. */
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const PAIR = {'(': ')', '[': ']', '{': '}'};

export function brackets({text}) {
  const frames = []; const stack = []; const letters = [...text]; let deepest = 1;
  { let d = 0; for (const c of letters) { d = PAIR[c] ? d + 1 : Math.max(0, d - 1); deepest = Math.max(deepest, d); } }
  const frame = (t, i, state, rest = {}, top = '') => frames.push({text: t, rows: [{name: 'Text', cells: letters.map((c, k) => ({t: c, s: k === i ? state : k < i ? 'out' : ''}))}, {name: 'Stack: the brackets that are open, with the top on the right', plain: true, cells: Array.from({length: deepest}, (_, k) => ({t: stack[k] || '', s: k === stack.length - 1 ? top : ''}))}], at: i >= 0 && i < letters.length ? {i} : {}, vars: {open: stack.length}, ...rest});
  frame('Read the brackets from left to right. The stack is empty.', -1, '', {line: 'init'});
  for (let i = 0; i < letters.length; i += 1) {
    const c = letters[i];
    if (PAIR[c]) { stack.push(c); frame(`${c} opens: push it.`, i, 'key', {line: 'push'}, 'key'); continue; }
    if (!stack.length) { frame(`${c} closes, and there is nothing open: not balanced.`, i, 'wrong', {line: 'empty', result: false}); return frames; }
    const top = stack.at(-1); const ok = PAIR[top] === c;
    const ask = {q: `${c} closes, and the top of the stack is ${top}. Do they match?`, options: ['Yes', 'No'], answer: ok ? 'Yes' : 'No'};
    if (!ok) { frame(`${c} closes, but the last one that was opened is ${top}: they do not match. Not balanced.`, i, 'wrong', {line: 'different', result: false, ask}, 'wrong'); return frames; }
    stack.pop();
    frame(`${c} closes ${top}, the last one that was opened: pop it.`, i, 'sorted', {line: 'pop', ask});
  }
  frame(stack.length ? `The text is over, and ${plural(stack.length, 'bracket is', 'brackets are')} still open: not balanced.` : 'The text is over, and nothing is open: balanced.', letters.length, '', {line: 'end', result: !stack.length}, 'wrong');
  return frames;
}

export function trie({words, prefix}) {
  const frames = []; const nodes = [{id: '', parent: null, label: '•', word: false}];
  const at = (id) => nodes.find((n) => n.id === id);
  // each letter in alphabetical order, as in the figure
  const list = (marks) => { const out = []; const go = (n) => { out.push({id: n.id, parent: n.parent, label: n.label, sub: n.word ? n.id : undefined, s: marks[n.id] || ''}); nodes.filter((x) => x.parent === n.id).sort((a, b) => (a.label < b.label ? -1 : 1)).forEach(go); }; go(nodes[0]); return out; };
  const frame = (text, marks = {}, rest = {}) => frames.push({text, tree: list(marks), nodes: nodes.length - 1, vars: {}, ...rest});
  const path = (id) => Object.fromEntries(Array.from({length: id.length}, (_, i) => [id.slice(0, i), 'compare']));
  frame('The tree has only its root. Each path from it will be the beginning of some word.', {}, {line: 'init'});
  for (const w of words) for (let i = 1; i <= w.length; i += 1) {
    const id = w.slice(0, i); const end = i === w.length; let fresh = false;
    if (!at(id)) { nodes.push({id, parent: id.slice(0, -1), label: w[i - 1], word: false}); fresh = true; }
    if (end) at(id).word = true;
    frame(`Add “${w}”: ${fresh ? `${w[i - 1]} is new` : `there is already ${/[aefhilmnorsx]/.test(w[i - 1]) ? 'an' : 'a'} ${w[i - 1]} here`}.${end ? ` The word finishes here: mark it.` : ''}`, {...path(id), [id]: fresh ? 'sorted' : 'key'}, {line: end ? 'mark' : fresh ? 'new' : 'walk', vars: {word: w}, start: i === 1, ask: i > 1 || nodes.length > 2 ? {q: `Add “${w}”. After “${id.slice(0, -1) || 'the root'}”, is there already a node for ${w[i - 1]}?`, options: ['Yes', 'No'], answer: fresh ? 'No' : 'Yes'} : undefined});
  }
  if (prefix) {
    for (let i = 1; i <= prefix.length; i += 1) {
      const id = prefix.slice(0, i);
      if (!at(id)) { frame(`Which words begin with “${prefix}”? There is no way to go on after “${id.slice(0, -1)}”: none.`, path(id), {line: 'none', result: []}); return frames; }
      frame(`Which words begin with “${prefix}”? Follow its letters: ${prefix[i - 1]}.`, {...path(id), [id]: 'key'}, {line: 'follow'});
    }
    const found = nodes.filter((n) => n.word && n.id.startsWith(prefix)).map((n) => n.id).sort();
    frame(`Everything below begins with “${prefix}”: ${found.join(', ')}. We have not looked at the other words.`, {...path(prefix), ...Object.fromEntries(nodes.filter((n) => n.id.startsWith(prefix)).map((n) => [n.id, 'sorted']))}, {line: 'collect', result: found});
  }
  return frames;
}

/** The hash functions of the lesson, one for each i. */
export function position(text, i, size) {
  let h = Math.imul(i, 0x9E3779B1);
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 15;
  return (h >>> 0) % size;
}
export function bloom({words, questions, size = 16, functions = 3}) {
  const bits = Array(size).fill(0); const frames = [];
  const frame = (text, state = () => '', rest = {}) => frames.push({text, rows: [{name: `${size} bits`, cells: bits.map((b, i) => ({t: String(b), s: state(i) || (b ? 'rest' : '')}))}], at: {}, vars: {ones: bits.filter(Boolean).length}, ...rest});
  const places = (w) => Array.from({length: functions}, (_, i) => position(w, i + 1, size));
  const say = (p) => `${p.slice(0, -1).join(', ')} and ${p.at(-1)}`;
  frame(`${size} bits, all of them 0, and ${functions} hash functions. The words themselves will not be stored.`, undefined, {line: 'init'});
  for (const w of words) {
    const p = places(w); const already = p.filter((x) => bits[x]).length; p.forEach((x) => { bits[x] = 1; });
    frame(`Add “${w}”. Its functions say ${say(p)}: set those bits to 1.${already ? ' Some were already 1.' : ''}`, (i) => (p.includes(i) ? 'swap' : ''), {line: 'add'});
  }
  const results = [];
  for (const w of questions) {
    const p = places(w); const zero = p.filter((x) => !bits[x]); const yes = !zero.length; const lie = yes && !words.includes(w); results.push(yes);
    const ask = {q: `Is “${w}” there? Its functions say ${say(p)}, and those bits are ${say(p.map((x) => bits[x]))}.`, options: ['Surely not', 'Probably yes'], answer: yes ? 'Probably yes' : 'Surely not'};
    frame(yes ? `“${w}”: positions ${say(p)}, all of them 1. Probably yes.${lie ? ' But it was never added: other words set those bits. It is a false positive.' : ''}` : `“${w}”: positions ${say(p)}. There is a 0 in ${zero[0]}, so it was never added: surely not.`, (i) => (p.includes(i) ? (bits[i] ? 'sorted' : 'wrong') : ''), {line: yes ? 'yes' : 'no', ask, falsePositive: lie});
  }
  frame(`It answers with ${size} bits, however long the words are. It may be wrong when it says yes, but never when it says no.`, undefined, {line: 'end', result: results});
  return frames;
}

export function lru({uses, places}) {
  const frames = []; let cache = []; let hits = 0; let misses = 0;
  const frame = (text, i, state = {}, rest = {}) => frames.push({text, rows: [{name: 'What is asked for', cells: uses.map((t, k) => ({t, s: k === i ? 'key' : k < i ? 'out' : ''}))}, {name: 'Cache, from the oldest use to the newest', plain: true, cells: Array.from({length: places}, (_, k) => ({t: cache[k] || '', s: state[cache[k]] || ''}))}], at: i >= 0 && i < uses.length ? {now: i} : {}, hits, misses, vars: {}, ...rest});
  frame(`The cache has ${plural(places, 'place')}, and it is empty.`, -1, {}, {line: 'init'});
  uses.forEach((x, i) => {
    const there = cache.includes(x); const ask = {q: `The cache has ${cache.join(', ') || 'nothing'}, from the oldest use. ${x} is asked for. Is it there?`, options: ['Yes', 'No'], answer: there ? 'Yes' : 'No'};
    if (there) { hits += 1; cache = [...cache.filter((y) => y !== x), x]; frame(`${x} is in the cache. Now it is the most recent one: it goes to the end.`, i, {[x]: 'sorted'}, {line: 'hit', ask}); return; }
    misses += 1; const oldest = cache.length === places ? cache[0] : null;
    if (oldest) { frame(`${x} is not in the cache, and it is full. ${oldest} has not been used for the longest time: it leaves.`, i, {[oldest]: 'wrong'}, {line: 'out', ask}); cache = cache.slice(1); }
    cache = [...cache, x]; frame(`${oldest ? '' : `${x} is not in the cache. `}Bring ${x} from the slow place, and put it at the end.`, i, {[x]: 'swap'}, {line: 'put', ask: oldest ? undefined : ask});
  });
  frame(`${plural(hits, 'time')} it was in the cache, and ${plural(misses, 'time')} it was not.`, uses.length, {}, {line: 'end', result: [hits, misses]});
  return frames;
}

const wordsOf = (text, max, length) => { const p = String(text || '').trim().toLowerCase().split(/[\s,;]+/).filter(Boolean); return p.length && p.length <= max && p.every((w) => /^[a-z]+$/.test(w) && w.length <= length) ? [...new Set(p)] : null; };
export const BRACKETS = {
  brackets: {name: 'Balanced brackets', idea: 'A stack: each bracket that closes must match the last one that was opened.', lesson: '/concepts/first-steps/stacks-and-queues#a-problem-for-a-stack-balanced-brackets', data: {text: '{[()]}'}, run: brackets, read: (t) => { const text = String(t || '').replace(/\s/g, ''); return /^[()[\]{}]{1,16}$/.test(text) ? {text} : null; }},
};
export const MEMORY = {
  trie: {name: 'Trie', idea: 'A tree of letters: words with the same beginning share the path. It is what completes what you type.', lesson: '/concepts/advanced-data-structures/tries#the-code', data: {words: ['car', 'card', 'care', 'cat', 'do', 'dog'], prefix: 'car'}, run: trie, read: (a, p) => { const words = wordsOf(a, 8, 7); const q = String(p || '').trim().toLowerCase(); return words && /^[a-z]{0,7}$/.test(q) ? {words, prefix: q} : null; }},
  bloom: {name: 'Bloom filter', idea: 'Remembers if something was added without storing it. It is never wrong when it says no.', lesson: '/concepts/large-data-and-online-decisions/data-that-passes-once#bloom-filters-remembering-without-storing', data: {words: ['cat', 'dog'], questions: ['cat', 'cow', 'bat']}, run: bloom, read: (a, q) => { const words = wordsOf(a, 8, 12); const questions = wordsOf(q, 8, 12); return words && questions ? {words, questions} : null; }},
  lru: {name: 'LRU cache', idea: 'A few places close at hand. When they are full, what has not been used for the longest time leaves.', lesson: '/concepts/large-data-and-online-decisions/deciding-without-the-future#an-lru-cache-in-constant-time', data: {uses: ['A', 'B', 'C', 'A', 'D', 'A', 'B'], places: 3}, run: lru, read: (a, n) => { const uses = String(a || '').toUpperCase().split(/[\s,;]+/).join('').split(''); const places = Number(n); return uses.length && uses.length <= 16 && uses.every((x) => /[A-Z]/.test(x)) && places >= 1 && places <= 6 ? {uses, places} : null; }},
};
