/**
 * The sorting algorithms of the course, recorded step by step. The same traces
 * feed the questions of /practice and the pictures of /visualizer.
 *
 * Each function returns a list of frames: {a, text, ...marks}. `a` is the array
 * at that moment, and the marks are positions: `compare`, `swap`, `sorted` (in
 * their final place), `key`, `range` ([from, to]) and `aux`. A frame with `pass`
 * is the end of a pass. For the visualizer, `line` is the line of the pseudocode
 * (src/visual/code.js), `vars` the variables, and `ask` a question for the mode
 * "Predict". The code follows the lessons (chapter 5).
 */
import {choices, row} from './helpers.js';

class Recorder {
  constructor(list) {
    this.a = [...list];
    this.frames = [];
    this.comparisons = 0;
    this.writes = 0;
    this.sorted = new Set();
    this.frame('The array to sort.');
  }

  frame(text, marks = {}) {
    this.frames.push({a: [...this.a], text, sorted: [...this.sorted], comparisons: this.comparisons, writes: this.writes, ...marks});
  }

  compare(i, j, text, marks) {
    this.comparisons += 1;
    this.frame(text, {compare: [i, j], line: 'cmp', ...marks});
  }

  swap(i, j, text, marks) {
    [this.a[i], this.a[j]] = [this.a[j], this.a[i]];
    this.writes += 2;
    this.frame(text, {swap: [i, j], line: 'swap', ...marks});
  }

  end() {
    this.a.forEach((_, i) => this.sorted.add(i));
    this.frame('The array is sorted.', {done: true});
    return this.frames;
  }
}

/** A question for the mode "Predict": the frame is shown, without its text. */
const yesNo = (q, yes) => ({q, options: ['Yes', 'No'], answer: yes ? 'Yes' : 'No', show: true});

export function bubble(list) {
  const r = new Recorder(list);
  const {a} = r;
  let hasChange = true;
  for (let i = 1; hasChange && i < a.length; i += 1) {
    hasChange = false;
    for (let j = a.length - 1; j >= i; j -= 1) {
      const out = a[j - 1] > a[j];
      const vars = {i, j};
      r.compare(j - 1, j, out ? `${a[j - 1]} is larger than ${a[j]}: exchange them.` : `${a[j - 1]} and ${a[j]} are in order.`, {vars, ask: yesNo(`Will ${a[j - 1]} and ${a[j]} be exchanged?`, out)});
      if (out) {
        r.swap(j - 1, j, `Exchanged: ${a[j - 1]} moves to the left.`, {vars});
        hasChange = true;
      }
    }
    r.sorted.add(i - 1);
    r.frame(hasChange ? `End of pass ${i}: ${a[i - 1]} is in its final place.` : `Pass ${i} did not change anything, so the array is already sorted.`, {pass: i, line: 'pass', vars: {i}});
  }
  return r.end();
}

export function insertion(list) {
  const r = new Recorder(list);
  const {a} = r;
  for (let i = 1; i < a.length; i += 1) {
    const key = a[i];
    let j = i - 1;
    r.frame(`Take ${key}, the first element of the unsorted part.`, {key: i, range: [0, i - 1], line: 'take', vars: {i, key}});
    while (j >= 0) {
      const bigger = key < a[j];
      r.compare(j, j + 1, bigger ? `${a[j]} is larger than ${key}: it moves one position to the right.` : `${a[j]} is not larger than ${key}: the gap is found.`, {key: j + 1, range: [0, i], vars: {i, j, key}, ask: yesNo(`The key is ${key}. Will ${a[j]} move to the right?`, bigger)});
      if (!bigger) break;
      // the picture shows the key travelling to the left inside the gap
      a[j + 1] = a[j];
      a[j] = key;
      r.writes += 1;
      r.frame(`${a[j + 1]} has moved to the right.`, {key: j, range: [0, i], line: 'move', vars: {i, j: j - 1, key}});
      j -= 1;
    }
    r.writes += 1;
    r.frame(`End of pass ${i}: the first ${i + 1} elements are in order among themselves.`, {pass: i, range: [0, i], key: j + 1, line: 'pass', vars: {i, j, key}});
  }
  return r.end();
}

