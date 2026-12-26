/**
 * Algorithms that go through an array, recorded step by step for /visualizer:
 * searching, two pointers, windows, the maximum subarray and counting sort. They
 * start with the example of their lesson.
 *
 * Frame: {text, rows: [{name, cells: [{t, s}]}], at: {name: position in the first
 * row}, band: [from, to] of the first row, line, vars, ask, comparisons}.
 */
const yesNo = (q, yes, rest) => ({q, options: ['Yes', 'No'], answer: yes ? 'Yes' : 'No', ...rest});
const cells = (list, state = () => '') => list.map((t, i) => ({t: String(t), s: state(i)}));

export function sequential({list, value}) {
  const frames = []; let comparisons = 0;
  const frame = (text, i, state, rest) => frames.push({text, rows: [{name: 'Array', cells: cells(list, (k) => (k < i ? 'out' : k === i ? state : ''))}], at: i < list.length ? {i} : {}, comparisons, vars: {i, value}, ...rest});
  frame(`Look for ${value}, from the first element.`, 0, '', {line: 'init'});
  for (let i = 0; i < list.length; i += 1) {
    comparisons += 1;
    if (list[i] === value) {
      frame(`Position ${i}: it is ${value}. Found.`, i, 'sorted', {line: 'yes', result: i});
      return frames;
    }
    frame(`Position ${i}: ${list[i]} is not ${value}. Go on.`, i, 'compare', {line: 'cmp'});
  }
  frame(`The end of the array, and ${value} has not appeared: it is not there. It took ${comparisons} comparisons to be sure.`, list.length, '', {line: 'no', result: -1});
  return frames;
}

export function binary({list, value}) {
  const frames = []; let comparisons = 0; let left = 0; let right = list.length - 1;
  const frame = (text, rest = {}, k = -1, state = '') => frames.push({
    text, rows: [{name: 'Sorted array', cells: cells(list, (i) => (i === k ? state : i < left || i > right ? 'out' : ''))}],
    at: {...(left <= right ? {left, right} : {}), ...(k >= 0 ? {k} : {})}, band: left <= right ? [left, right] : undefined, comparisons, vars: {left, right, ...(k >= 0 ? {k} : {}), value}, ...rest,
  });
  frame(`Look for ${value}. It can be in any position, from ${left} to ${right}.`, {line: 'init'});
  while (left <= right) {
    const k = left + Math.floor((right - left) / 2);
    const n = right - left + 1;
    frame(`The central position is ${k}, with ${list[k]}.`, {line: 'middle', ask: {q: `The interval goes from ${left} to ${right}. Which position do we look at?`, number: k}}, k, 'key');
    comparisons += 1;
    if (list[k] === value) { frame(`${list[k]} is the value. Found in position ${k}, with ${comparisons} ${comparisons === 1 ? 'look' : 'looks'}.`, {line: 'yes', result: k}, k, 'sorted'); return frames; }
    const goRight = value > list[k];
    const ask = {q: `${value}, and in the center there is ${list[k]}. Which half do we keep?`, options: ['Left', 'Right'], answer: goRight ? 'Right' : 'Left'};
    if (goRight) left = k + 1; else right = k - 1;
    const rest = Math.max(0, right - left + 1);
    frame(`${value} is ${goRight ? 'larger' : 'smaller'} than ${list[k]}: discard ${n - rest} ${n - rest === 1 ? 'element' : 'elements'}. ${rest === 0 ? 'None is' : rest === 1 ? 'One is' : `${rest} are`} left.`, {line: goRight ? 'right' : 'left', ask});
  }
  frame(`The interval is empty, so ${value} is not in the array. It took ${comparisons} ${comparisons === 1 ? 'look' : 'looks'}.`, {line: 'no', result: -1});
  return frames;
}

