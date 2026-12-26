/**
 * Dynamic programming tables, filled cell by cell and then walked back, for
 * /visualizer. The examples of the beginning are those of the lesson.
 *
 * Frame: {text, cells (null = not filled yet), at: [i, j], from: [[i, j]] (the
 * cells it looks at), best: [i, j] (the one it keeps), path: [[i, j]], line (of the
 * pseudocode, see code.js)}. In the mode "Predict", the reader fills the cells.
 */
function recorder(rows, columns) {
  const cells = Array.from({length: rows}, () => Array(columns).fill(null));
  const frames = [];
  const frame = (text, marks = {}) => frames.push({text, cells: cells.map((r) => [...r]), from: [], path: [], ...marks});
  return {cells, frames, frame};
}

export function knapsack({weights: w, values: v, capacity: W}) {
  const n = w.length;
  const {cells: t, frames, frame} = recorder(n + 1, W + 1);
  t[0].fill(0);
  frame('Row 0: with no objects, the value is 0 for any capacity.', {line: 'init'});
  for (let i = 1; i <= n; i += 1) for (let j = 0; j <= W; j += 1) {
    const leave = t[i - 1][j];
    if (w[i - 1] > j) {
      t[i][j] = leave;
      frame(`Capacity ${j}: object ${i} weighs ${w[i - 1]} and does not fit. Copy the cell above, ${leave}.`, {line: 'no', at: [i, j], from: [[i - 1, j]], best: [i - 1, j]});
    } else {
      const k = j - w[i - 1]; const take = t[i - 1][k] + v[i - 1];
      t[i][j] = Math.max(leave, take);
      frame(`Capacity ${j}: leaving object ${i}, ${leave}; taking it, ${t[i - 1][k]} + ${v[i - 1]} = ${take}. The larger one is ${t[i][j]}.`, {line: 'max', at: [i, j], from: [[i - 1, j], [i - 1, k]], best: take > leave ? [i - 1, k] : [i - 1, j]});
    }
  }
  const path = [[n, W]]; const taken = []; let j = W;
  frame(`The best value is ${t[n][W]}. To know which objects, walk back from the last cell.`, {line: 'back', path: [...path]});
  for (let i = n; i >= 1; i -= 1) {
    const same = t[i][j] === t[i - 1][j];
    if (!same) { taken.unshift(i); j -= w[i - 1]; }
    path.push([i - 1, j]);
    frame(same ? `Object ${i}: the cell above has the same value, so it was not needed. Go up.` : `Object ${i}: the cell above is different, so it was taken. Go up, and ${w[i - 1]} to the left.`, {line: same ? 'same' : 'taken', path: [...path]});
  }
  frame(taken.length ? `Take the objects ${taken.join(' and ')}: value ${t[n][W]}.` : 'No object fits.', {path: [...path], result: t[n][W], solution: taken});
  return frames;
}

export function change({coins: c, amount: A}) {
  const {cells: t, frames, frame} = recorder(c.length, A + 1);
  for (let j = 0; j <= A; j += 1) t[0][j] = j;
  frame('First row: only with coins of 1, each amount needs that many coins.', {line: 'init'});
  for (let i = 1; i < c.length; i += 1) for (let j = 0; j <= A; j += 1) {
    const without = t[i - 1][j];
    if (j < c[i]) {
      t[i][j] = without;
      frame(`Amount ${j}: the coin of ${c[i]} is too large. Copy the cell above, ${without}.`, {line: 'no', at: [i, j], from: [[i - 1, j]], best: [i - 1, j]});
    } else {
      const using = 1 + t[i][j - c[i]];
      t[i][j] = Math.min(without, using);
      frame(`Amount ${j}: without the coin of ${c[i]}, ${without}; using one, 1 + ${t[i][j - c[i]]} = ${using}. The smaller one is ${t[i][j]}.`, {line: 'min', at: [i, j], from: [[i - 1, j], [i, j - c[i]]], best: using < without ? [i, j - c[i]] : [i - 1, j]});
    }
  }
  let i = c.length - 1; let j = A; const path = [[i, j]]; const used = [];
  const total = t[i][j];
  frame(`${total} ${total === 1 ? 'coin is' : 'coins are'} enough. To know which ones, walk back from the last cell.`, {line: 'back', path: [...path]});
  while (j > 0) {
    if (i > 0 && t[i][j] === t[i - 1][j]) { i -= 1; path.push([i, j]); frame(`The cell above has the same value: the coin of ${c[i + 1]} is not needed any more. Go up.`, {line: 'same', path: [...path]}); }
    else { used.push(c[i]); j -= c[i]; path.push([i, j]); frame(`Use a coin of ${c[i]}: go ${c[i]} to the left. ${j} left to pay.`, {line: 'taken', path: [...path]}); }
  }
  frame(`The coins: ${used.join(' + ')} = ${A}.`, {path: [...path], result: total, solution: used});
  return frames;
}