export function selection(list) {
  const r = new Recorder(list);
  const {a} = r;
  for (let i = 0; i < a.length - 1; i += 1) {
    let min = i;
    for (let j = i + 1; j < a.length; j += 1) {
      const less = a[j] < a[min];
      r.compare(j, min, less ? `${a[j]} is smaller than ${a[min]}: it is the new minimum.` : `${a[j]} is not smaller than ${a[min]}.`, {key: min, range: [i, a.length - 1], vars: {i, j, min}, ask: yesNo(`The smallest so far is ${a[min]}. Is ${a[j]} the new minimum?`, less)});
      if (less) min = j;
    }
    if (min !== i) r.swap(i, min, `The minimum, ${a[min]}, goes to position ${i}.`, {vars: {i, min}});
    r.sorted.add(i);
    r.frame(`End of pass ${i + 1}: ${a[i]} is in its final place.`, {pass: i + 1, line: 'pass', vars: {i}});
  }
  return r.end();
}

export function shell(list) {
  const r = new Recorder(list);
  const {a} = r;
  for (let gap = Math.floor(a.length / 2), pass = 1; gap > 0; gap = Math.floor(gap / 2), pass += 1) {
    r.frame(`Gap ${gap}: ${gap === 1 ? 'a normal insertion sort.' : `insertion sort among the elements that are ${gap} positions apart.`}`, {line: 'gap', vars: {gap}});
    for (let i = gap; i < a.length; i += 1) {
      const key = a[i];
      let j = i - gap;
      while (j >= 0) {
        const bigger = key < a[j];
        r.compare(j, j + gap, bigger ? `${a[j]} is larger than ${key}: it moves ${gap} ${gap === 1 ? 'position' : 'positions'} to the right.` : `${a[j]} is not larger than ${key}: it stays.`, {key: j + gap, vars: {gap, i, j, key}, ask: yesNo(`The gap is ${gap}, and the key is ${key}. Will ${a[j]} move to the right?`, bigger)});
        if (!bigger) break;
        a[j + gap] = a[j];
        a[j] = key;
        r.writes += 1;
        r.frame(`${a[j + gap]} has moved to the right.`, {key: j, line: 'move', vars: {gap, i, j: j - gap, key}});
        j -= gap;
      }
      r.writes += 1;
    }
    r.frame(`End of gap ${gap}.`, {pass, line: 'pass', vars: {gap}});
  }
  return r.end();
}

export function merge(list) {
  const r = new Recorder(list);
  const {a} = r;
  const sort = (left, right) => {
    if (left >= right) return;
    const center = left + Math.floor((right - left) / 2);
    sort(left, center);
    sort(center + 1, right);
    const x = a.slice(left, center + 1);
    const y = a.slice(center + 1, right + 1);
    const vars = {left, right};
    r.frame(`Merge ${row(x)} with ${row(y)}.`, {range: [left, right], line: 'merge', vars, halves: [center - left + 1, y.length]});
    let i = 0; let j = 0; let k = left;
    const put = (text, marks) => { r.writes += 1; r.frame(text, {range: [left, right], key: k, line: 'take', vars, ...marks}); k += 1; };
    // while merging, the elements not taken yet stay at the right of the range, in order
    const layout = () => { const rest = [...x.slice(i), ...y.slice(j)]; for (let t = 0; t < rest.length; t += 1) a[k + t] = rest[t]; };
    while (i < x.length && j < y.length) {
      r.comparisons += 1;
      const heads = [x[i], y[j]];
      const fromLeft = x[i] <= y[j];
      const taken = fromLeft ? x[i] : y[j];
      const other = fromLeft ? y[j] : x[i];
      if (fromLeft) i += 1; else j += 1;
      a[k] = taken;
      k += 1; layout(); k -= 1;
      put(`Between ${taken} and ${other}, take ${taken}.`, heads[0] === heads[1] ? {} : {ask: {q: `The first ones of the two halves are ${heads[0]} and ${heads[1]}. Which one is taken?`, options: heads.map(String), answer: String(taken)}});
    }
    r.writes += right + 1 - k; // the rest is copied without comparing
    r.frame(`Merged: ${row(a.slice(left, right + 1))}.`, {range: [left, right], merged: [left, right], line: 'rest', vars});
  };
  sort(0, a.length - 1);
  return r.end();
}