export function pairs({list, value}) {
  const frames = []; let low = 0; let high = list.length - 1; let comparisons = 0;
  const frame = (text, rest = {}, state = 'compare') => frames.push({
    text, rows: [{name: 'Sorted array', cells: cells(list, (i) => (i < low || i > high ? 'out' : i === low || i === high ? state : ''))}], at: {low, high}, comparisons, vars: {low, high, target: value}, ...rest,
  });
  frame(`Look for two elements that add up to ${value}: one position at each end.`, {line: 'init'}, 'key');
  while (low < high) {
    const total = list[low] + list[high]; comparisons += 1;
    const sum = `${list[low]} + ${list[high]} = ${total}`;
    if (total === value) { frame(`${sum}. Found.`, {line: 'yes', result: [low, high]}, 'sorted'); return frames; }
    const small = total < value;
    frame(`${sum}, too ${small ? 'small' : 'large'}. With any other one, ${small ? list[low] : list[high]} would give even ${small ? 'less' : 'more'}.`, {line: 'cmp'});
    const ask = {q: `${sum}, and we want ${value}. Which position moves?`, options: ['low', 'high'], answer: small ? 'low' : 'high'};
    if (small) low += 1; else high -= 1;
    frame(small ? `Discard ${list[low - 1]}, and move low forward.` : `Discard ${list[high + 1]}, and move high back.`, {line: small ? 'low' : 'high', ask}, 'key');
  }
  frame('The two positions meet: there is no such pair.', {line: 'no', result: null}, '');
  return frames;
}

export function slidingWindow({list, value: k}) {
  const frames = []; let total = 0; let best = 0; let bestAt = 0;
  const frame = (text, from, state = {}, rest = {}) => frames.push({
    text, rows: [{name: 'Array', cells: cells(list, (i) => state[i] || (i >= from && i < from + k ? 'key' : ''))}], band: [from, from + k - 1], at: {}, vars: {k, total, best}, ...rest,
  });
  for (let i = 0; i < k; i += 1) total += list[i];
  best = total;
  frame(`Add up the first ${k}: ${list.slice(0, k).join(' + ')} = ${total}. For now, it is the best.`, 0, {}, {line: 'init'});
  for (let i = k; i < list.length; i += 1) {
    const before = total; total += list[i] - list[i - k];
    frame(`${list[i]} enters and ${list[i - k]} leaves: ${before} + ${list[i]} − ${list[i - k]} = ${total}.`, i - k + 1, {[i]: 'sorted', [i - k]: 'wrong'}, {line: 'move', ask: {q: `The sum is ${before}. ${list[i]} enters, and ${list[i - k]} leaves. What is the new sum?`, number: total}});
    if (total > best) { best = total; bestAt = i - k + 1; frame(`${total} is the best one so far.`, i - k + 1, {}, {line: 'best'}); }
  }
  const win = Object.fromEntries(Array.from({length: k}, (_, i) => [bestAt + i, 'sorted']));
  frame(`The best window starts in position ${bestAt}, with ${best}. Each element was added once and subtracted once at most.`, bestAt, win, {line: 'end', result: best});
  return frames;
}

export function subarray({list}) {
  const frames = []; const here = []; let best = list[0]; let start = 0; let win = [0, 0];
  const frame = (text, i, rest = {}, state = 'key') => frames.push({
    text, rows: [{name: 'Array', cells: cells(list, (p) => (p >= start && p <= i ? state : ''))}, {name: 'Best that ends here', cells: list.map((_, p) => ({t: p < here.length ? String(here[p]) : '', s: p === i && here.length > p ? 'key' : p === win[1] && here.length > p ? 'sorted' : ''}))}],
    band: [start, i], at: {i}, vars: {'ending here': here.at(-1), best}, ...rest,
  });
  here.push(list[0]);
  frame(`At the beginning there is only ${list[0]}.`, 0, {line: 'init'});
  for (let i = 1; i < list.length; i += 1) {
    const before = here.at(-1); const x = list[i]; const extend = before + x > x;
    const now = Math.max(x, before + x);
    here.push(now);
    if (!extend) start = i;
    const better = now > best;
    if (better) { best = now; win = [start, i]; }
    frame(`${extend ? `The best one before is ${before}, positive: extend it, ${before} + ${x < 0 ? `(${x})` : x} = ${now}.` : `The best one before is ${before}, and it does not help: start again with ${x}.`}${better ? ` ${now} is the best so far.` : ''}`, i, {line: 'step', ask: yesNo(`The best one that ends before is ${before}, and now comes ${x}. Do we extend it?`, extend)});
  }
  start = win[0];
  frames.push({
    text: `The maximum subarray is ${list.slice(win[0], win[1] + 1).join(', ')}: it adds up to ${best}.`, band: win, at: {}, line: 'end', vars: {best}, result: best,
    rows: [{name: 'Array', cells: cells(list, (p) => (p >= win[0] && p <= win[1] ? 'sorted' : ''))}, {name: 'Best that ends here', cells: cells(here, (p) => (p === win[1] ? 'sorted' : ''))}],
  });
  return frames;
}