export function lcs({a, b}) {
  const {cells: t, frames, frame} = recorder(a.length + 1, b.length + 1);
  t[0].fill(0); t.forEach((r) => { r[0] = 0; });
  frame('First row and first column: with an empty word there is nothing in common, 0.', {line: 'init'});
  for (let i = 1; i <= a.length; i += 1) for (let j = 1; j <= b.length; j += 1) {
    if (a[i - 1] === b[j - 1]) {
      t[i][j] = t[i - 1][j - 1] + 1;
      frame(`${a[i - 1]} = ${b[j - 1]}: the two letters are equal, so the diagonal plus 1, ${t[i][j]}.`, {line: 'eq', at: [i, j], from: [[i - 1, j - 1]], best: [i - 1, j - 1]});
    } else {
      const up = t[i - 1][j]; const left = t[i][j - 1];
      t[i][j] = Math.max(up, left);
      frame(`${a[i - 1]} ≠ ${b[j - 1]}: the larger of the cell above, ${up}, and the one on the left, ${left}.`, {line: 'max', at: [i, j], from: [[i - 1, j], [i, j - 1]], best: up >= left ? [i - 1, j] : [i, j - 1]});
    }
  }
  let i = a.length; let j = b.length; const path = [[i, j]]; let word = '';
  frame(`The length is ${t[i][j]}. To know the letters, walk back from the last cell.`, {line: 'back', path: [...path]});
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) { word = a[i - 1] + word; i -= 1; j -= 1; path.push([i, j]); frame(`Equal letters: ${word[0]} belongs to the solution. Go in diagonal.`, {line: 'taken', path: [...path]}); }
    else { const up = t[i - 1][j] >= t[i][j - 1]; if (up) i -= 1; else j -= 1; path.push([i, j]); frame(`Different letters: go ${up ? 'up' : 'to the left'}, where the value is the same.`, {line: 'same', path: [...path]}); }
  }
  frame(word ? `A longest common subsequence: ${word}.` : 'They have no letter in common.', {path: [...path], result: word.length, solution: word});
  return frames;
}