export function quick(list) {
  const r = new Recorder(list);
  const {a} = r;
  const order = (i, j, name) => {
    if (i === j) return;
    const out = a[i] > a[j];
    r.compare(i, j, `Median of three (${name}): ${a[i]} and ${a[j]} are ${out ? 'not in order.' : 'in order.'}`, {line: 'median'});
    if (out) r.swap(i, j, 'Exchanged.', {line: 'median'});
  };
  const sort = (left, right) => {
    if (left > right) return;
    if (left === right) { r.sorted.add(left); return; }
    const center = left + Math.floor((right - left) / 2);
    const range = [left, right];
    r.frame(`Sort positions ${left} to ${right}.`, {range, line: 'call', vars: {left, right}});
    order(left, center, 'first and center');
    order(left, right, 'first and last');
    order(center, right, 'center and last');
    if (right - left < 3) {
      for (let i = left; i <= right; i += 1) r.sorted.add(i);
      r.frame('With three elements or fewer, that is enough: they are in order.', {range, line: 'small', vars: {left, right}});
      return;
    }
    const pivot = a[center];
    r.swap(center, right, `The pivot is ${pivot}. It is hidden at the end.`, {key: right, range, line: 'hide', vars: {left, right, pivot}});
    let i = left;
    let j = right - 1;
    const at = () => ({key: right, range, vars: {left, right, pivot, i, j}});
    do {
      while (a[i] <= pivot && i < right) {
        r.compare(i, right, `${a[i]} is not larger than the pivot: go on to the right.`, {...at(), line: 'i', ask: yesNo(`i looks at ${a[i]}, and the pivot is ${pivot}. Does i go on to the right?`, true)});
        i += 1;
      }
      if (i < right) r.compare(i, right, `${a[i]} is larger than the pivot: stop here.`, {...at(), line: 'i', ask: yesNo(`i looks at ${a[i]}, and the pivot is ${pivot}. Does i go on to the right?`, false)});
      while (a[j] >= pivot && j > left) {
        r.compare(j, right, `${a[j]} is not smaller than the pivot: go on to the left.`, {...at(), line: 'j', ask: yesNo(`j looks at ${a[j]}, and the pivot is ${pivot}. Does j go on to the left?`, true)});
        j -= 1;
      }
      r.compare(j, right, `${a[j]} ${a[j] < pivot ? 'is smaller than the pivot: stop here.' : 'is the first position: stop here.'}`, {...at(), line: 'j', ...(a[j] < pivot ? {ask: yesNo(`j looks at ${a[j]}, and the pivot is ${pivot}. Does j go on to the left?`, false)} : {})});
      if (i < j) r.swap(i, j, `${a[i]} and ${a[j]} change sides.`, at());
    } while (i < j);
    r.swap(i, right, `The two positions have crossed. The pivot, ${pivot}, goes to its final place.`, {range, line: 'place', vars: {left, right, pivot, i, j}});
    r.sorted.add(i);
    sort(left, i - 1);
    sort(i + 1, right);
  };
  sort(0, a.length - 1);
  return r.end();
}

export function heap(list) {
  const r = new Recorder(list);
  const {a} = r;
  const goDown = (start, size) => {
    let parent = start;
    let child = 2 * parent + 1;
    const range = [0, size - 1];
    while (child < size) {
      if (child + 1 < size) {
        r.compare(child, child + 1, `Of the two children, ${Math.max(a[child], a[child + 1])} is the larger one.`, {key: parent, range, line: 'child', vars: {parent, size}});
        if (a[child + 1] > a[child]) child += 1;
      }
      const ok = a[parent] >= a[child];
      const vars = {parent, child, size};
      r.compare(parent, child, ok ? `${a[parent]} is not smaller than ${a[child]}: it is in its place in the heap.` : `${a[parent]} is smaller than its child ${a[child]}: it goes down.`, {range, vars, ask: yesNo(`The larger child of ${a[parent]} is ${a[child]}. Does ${a[parent]} go down?`, !ok)});
      if (ok) return;
      r.swap(parent, child, `${a[child]} goes up, and ${a[parent]} goes down.`, {range, vars});
      parent = child;
      child = 2 * parent + 1;
    }
  };
  let n = a.length;
  for (let i = Math.floor(n / 2) - 1; i >= 0; i -= 1) goDown(i, n);
  r.frame(`The array is a heap: the largest element, ${a[0]}, is at the root.`, {pass: 0, range: [0, n - 1], line: 'built', vars: {size: n}});
  let pass = 0;
  while (n > 1) {
    n -= 1;
    r.swap(0, n, `The largest one, ${a[0]}, goes to its final place.`, {line: 'out', vars: {last: n}});
    r.sorted.add(n);
    goDown(0, n);
    pass += 1;
    r.frame(`The first ${n} ${n === 1 ? 'element is' : 'elements are'} a heap again.`, {pass, range: [0, n - 1], line: 'pass', vars: {last: n}});
  }
  return r.end();
}