export function counting({list}) {
  const k = Math.max(...list) + 1; const frames = []; const count = Array(k).fill(0); const out = Array(list.length).fill('');
  const frame = (text, a, c, o, rest) => frames.push({
    text, rows: [{name: 'Array', cells: cells(list, a)}, {name: 'Counters: how many of each value', cells: cells(count, c)}, {name: 'Result', cells: cells(out, o)}], at: {}, ...rest,
  });
  const no = () => '';
  frame(`The values go from 0 to ${k - 1}: ${k} counters, all of them at 0.`, no, no, no, {line: 'init'});
  list.forEach((x, i) => {
    count[x] += 1;
    frame(`There is a ${x}: its counter goes up to ${count[x]}.`, (p) => (p === i ? 'key' : p < i ? 'out' : ''), (p) => (p === x ? 'swap' : ''), no, {line: 'count', vars: {x}, ask: i > 0 ? {q: `The next element is ${x}. What will its counter be?`, number: count[x]} : undefined});
  });
  let position = 0;
  for (let x = 0; x < k; x += 1) {
    if (!count[x]) { frame(`There is no ${x}.`, () => 'out', (p) => (p === x ? 'wrong' : p < x ? 'out' : ''), (p) => (p < position ? 'sorted' : ''), {line: 'none', vars: {x, position}}); continue; }
    const from = position;
    for (let t = 0; t < count[x]; t += 1) { out[position] = x; position += 1; }
    frame(`Write ${x} ${count[x] === 1 ? 'once' : count[x] === 2 ? 'twice' : `${count[x]} times`}.`, () => 'out', (p) => (p === x ? 'swap' : p < x ? 'out' : ''), (p) => (p >= from && p < position ? 'swap' : p < from ? 'sorted' : ''), {line: 'write', vars: {x, position}, ask: x > 0 ? {q: `The counter of ${x} is ${count[x]}. In which position do we write the first ${x}?`, number: from} : undefined});
  }
  frame('Sorted, without comparing any element with another.', no, no, () => 'sorted', {line: 'end', result: [...out]});
  return frames;
}