export function edit({a, b}) {
  const {cells: t, frames, frame} = recorder(a.length + 1, b.length + 1);
  for (let j = 0; j <= b.length; j += 1) t[0][j] = j;
  for (let i = 0; i <= a.length; i += 1) t[i][0] = i;
  frame('First row: insert all the letters. First column: delete all the letters.', {line: 'init'});
  for (let i = 1; i <= a.length; i += 1) for (let j = 1; j <= b.length; j += 1) {
    const same = a[i - 1] === b[j - 1];
    const change_ = t[i - 1][j - 1] + (same ? 0 : 1); const del = t[i - 1][j] + 1; const ins = t[i][j - 1] + 1;
    t[i][j] = Math.min(change_, del, ins);
    const best = t[i][j] === change_ ? [i - 1, j - 1] : t[i][j] === del ? [i - 1, j] : [i, j - 1];
    frame(`${same ? `Keep ${a[i - 1]}` : `Change ${a[i - 1]} for ${b[j - 1]}`}, ${change_}; delete ${a[i - 1]}, ${del}; insert ${b[j - 1]}, ${ins}. The smallest is ${t[i][j]}.`, {line: 'min', at: [i, j], from: [[i - 1, j - 1], [i - 1, j], [i, j - 1]], best});
  }
  let i = a.length; let j = b.length; const path = [[i, j]]; const steps = [];
  const total = t[i][j];
  frame(`The distance is ${total}. To know the changes, walk back from the last cell.`, {line: 'back', path: [...path]});
  while (i > 0 || j > 0) {
    let text;
    if (i > 0 && j > 0 && t[i][j] === t[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      const same = a[i - 1] === b[j - 1];
      text = same ? `Keep ${a[i - 1]}` : `Change ${a[i - 1]} for ${b[j - 1]}`;
      if (!same) steps.unshift(text.toLowerCase().replace(/ \w /, (m) => m.toUpperCase()).replace(/\w$/, (m) => m.toUpperCase()));
      i -= 1; j -= 1; text += ': go in diagonal.';
    } else if (i > 0 && t[i][j] === t[i - 1][j] + 1) { steps.unshift(`delete ${a[i - 1]}`); text = `Delete ${a[i - 1]}: go up.`; i -= 1; }
    else { steps.unshift(`insert ${b[j - 1]}`); text = `Insert ${b[j - 1]}: go to the left.`; j -= 1; }
    path.push([i, j]);
    frame(text, {line: 'step', path: [...path]});
  }
  frame(steps.length ? `From ${a} to ${b}: ${steps.join(', ')}.` : 'The two words are equal.', {path: [...path], result: total, solution: steps});
  return frames;
}

/** 'word word' → {a, b}, or null. */
export const MAX_WORD = 9;
const readWord = (s) => { const x = String(s || '').trim().toUpperCase(); return /^[\p{L}\d]+$/u.test(x) && [...x].length <= MAX_WORD ? x : null; };
export function readWords(a, b) { const x = readWord(a); const y = readWord(b); return x && y ? {a: x, b: y} : null; }

const numbers = (s) => { const p = String(s || '').trim().split(/[\s,;]+/).filter(Boolean); return p.length && p.every((x) => /^\d{1,2}$/.test(x)) ? p.map(Number) : null; };
export function readCoins(coins, amount) {
  const c = numbers(coins); const A = Number(amount);
  if (!c || !/^\d{1,2}$/.test(String(amount).trim()) || A < 1 || A > 15 || c.includes(0)) return null;
  const list = [...new Set([1, ...c])].sort((x, y) => x - y);
  return list.length >= 2 && list.length <= 5 ? {coins: list, amount: A} : null;
}
export function readKnapsack(weights, values, capacity) {
  const w = numbers(weights); const v = numbers(values); const W = Number(capacity);
  if (!w || !v || w.length !== v.length || w.length > 5 || w.includes(0) || !/^\d{1,2}$/.test(String(capacity).trim()) || W < 1 || W > 15) return null;
  return {weights: w, values: v, capacity: W};
}

export const TABLE_ALGORITHMS = {
  knapsack: {
    name: '0/1 knapsack', idea: 'Row i, column j: the best value with the first i objects and capacity j.', lesson: '/concepts/dynamic-programming/classic-problems#the-01-knapsack-problem',
    data: {weights: [6, 5, 5], values: [8, 5, 5], capacity: 10}, run: knapsack,
    rows: (d) => ['–', ...d.weights.map((w, i) => `${i + 1} (w ${w}, v ${d.values[i]})`)], columns: (d) => Array.from({length: d.capacity + 1}, (_, j) => j), corner: 'Object \\ Capacity',
  },
  change: {
    name: 'The change', idea: 'Row i, column j: the fewest coins that pay j with the coins up to that row.', lesson: '/concepts/dynamic-programming/classic-problems#the-problem-of-the-change',
    data: {coins: [1, 4, 5, 12], amount: 15}, run: change,
    rows: (d) => d.coins.map((c) => `up to ${c}`), columns: (d) => Array.from({length: d.amount + 1}, (_, j) => j), corner: 'Coins \\ Amount',
  },
  lcs: {
    name: 'Common subsequence', idea: 'Row i, column j: the longest common subsequence of the beginnings of the two words.', lesson: '/concepts/dynamic-programming/sequences-and-strings#longest-common-subsequence-lcs',
    data: {a: 'ALGORITHM', b: 'ALTRUISM'}, run: lcs, words: true,
    rows: (d) => ['∅', ...d.a], columns: (d) => ['∅', ...d.b], corner: '',
  },
  edit: {
    name: 'Edit distance', idea: 'Row i, column j: the fewest changes that turn the beginning of one word into the beginning of the other.', lesson: '/concepts/dynamic-programming/sequences-and-strings#edit-distance',
    data: {a: 'KITTEN', b: 'SITTING'}, run: edit, words: true,
    rows: (d) => ['∅', ...d.a], columns: (d) => ['∅', ...d.b], corner: '',
  },
};