const SORT = '/concepts/sorting';
/** The algorithms of the visualizer, in the order of the course. */
export const ALGORITHMS = {
  bubble: {name: 'Bubble Sort', run: bubble, lesson: `${SORT}/bubble-sort`, idea: 'Compares neighbors from right to left, and exchanges those that are out of order. It stops when a pass changes nothing.'},
  insertion: {name: 'Insertion Sort', run: insertion, lesson: `${SORT}/insertion-sort`, idea: 'Takes the next element and inserts it in its place among the previous ones, which are already in order.'},
  selection: {name: 'Selection Sort', run: selection, lesson: `${SORT}/selection-sort`, idea: 'Looks for the smallest element that remains, and puts it in its final place.'},
  shell: {name: 'Shellsort', run: shell, lesson: `${SORT}/shellsort-and-heapsort`, idea: 'Insertion sort between elements that are far apart, with a gap that halves until it is 1.'},
  heap: {name: 'Heapsort', run: heap, lesson: `${SORT}/shellsort-and-heapsort`, idea: 'Builds a heap with the largest element at the root, and extracts it again and again.'},
  merge: {name: 'Mergesort', run: merge, lesson: `${SORT}/efficient-sorting`, idea: 'Sorts each half, and then merges the two sorted halves.'},
  quick: {name: 'Quicksort', run: quick, lesson: `${SORT}/quicksort`, idea: 'Puts a pivot in its final place, with the smaller ones on its left and the larger ones on its right, and repeats on each side.'},
};

/** The array after each pass (position 0: the original one). */
export function passes(name, list) {
  const out = [];
  for (const f of ALGORITHMS[name].run(list)) if (f.pass !== undefined) out[f.pass] = f.a;
  out[0] ??= [...list];
  return out;
}

// -- Questions --------------------------------------------------------------

const SIMPLE = ['bubble', 'insertion', 'selection'];

const HOW = {
  bubble: 'Each pass goes from right to left, and leaves the smallest of the remaining elements in its final place.',
  insertion: 'After k passes, the first k + 1 elements are in order among themselves, and the rest has not been touched.',
  selection: 'Each pass exchanges the smallest of the remaining elements with the first one that is not in place. Nothing else moves.',
};
const NAMES = {bubble: 'Bubble Sort (from right to left, as in the course)', insertion: 'Insertion Sort', selection: 'Selection Sort'};