/** Radix sort: ten queues, one digit at a time, from the last one. */
export function radix({list}) {
  const frames = []; let a = [...list]; const digits = String(Math.max(...a)).length; const queues = Array.from({length: 10}, () => []);
  const NAMES = ['units', 'tens', 'hundreds'];
  const frame = (text, state, marks, rest) => frames.push({text, rows: [{name: 'Array', cells: cells(a, state)}], at: {}, table: queues.map((q, i) => ({s: marks.at === i ? 'key' : '', items: q.map((t, k) => ({t, s: marks.at === i && k === q.length - 1 ? 'swap' : ''}))})), ...rest});
  frame(`The largest number has ${digits} ${digits === 1 ? 'digit' : 'digits'}: ${digits} ${digits === 1 ? 'pass' : 'passes'}. There is a queue for each digit, from 0 to 9.`, () => '', {}, {line: 'init'});
  for (let d = 0; d < digits; d += 1) {
    a.forEach((x, i) => {
      const digit = Math.floor(x / 10 ** d) % 10; queues[digit].push(x);
      frame(`${x}: the digit of the ${NAMES[d]} is ${digit}. It goes to queue ${digit}.`, (k) => (k === i ? 'key' : k < i ? 'out' : ''), {at: digit}, {line: 'put', pass: d + 1, ask: {q: `Now, by the ${NAMES[d]}. To which queue does ${x} go?`, number: digit}});
    });
    a = queues.flat(); queues.forEach((q) => { q.length = 0; });
    frame(`Collect the queues in order, from 0 to 9. The numbers are sorted by their last ${d ? `${d + 1} digits` : 'digit'}.`, () => 'swap', {}, {line: 'collect', collected: true});
  }
  frame('Sorted, digit by digit, without comparing any number with another.', () => 'sorted', {}, {line: 'end', result: a});
  return frames;
}

/** The longest run of letters without repetitions. */
export function letters({text}) {
  const list = [...text]; const frames = []; const seen = {}; let start = 0; let best = 0; let win = [0, -1];
  const frame = (t, end, state = {}, rest = {}) => frames.push({text: t, rows: [{name: 'Text', cells: cells(list, (i) => state[i] || (i >= start && i <= end ? 'key' : i < start ? 'out' : ''))}], at: end >= 0 && end < list.length ? {start, end} : {}, band: end >= start ? [start, Math.min(end, list.length - 1)] : undefined, vars: {start, best}, ...rest});
  frame('The window is empty. Its right end will always move forward.', -1, {}, {line: 'init'});
  list.forEach((c, end) => {
    const inside = seen[c] !== undefined && seen[c] >= start; const before = seen[c];
    const ask = end ? {q: `The window has ${list.slice(start, end).join('')}. Now ${c} comes. Is it already in the window?`, options: ['Yes', 'No'], answer: inside ? 'Yes' : 'No'} : undefined;
    if (inside) { frame(`${c} is already in the window, in position ${before}.`, end, {[before]: 'wrong', [end]: 'wrong'}, {line: 'repeated', ask}); start = before + 1; }
    seen[c] = end; const size = end - start + 1; const better = size > best; if (better) { best = size; win = [start, end]; }
    frame(`${inside ? `The window now starts in position ${start}, just after it` : `${c} enters the window`}. It has ${size}${better ? ', the longest so far' : ''}.`, end, {}, {line: better ? 'best' : 'enter', ask: inside ? undefined : ask});
  });
  start = win[0];
  frame(`The longest run is ${list.slice(win[0], win[1] + 1).join('')}, with ${best}. Neither end has ever gone back.`, list.length, Object.fromEntries(list.map((_, i) => [i, i >= win[0] && i <= win[1] ? 'sorted' : 'out'])), {line: 'end', band: win, result: best});
  return frames;
}

/** Quickselect: the median, with the partition of the repository (the pivot is the central element). */
export function quickselect({list}) {
  const a = [...list]; const k = Math.floor(a.length / 2); const frames = []; let left = 0; let right = a.length - 1; let comparisons = 0;
  const frame = (text, state = {}, rest = {}, at = {}) => frames.push({text, rows: [{name: 'Array', cells: cells(a, (i) => state[i] || (i < left || i > right ? 'out' : ''))}], at: {k, ...at}, band: [left, right], comparisons, vars: {left, right, k}, ...rest});
  const swap = (i, j) => { [a[i], a[j]] = [a[j], a[i]]; };
  frame(`The median would be in position ${k}, if the array were sorted. We look only for that one.`, {[k]: 'compare'}, {line: 'init'});
  while (left < right) {
    const center = Math.floor((left + right) / 2); const pivot = a[center];
    swap(left, center);
    frame(`The pivot is the one in the center, ${pivot}. Put it at the beginning.`, {[left]: 'key'}, {line: 'pivot', pivot: true});
    let s = left;
    for (let i = left + 1; i <= right; i += 1) {
      comparisons += 1; const small = a[i] <= pivot;
      if (small) { s += 1; swap(s, i); }
      frame(small ? `${a[s]} is not larger than ${pivot}: it goes to the left part.` : `${a[i]} is larger than ${pivot}: it stays on the right.`, {[left]: 'key', ...Object.fromEntries(Array.from({length: s - left}, (_, x) => [left + 1 + x, 'compare'])), [small ? s : i]: small ? 'swap' : 'wrong'}, {line: small ? 'small' : 'large'}, {i});
    }
    swap(left, s);
    frame(`The pivot goes between the two parts: ${pivot} is in position ${s}, its final one.`, {[s]: 'sorted'}, {line: 'place'}, {p: s});
    const ask = {q: `${pivot} is in its final position, ${s}, and we want position ${k}. Where do we go on?`, options: ['Left part', 'Right part', 'We have finished'], answer: s === k ? 'We have finished' : s > k ? 'Left part' : 'Right part'};
    if (s === k) { frame(`${s} is the position that we wanted: the median is ${pivot}. It took ${comparisons} comparisons, and the rest is not sorted.`, {[k]: 'sorted'}, {line: 'found', ask, result: pivot}); return frames; }
    const gone = s > k ? right - s + 1 : s - left + 1;
    if (s > k) right = s - 1; else left = s + 1;
    frame(`We want position ${k}, so go on in the ${s > k ? 'left' : 'right'} part. Discard ${gone} ${gone === 1 ? 'element' : 'elements'} without sorting them.`, {}, {line: s > k ? 'left' : 'right', ask});
  }
  frame(`Only one is left: the median is ${a[k]}. It took ${comparisons} comparisons.`, {[k]: 'sorted'}, {line: 'one', result: a[k]});
  return frames;
}

const numbers = (text, min, max, low = 0, high = 99) => {
  const p = String(text || '').trim().split(/[\s,;]+/).filter(Boolean);
  return p.length >= min && p.length <= max && p.every((x) => /^-?\d{1,2}$/.test(x) && Number(x) >= low && Number(x) <= high) ? p.map(Number) : null;
};
const sorted = (l) => l && [...l].sort((a, b) => a - b);
const one = (text, low, high) => { const x = String(text ?? '').trim(); return /^-?\d{1,3}$/.test(x) && Number(x) >= low && Number(x) <= high ? Number(x) : null; };
const both = (list, value) => (list && value !== null ? {list, value} : null);