export const sortingPass = {
  id: 'sorting-pass', topic: 'sorting', title: 'The array after some passes', lesson: '/concepts/sorting/the-sorting-problem',
  make(rng) {
    const name = rng.pick(SIMPLE);
    let list; let k; let all; let right; let wrong;
    do {
      list = rng.distinct(rng.int(6, 7), 1, 20);
      k = rng.int(1, 3);
      all = Object.fromEntries(SIMPLE.map((s) => [s, passes(s, list)]));
      const at = (s, i) => (all[s][i] ? row(all[s][i]) : null);
      right = at(name, k);
      wrong = [
        ...SIMPLE.filter((s) => s !== name).map((s) => ({text: at(s, k), why: `This is what ${ALGORITHMS[s].name} would give after ${k} ${k === 1 ? 'pass' : 'passes'}.`})),
        {text: at(name, k + 1), why: 'This is one pass too many.'},
        k > 1 ? {text: at(name, k - 1), why: 'One pass is missing.'} : null,
      ].filter((w) => w && w.text);
    } while (!right || right === row(list) || new Set([right, ...wrong.map((w) => w.text)]).size < 4);
    return {
      text: `**${row(list)}**\nWhat does this array look like after ${k} ${k === 1 ? 'pass' : 'passes'} of ${NAMES[name]}?`,
      ...choices(rng, right, wrong),
      explanation: `${HOW[name]} Pass by pass: ${all[name].slice(0, k + 1).map((a) => `\`${row(a)}\``).join(' → ')}.`,
      lesson: ALGORITHMS[name].lesson,
      visual: {algorithm: name, data: list},
      mono: true,
    };
  },
};

export const whichSort = {
  id: 'which-sort', topic: 'sorting', title: 'Which algorithm is it?', lesson: '/concepts/sorting/comparing-sorting-algorithms',
  make(rng) {
    const pool = ['bubble', 'insertion', 'selection', 'shell'];
    let list; let k; let name; let states;
    do {
      list = rng.distinct(8, 1, 30);
      k = rng.int(2, 3);
      name = rng.pick(pool.slice(0, 3));
      states = Object.fromEntries(pool.map((s) => [s, row((s === 'shell' ? passes(s, list).slice(1, 3) : [passes(s, list)[k] || []]).at(-1))]));
    } while (new Set(Object.values(states)).size < 4 || states[name] === row(list) || states[name] === row([...list].sort((a, b) => a - b)));
    const sign = {
      bubble: `The ${k} smallest elements are at the start, and others in the middle have also moved to the left, because all the neighbors are compared.`,
      insertion: `The first ${k + 1} elements are the same as at the beginning, but in order. The rest has not been touched.`,
      selection: `The ${k} smallest elements are at the start, and the only other changes are the exchanges that took them there.`,
    };
    const not = {
      bubble: 'With Bubble Sort, the smallest elements would be at the start, and many neighbors would have been exchanged.',
      insertion: `With Insertion Sort, only the first ${k + 1} positions could have changed.`,
      selection: 'With Selection Sort, the smallest elements would be at the start after a few exchanges, and the rest would be in its place.',
      shell: 'With Shellsort, the elements move over long distances from the first pass.',
    };
    return {
      text: `An algorithm sorts **${row(list)}**. After ${k} passes, the array is **${states[name]}**. Which one is it?`,
      ...choices(rng, ALGORITHMS[name].name, rng.shuffle(pool.filter((s) => s !== name)).map((s) => ({text: ALGORITHMS[s].name, why: not[s]}))),
      explanation: sign[name],
      lesson: ALGORITHMS[name].lesson,
      visual: {algorithm: name, data: list},
    };
  },
};

export const lastMerge = {
  id: 'last-merge', topic: 'sorting', title: 'Mergesort, before the last step', lesson: '/concepts/sorting/efficient-sorting',
  make(rng) {
    let list; let right; let wrong;
    const asc = (l) => [...l].sort((a, b) => a - b);
    do {
      list = rng.distinct(8, 1, 40);
      const by = (size) => Array.from({length: 8 / size}, (_, i) => asc(list.slice(i * size, (i + 1) * size))).flat();
      right = row(by(4));
      wrong = [
        {text: row(by(2)), why: 'Here only the pairs are in order. There is one more level of merges before the last one.'},
        {text: row(asc(list)), why: 'This is the array when the last merge has finished.'},
        {text: row([...asc(list.slice(0, 4)), ...list.slice(4)]), why: 'The right half has to be sorted too before merging.'},
        {text: row(list), why: 'This is the original array.'},
      ];
    } while (new Set([right, ...wrong.map((w) => w.text)]).size < 5);
    return {
      text: `Mergesort sorts **${row(list)}**. What does the array look like **just before the last merge**?`,
      ...choices(rng, right, wrong),
      explanation: `The last merge joins the two halves, which are already sorted: \`${right.split(' ').slice(0, 4).join(' ')}\` and \`${right.split(' ').slice(4).join(' ')}\`.`,
      visual: {algorithm: 'merge', data: list},
      mono: true,
    };
  },
};

export const radixPass = {
  id: 'radix-pass', topic: 'sorting', title: 'Radix sort, digit by digit', lesson: '/concepts/sorting/sorting-without-comparisons',
  make(rng) {
    let list; let right; let wrong;
    const by = (l, f) => l.map((x, i) => [f(x), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((t) => t[2]);
    do {
      list = rng.distinct(6, 11, 99);
      const units = by(list, (x) => x % 10);
      right = row(units);
      wrong = [
        {text: row(by(list, (x) => Math.floor(x / 10))), why: 'This is the order by the **first** digit. The algorithm starts with the units.'},
        {text: row(by(units, (x) => Math.floor(x / 10))), why: 'This is the result of the two passes: the array is already sorted.'},
        {text: row([...list].reverse().sort((a, b) => (a % 10) - (b % 10))), why: 'With the same last digit, the elements must keep the order they had: each pass is **stable**.'},
        {text: row(list), why: 'The first pass does change the order.'},
      ];
    } while (new Set([right, ...wrong.map((w) => w.text)]).size < 5);
    return {
      text: `Radix sort works on **${row(list)}**. What does the array look like after the **first** pass?`,
      ...choices(rng, right, wrong),
      explanation: `The first pass distributes by the last digit, ${row(right.split(' ').map((x) => x % 10))}, and elements with the same digit keep their order.`,
      mono: true,
    };
  },
};