const SEARCH = '/concepts/analysis-of-algorithms/searching-case-studies';
const REPEATED = '/concepts/brute-force/avoiding-repeated-work';
export const MAX_ARRAY = 16;
export const ARRAY_ALGORITHMS = {
  sequential: {name: 'Sequential search', idea: 'Looks at the elements one by one, until it finds the value or reaches the end. The array may be in any order.', lesson: `${SEARCH}#sequential-search`, data: {list: [27, 3, 44, 15, 60, 7, 31, 18, 51, 11], value: 31}, run: sequential, fields: ['Array', 'Look for'],
    read: (a, v) => both(numbers(a, 1, MAX_ARRAY), one(v, 0, 99)), error: `Write up to ${MAX_ARRAY} whole numbers from 0 to 99, and the one to look for.`},
  binary: {name: 'Binary search', idea: 'In a sorted array, looks at the center and discards the half where the value cannot be.', lesson: `${SEARCH}#binary-dichotomous-search`, data: {list: [3, 7, 11, 15, 18, 22, 27, 31, 36, 40, 44, 51, 56, 60, 68, 75], value: 56}, run: binary, fields: ['Array', 'Look for'],
    read: (a, v) => both(sorted(numbers(a, 1, MAX_ARRAY)), one(v, 0, 99)), error: `Write up to ${MAX_ARRAY} whole numbers from 0 to 99, and the one to look for. They will be sorted.`},
  pairs: {name: 'Two pointers', idea: 'Two elements of a sorted array with a given sum: one position at each end, and each step discards one element.', lesson: `${REPEATED}#two-pointers-discard-without-looking`, data: {list: [1, 3, 4, 6, 8, 11], value: 10}, run: pairs, fields: ['Array', 'Sum'],
    read: (a, v) => both(sorted(numbers(a, 2, MAX_ARRAY)), one(v, 0, 200)), error: `Write from 2 to ${MAX_ARRAY} whole numbers from 0 to 99, and a sum. They will be sorted.`},
  window: {name: 'Sliding window', idea: 'The largest sum of k consecutive elements: from one window to the next, one element enters and another one leaves.', lesson: `${REPEATED}#a-window-of-fixed-size`, data: {list: [4, 2, 7, 1, 3, 5, 6], value: 3}, run: slidingWindow, fields: ['Array', 'Size of the window'],
    read: (a, v) => { const list = numbers(a, 1, MAX_ARRAY); return list && both(list, one(v, 1, list.length)); }, error: `Write up to ${MAX_ARRAY} whole numbers from 0 to 99, and a size that is not larger than the array.`},
  subarray: {name: 'Maximum subarray', idea: 'Kadane: at each position, the best sum that ends there either extends the previous one or starts again.', lesson: '/concepts/divide-and-conquer/maximum-subarray#a-better-question-on', data: {list: [3, -5, 4, -1, 2, 1, -6, 3]}, run: subarray, fields: ['Array'],
    read: (a) => { const list = numbers(a, 1, MAX_ARRAY, -99); return list && {list}; }, error: `Write up to ${MAX_ARRAY} whole numbers from −99 to 99.`},
  letters: {name: 'Window of variable size', idea: 'The longest run of letters without repetitions. If a letter is repeated, the window starts just after it.', lesson: `${REPEATED}#a-window-that-grows-and-shrinks`, data: {text: 'programming'}, run: letters, fields: ['Text'],
    read: (t) => { const text = String(t || '').trim().toLowerCase(); return /^[a-z]{1,16}$/.test(text) ? {text} : null; }, error: 'Write from 1 to 16 letters, without spaces.'},
  quickselect: {name: 'Quickselect', idea: 'The median without sorting: after each partition of Quicksort, only one of the two parts matters.', lesson: '/concepts/divide-and-conquer/majority-mode-and-median#the-median', data: {list: [4, 5, 6, 1, 3, 2, 7]}, run: quickselect, fields: ['Array'],
    read: (a) => { const list = numbers(a, 1, MAX_ARRAY); return list && {list}; }, error: `Write up to ${MAX_ARRAY} whole numbers from 0 to 99.`},
};
/** It is in the group of sorting, but it works on counters and not on exchanges. */
export const COUNTING = {
  counting: {name: 'Counting sort', idea: 'Counts how many times each value appears, and writes each one as many times. It never compares two elements.', lesson: '/concepts/sorting/sorting-without-comparisons#counting-sort', data: {list: [3, 1, 0, 3, 1, 3]}, run: counting, fields: ['Array'],
    read: (a) => { const list = numbers(a, 1, MAX_ARRAY, 0, 11); return list && {list}; }, error: `Write up to ${MAX_ARRAY} whole numbers from 0 to 11: it needs one counter for each value.`},
  radix: {name: 'Radix sort', idea: 'Sorts by the last digit, then by the one before, and so on. Each pass keeps the order of the previous ones.', lesson: '/concepts/sorting/sorting-without-comparisons#radix-sort', data: {list: [170, 45, 75, 90, 802, 24, 2, 66]}, run: radix, fields: ['Array'],
    read: (a) => { const p = String(a || '').trim().split(/[\s,;]+/).filter(Boolean); return p.length && p.length <= 12 && p.every((x) => /^\d{1,3}$/.test(x)) ? {list: p.map(Number)} : null; }, error: 'Write up to 12 whole numbers from 0 to 999.'},
};
