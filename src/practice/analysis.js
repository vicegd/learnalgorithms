/** Questions of the chapter on the analysis of algorithms, and of recurrences. */
import {bigO, choices, maxClass, num, number, timesClass} from './helpers.js';

const LOOPS = '/concepts/analysis-of-algorithms/complexity-of-loops';
const GROWTH = '/concepts/analysis-of-algorithms/growth-rates';
const NOTATION = '/concepts/analysis-of-algorithms/asymptotic-notation';
const DC = '/concepts/divide-and-conquer/analysis';

// -- Loops ------------------------------------------------------------------
// Each kind of loop: how it is written in the three languages, how many times it
// repeats, and what each language needs to run it (used by the tests).
// `v` is its variable; `o`, that of the loop around it.

const LOOP_KINDS = {
  linear: {
    cost: {p: 1}, iterations: (n) => range(n, (i) => i),
    c: (v) => [`for (int ${v} = 0; ${v} < n; ${v}++)`], py: (v) => [`for ${v} in range(n):`],
    say: () => 'repeats n times',
  },
  halfSteps: {
    cost: {p: 1}, iterations: (n) => range(Math.ceil(n / 2), (i) => 2 * i),
    c: (v) => [`for (int ${v} = 0; ${v} < n; ${v} += 2)`], py: (v) => [`for ${v} in range(0, n, 2):`],
    say: () => 'repeats n/2 times, and the constant does not count: O(n)',
  },
  constant: {
    cost: {p: 0}, iterations: () => range(100, (i) => i),
    c: (v) => [`for (int ${v} = 0; ${v} < 100; ${v}++)`], py: (v) => [`for ${v} in range(100):`],
    say: () => 'always repeats 100 times, whatever n is: O(1)',
  },
  doubling: {
    cost: {p: 0, q: 1}, iterations: (n) => { const a = []; for (let i = 1; i < n; i *= 2) a.push(i); return a; },
    c: (v) => [`for (int ${v} = 1; ${v} < n; ${v} *= 2)`], py: (v) => [`${v} = 1`, `while ${v} < n:`], step: (v) => `${v} *= 2`,
    say: (v) => `doubles \`${v}\` each time, so it reaches n in about log₂ n steps`,
  },
  halving: {
    cost: {p: 0, q: 1}, iterations: (n) => { const a = []; for (let i = n; i > 1; i = Math.floor(i / 2)) a.push(i); return a; },
    c: (v) => [`for (int ${v} = n; ${v} > 1; ${v} /= 2)`], js: (v) => [`for (let ${v} = n; ${v} > 1; ${v} = Math.floor(${v} / 2))`],
    py: (v) => [`${v} = n`, `while ${v} > 1:`], step: (v) => `${v} //= 2`,
    say: (v) => `halves \`${v}\` each time: about log₂ n steps`,
  },
  root: {
    cost: {p: 0.5}, iterations: (n) => { const a = []; for (let i = 1; i * i <= n; i += 1) a.push(i); return a; },
    c: (v) => [`for (int ${v} = 1; ${v} * ${v} <= n; ${v}++)`], py: (v) => [`${v} = 1`, `while ${v} * ${v} <= n:`], step: (v) => `${v} += 1`,
    say: (v) => `stops when \`${v}\`² goes past n: √n times`,
  },
  square: {
    cost: {p: 2}, iterations: (n) => range(n * n, (i) => i),
    c: (v) => [`for (int ${v} = 0; ${v} < n * n; ${v}++)`], py: (v) => [`for ${v} in range(n * n):`],
    say: () => 'repeats n² times: look at its limit',
  },
  // inner loops whose limit depends on the outer one
  upTo: {
    iterations: (n, o) => range(o, (i) => i),
    c: (v, o) => [`for (int ${v} = 0; ${v} < ${o}; ${v}++)`], py: (v, o) => [`for ${v} in range(${o}):`],
  },
  from: {
    iterations: (n, o) => range(Math.max(0, n - o), (i) => o + i),
    c: (v, o) => [`for (int ${v} = ${o}; ${v} < n; ${v}++)`], py: (v, o) => [`for ${v} in range(${o}, n):`],
  },
  multiples: {
    iterations: (n, o) => { const a = []; for (let i = 0; i < n; i += o) a.push(i); return a; },
    c: (v, o) => [`for (int ${v} = 0; ${v} < n; ${v} += ${o})`], py: (v, o) => [`for ${v} in range(0, n, ${o}):`],
  },
  linear1: {
    cost: {p: 1}, iterations: (n) => range(n, (i) => i + 1),
    c: (v) => [`for (int ${v} = 1; ${v} <= n; ${v}++)`], py: (v) => [`for ${v} in range(1, n + 1):`],
    say: () => 'repeats n times',
  },
};

function range(n, f) {
  return Array.from({length: n}, (_, i) => f(i));
}

/** A nest of loops, outermost first → lines of code. */
function nestLines(kinds, lang) {
  const names = ['i', 'j', 'k'];
  const lines = [];
  const pending = []; // steps of the Python while loops, inner first
  kinds.forEach((kind, d) => {
    const def = LOOP_KINDS[kind];
    const pad = (lang === 'java' ? '    ' : lang === 'python' ? '    ' : '  ').repeat(d);
    const write = lang === 'python' ? def.py : lang === 'javascript' && def.js ? def.js : def.c;
    for (const l of write(names[d], names[d - 1])) lines.push(pad + (lang === 'javascript' ? l.replace('(int ', '(let ') : l));
    if (lang === 'python' && def.step) pending.unshift(`${pad}    ${def.step(names[d])}`);
  });
  const pad = (lang === 'javascript' ? '  ' : '    ').repeat(kinds.length);
  lines.push(lang === 'python' ? `${pad}count += 1` : `${pad}count++;`);
  return [...lines, ...pending];
}

function blocksCode(blocks) {
  return Object.fromEntries(['java', 'python', 'javascript'].map((lang) => [
    lang,
    [lang === 'java' ? 'int count = 0;' : lang === 'python' ? 'count = 0' : 'let count = 0;', ...blocks.flatMap((b) => nestLines(b, lang))].join('\n'),
  ]));
}

/** Runs the loops and counts: the tests compare it with the class of the answer. */
export function countOperations(blocks, n) {
  const run = (kinds, d, outer) => {
    if (d === kinds.length) return 1;
    let total = 0;
    for (const v of LOOP_KINDS[kinds[d]].iterations(n, outer)) total += run(kinds, d + 1, v);
    return total;
  };
  return blocks.reduce((sum, b) => sum + run(b, 0, 0), 0);
}

// Nests whose inner limit depends on the outer loop: the product is not always the answer.
const DEPENDENT = {
  'linear,upTo': {cost: {p: 2}, say: 'The inner loop repeats 0, 1, 2, …, n − 1 times. The sum is n(n − 1)/2, about half of n²: O(n²).'},
  'linear,from': {cost: {p: 2}, say: 'The inner loop repeats n, n − 1, …, 1 times. The sum is n(n + 1)/2: O(n²).'},
  'doubling,upTo': {cost: {p: 1}, say: 'The inner loop repeats 1, 2, 4, 8, … times, up to n. That sum is less than 2n, because each term is as large as all the previous ones together: O(n), and not O(n log n).'},
  'halving,upTo': {cost: {p: 1}, say: 'The inner loop repeats n, n/2, n/4, … times. The sum is less than 2n: O(n), and not O(n log n).'},
  'linear1,multiples': {cost: {p: 1, q: 1}, say: 'The inner loop repeats n/1, n/2, n/3, …, n/n times. The sum is n(1 + 1/2 + 1/3 + … + 1/n), and the parenthesis grows like log n: O(n log n).'},
};

const nestCost = (kinds) => DEPENDENT[kinds.join()]?.cost ?? kinds.map((k) => LOOP_KINDS[k].cost).reduce(timesClass, {p: 0});

function explainNest(kinds) {
  const dep = DEPENDENT[kinds.join()];
  if (dep) return dep.say;
  const names = ['i', 'j', 'k'];
  const parts = kinds.map((k, d) => `the loop of \`${names[d]}\` ${LOOP_KINDS[k].say(names[d])}`);
  const text = `${parts.join('; ')}.`;
  return kinds.length === 1 ? text[0].toUpperCase() + text.slice(1) : `${text[0].toUpperCase() + text.slice(1)} One is inside the other, so we multiply: ${bigO(nestCost(kinds))}.`;
}

const SINGLE = ['linear', 'halfSteps', 'doubling', 'halving', 'root', 'square'];
const DOUBLE = [
  ['linear', 'linear'], ['linear', 'halfSteps'], ['linear', 'constant'], ['constant', 'linear'], ['linear', 'doubling'], ['doubling', 'linear'],
  ['linear', 'halving'], ['doubling', 'halving'], ['linear', 'root'], ['root', 'root'], ['halving', 'linear'],
  ['linear', 'upTo'], ['linear', 'from'], ['doubling', 'upTo'], ['halving', 'upTo'], ['linear1', 'multiples'],
];
const TRIPLE = [['linear', 'linear', 'linear'], ['linear', 'linear', 'doubling'], ['linear', 'constant', 'linear'], ['linear', 'linear', 'constant'], ['linear', 'doubling', 'halving']];

const ALL_CLASSES = [{p: 0}, {p: 0, q: 1}, {p: 0.5}, {p: 1}, {p: 1, q: 1}, {p: 1.5}, {p: 2}, {p: 2, q: 1}, {p: 3}];

function loopQuestion(rng, blocks) {
  const costs = blocks.map(nestCost);
  const cost = costs.reduce(maxClass);
  const right = bigO(cost);
  const wrong = [];
  const flat = blocks.flat();
  if (blocks.some((b) => DEPENDENT[b.join()] && b[1] === 'upTo' && b[0] !== 'linear')) {
    wrong.push({text: bigO({p: 1, q: 1}), why: 'Multiplying log n by n would be right if the inner loop always repeated n times. Here its limit is the variable of the outer one: add up 1 + 2 + 4 + …'});
  }
  if (blocks.some((b) => b.join() === 'linear1,multiples')) wrong.push({text: bigO({p: 2}), why: 'The inner loop does not repeat n times: it jumps `i` positions each time, so it does n/i steps.'});
  if (blocks.length > 1) {
    const product = costs.reduce(timesClass);
    if (product.p <= 4) wrong.push({text: bigO(product), why: 'These loops are one **after** the other, not one inside the other. We add their costs, and the largest one wins.'});
    const least = costs.reduce((a, b) => (maxClass(a, b) === a ? b : a));
    wrong.push({text: bigO(least), why: 'When we add costs, what remains is the **largest** one, not the smallest.'});
  }
  if (flat.some((k) => k === 'doubling' || k === 'halving')) {
    const asLinear = blocks.map((b) => b.map((k) => (k === 'doubling' || k === 'halving' ? {p: 1} : LOOP_KINDS[k].cost || {p: 1})).reduce(timesClass, {p: 0})).reduce(maxClass);
    wrong.push({text: bigO(asLinear), why: 'One of the loops does not advance one by one: it multiplies or divides its variable by 2, so it repeats about log n times.'});
  }
  if (flat.includes('constant')) {
    const asLinear = blocks.map((b) => b.map((k) => (k === 'constant' ? {p: 1} : LOOP_KINDS[k].cost || {p: 1})).reduce(timesClass, {p: 0})).reduce(maxClass);
    wrong.push({text: bigO(asLinear), why: 'One of the loops always repeats 100 times. It does not depend on n, so it does not add to the growth.'});
  }
  if (flat.includes('root')) wrong.push({text: bigO({p: cost.p, q: 1}), why: 'A loop that stops at `i * i <= n` repeats √n times, which is much more than log n.'});
  if (flat.includes('square')) wrong.push({text: bigO({p: 1}), why: 'It is only one loop, but its limit is n · n. Count how many times it repeats, not how many loops there are.'});
  // the neighbours of the right answer, for what is missing
  const at = ALL_CLASSES.findIndex((c) => bigO(c) === right);
  const near = [at + 1, at - 1, at + 2, at - 2, at + 3, at - 3].map((i) => ALL_CLASSES[i]).filter(Boolean);
  wrong.push(...near.map((c) => ({text: bigO(c), why: ''})));
  const explain = blocks.length === 1 ? explainNest(blocks[0])
    : `${blocks.map((b, i) => `**${['First', 'Second'][i]} block, ${bigO(costs[i])}.** ${explainNest(b)}`).join('\n')}\nOne goes after the other, so we add: the largest one wins, ${right}.`;
  return {
    text: 'What is the complexity of this code?',
    code: blocksCode(blocks),
    ...choices(rng, right, wrong),
    explanation: explain,
    meta: {blocks, cost},
  };
}

export const loops = {
  id: 'loops', topic: 'analysis', title: 'Complexity of loops', lesson: LOOPS,
  make(rng) {
    const shape = rng.int(1, 10);
    if (shape <= 2) return loopQuestion(rng, [[rng.pick(SINGLE)]]);
    if (shape <= 7) return loopQuestion(rng, [rng.pick(DOUBLE)]);
    if (shape === 8) return loopQuestion(rng, [rng.pick(TRIPLE)]);
    const first = [rng.pick(['linear', 'doubling', 'square'])];
    let second = rng.pick(DOUBLE);
    while (bigO(nestCost(first)) === bigO(nestCost(second))) second = rng.pick(DOUBLE);
    return loopQuestion(rng, rng.chance(0.5) ? [first, second] : [second, first]);
  },
};

// -- Growth -----------------------------------------------------------------

const TERMS = [
  {t: '1', f: () => 1}, {t: 'log n', f: (n) => Math.log2(n)}, {t: '√n', f: (n) => Math.sqrt(n)}, {t: 'n', f: (n) => n},
  {t: 'n log n', f: (n) => n * Math.log2(n)}, {t: 'n²', f: (n) => n ** 2}, {t: 'n² log n', f: (n) => n ** 2 * Math.log2(n)}, {t: 'n³', f: (n) => n ** 3}, {t: '2^(n)', f: (n) => 2 ** n},
];

export const dominant = {
  id: 'dominant', topic: 'analysis', title: 'The term that dominates', lesson: NOTATION,
  make(rng) {
    const [a, b, c] = rng.distinct(3, 1, TERMS.length - 1).sort((x, y) => x - y);
    const terms = rng.shuffle([[a, rng.pick([50, 100, 1000])], [b, rng.int(5, 40)], [c, rng.int(2, 4)]]);
    const sum = terms.map(([i, k]) => `${k} · ${TERMS[i].t}`).join(' + ');
    const right = `O(${TERMS[c].t})`;
    return {
      text: `An algorithm does ${sum} operations. What is its complexity?`,
      ...choices(rng, right, [
        {text: `O(${TERMS[a].t})`, why: 'It has the largest constant, but constants do not decide: the growth does.'},
        {text: `O(${TERMS[b].t})`, why: `For large n, ${TERMS[c].t} ends up above it, whatever the constants are.`},
        {text: `O(${TERMS[Math.min(c + 1, TERMS.length - 1)].t})`, why: 'It is an upper bound, but not the tightest one: no term grows that fast.'},
        {text: `O(${TERMS[Math.max(a - 1, 0)].t})`, why: 'All the terms grow faster than this one.'},
      ]),
      explanation: `Of the three terms, ${TERMS[c].t} is the one that grows fastest. The others, and all the constants, stop mattering when n is large.`,
    };
  },
};

export const ordering = {
  id: 'ordering', topic: 'analysis', title: 'From slowest to fastest growth', lesson: GROWTH,
  make(rng) {
    const idx = rng.distinct(4, 1, TERMS.length - 1).sort((x, y) => x - y);
    const show = (l) => l.map((i) => TERMS[i].t).join(' < ');
    const swap = (i, j) => { const l = [...idx]; [l[i], l[j]] = [l[j], l[i]]; return l; };
    const wrong = rng.shuffle([[0, 1], [1, 2], [2, 3]]).map(([i, j]) => ({
      text: show(swap(i, j)), why: `${TERMS[idx[i]].t} grows more slowly than ${TERMS[idx[j]].t}, so it goes before it.`,
    }));
    return {
      text: `Sort these functions from the one that grows most **slowly** to the one that grows **fastest**: ${rng.shuffle(idx).map((i) => TERMS[i].t).join(', ')}.`,
      ...choices(rng, show(idx), wrong),
      explanation: `The usual scale is 1 < log n < √n < n < n log n < n² < n² log n < n³ < 2^(n). Here: ${show(idx)}.`,
    };
  },
};

export const predict = {
  id: 'predict', topic: 'analysis', title: 'Predict the time', lesson: GROWTH,
  make(rng) {
    const t = rng.pick([1, 2, 3, 5]);
    const kind = rng.pick(['n', 'n²', 'n³', '2^(n)', 'log n', 'n log n']);
    const s = (x) => `${num(x)} ${x === 1 ? 'second' : 'seconds'}`;
    if (kind === '2^(n)') {
      const d = rng.int(3, 6);
      return {
        text: `An O(2^(n)) algorithm takes ${s(t)} with n = 20. How long will it take with n = ${20 + d}?`,
        ...choices(rng, s(t * 2 ** d), [
          {text: s(t * d), why: `Each unit added to n **doubles** the time. It does not add ${s(t)}.`},
          {text: s(t * 2 * d), why: 'The factor is 2 multiplied by itself, once for each unit added to n.'},
          {text: s(t * d * d), why: 'That would be the growth of a square. An exponential doubles with each unit.'},
          {text: s(t * 2 ** (d + 1)), why: `From 20 to ${20 + d} there are ${d} units: ${d} times double, not ${d + 1}.`},
        ]),
        explanation: `The time is multiplied by 2^(${20 + d}) / 2^(20) = 2^(${d}) = ${2 ** d}: ${s(t)} × ${2 ** d} = ${s(t * 2 ** d)}.`,
      };
    }
    if (kind === 'log n' || kind === 'n log n') {
      // from 1,000 to 1,000,000 the logarithm doubles
      const factor = kind === 'log n' ? 2 : 2000;
      const m = (x) => `${num(x)} ms`;
      return {
        text: `An O(${kind}) algorithm takes ${m(t)} with n = 1,000. How long will it take with n = 1,000,000?`,
        ...choices(rng, m(t * factor), [
          {text: m(t * 1000), why: kind === 'log n' ? 'That would be a linear algorithm. A logarithm grows much more slowly.' : 'You have multiplied by the factor of n, 1,000, but the logarithm has also grown.'},
          {text: m(t * 1000000), why: 'That would be a quadratic algorithm.'},
          {text: m(t * (kind === 'log n' ? 10 : 10000)), why: 'log₂ 1,000 is about 10, and log₂ 1,000,000 is about 20: compare them by dividing.'},
          {text: m(t * (kind === 'log n' ? 3 : 3000)), why: 'From 3 zeros to 6 zeros, the logarithm is multiplied by 2.'},
        ]),
        explanation: kind === 'log n'
          ? `1,000,000 is 1,000². The logarithm of a square is twice the logarithm, so the time is multiplied by 2: ${m(t * 2)}.`
          : `n is multiplied by 1,000, and log n by 2 (from about 10 to about 20). In total, by 2,000: ${m(t * 2000)}.`,
      };
    }
    const f = rng.pick([2, 3, 4, 10]);
    const e = {n: 1, 'n²': 2, 'n³': 3}[kind];
    const n1 = rng.pick([1000, 2000, 5000]);
    return {
      text: `An O(${kind}) algorithm takes ${s(t)} with n = ${num(n1)}. How long will it take with n = ${num(n1 * f)}?`,
      ...choices(rng, s(t * f ** e), [
        {text: s(t * f ** (e === 1 ? 2 : 1)), why: e === 1 ? 'That is the growth of a quadratic algorithm.' : `n is multiplied by ${f}, but the cost is not proportional to n: it grows with ${kind}.`},
        {text: s(t * f * e), why: `The factor ${f} is raised to the power ${e}, not multiplied by it.`},
        {text: s(t * f ** (e + 1)), why: 'One power too many.'},
        {text: s(t + f), why: 'The time is multiplied, not increased by a fixed amount.'},
        {text: s(t * f ** e * 2), why: ''},
        {text: s(t * f ** 3 + t), why: ''},
        {text: s(t * f ** e + t * f), why: ''},
        {text: s(t * f ** e * 3), why: ''},
      ]),
      explanation: `n is multiplied by ${f}, so ${kind} is multiplied by ${f}${e > 1 ? `^(${e}) = ${f ** e}` : ''}: ${s(t)} × ${f ** e} = ${s(t * f ** e)}.`,
    };
  },
};

// -- Recurrences ------------------------------------------------------------

const workText = (k) => (k === 0 ? 'O(1)' : `O(${{1: 'n', 2: 'n²', 3: 'n³'}[k]})`);

/** log_b a, as text: exact if a is a power of b. */
function logText(a, b) {
  const x = Math.log(a) / Math.log(b);
  return Math.abs(x - Math.round(x)) < 1e-9 ? {p: Math.round(x)} : {p: `log_(${b}) ${a}`};
}

export function solveDivision(a, b, k) {
  const c = b ** k;
  if (a < c) return bigO({p: k});
  if (a === c) return bigO({p: k, q: 1});
  return bigO(logText(a, b));
}

export function solveSubtraction(a, b, k) {
  if (a === 1) return bigO({p: k + 1});
  return `O(${a}^(n${b > 1 ? `/${b}` : ''}))`;
}

function divisionParts(rng, a, b, k) {
  const right = solveDivision(a, b, k);
  const c = b ** k;
  const cmp = a < c ? '<' : a === c ? '=' : '>';
  return {
    right,
    options: choices(rng, right, [
      a === c ? {text: bigO({p: k}), why: `Here a = b^(k), so all the levels of the tree cost the same, and there are log n levels. The logarithm is missing.`}
        : {text: bigO({p: k, q: 1}), why: `The logarithm appears only when a = b^(k). Here ${a} is not ${c}.`},
      a > c ? {text: bigO({p: k}), why: `That would be with a < b^(k). Here there are many subproblems (${a} > ${c}), and the leaves of the tree dominate.`}
        : {text: bigO({p: k + 1}), why: 'That is the formula of the **subtraction** scheme. Here the size is divided.'},
      a > 1 ? {text: `O(${a}^(n))`, why: 'It would be exponential if the size were reduced by subtracting. Dividing, the tree has only log n levels.'} : {text: bigO({p: k, q: 2}), why: ''},
      a > 1 && a !== c ? {text: bigO(logText(a, b)), why: `The exponent log_(${b}) ${a} is used when a > b^(k). Here ${a} < ${c}: the work of the first level dominates.`} : null,
      {text: bigO({p: k + 1}), why: 'That is the formula of the **subtraction** scheme. Here the size is divided.'},
      {text: bigO({p: k + 2}), why: ''},
      {text: bigO({p: 1.5}), why: ''},
    ]),
    explanation: `Division scheme with a = ${a}, b = ${b} and k = ${k}. We compare a with b^(k): ${a} ${cmp} ${c}. ${
      a < c ? `The first level dominates: O(n^(k)) = ${right}.` : a === c ? `Every level costs the same, and there are log n of them: O(n^(k) log n) = ${right}.` : `The leaves dominate: O(n^(log_(b) a)) = ${right}.`}`,
  };
}

function subtractionParts(rng, a, b, k) {
  const right = solveSubtraction(a, b, k);
  return {
    right,
    options: choices(rng, right, a === 1 ? [
      {text: bigO({p: k}), why: `That is the cost of **one** call. There are about ${b === 1 ? 'n' : `n/${b}`} calls, one inside the other.`},
      {text: bigO({p: k, q: 1}), why: 'There would be log n calls if the size were divided. Here it is reduced by subtracting.'},
      {text: 'O(2^(n))', why: 'It is exponential only with two or more recursive calls. Here there is one.'},
      {text: bigO({p: k + 2}), why: 'One power too many: n calls of cost O(n^(k)) give O(n^(k+1)).'},
    ] : [
      {text: bigO({p: k + 1}), why: `That is with a single recursive call. With ${a}, the number of calls is multiplied by ${a} at each level.`},
      {text: bigO({p: k, q: 1}), why: 'The size is not divided: it is reduced by subtracting, so the tree has about n levels, not log n.'},
      b > 1 ? {text: `O(${a}^(n))`, why: `The size goes down by ${b} each time, so there are n/${b} levels, not n.`} : {text: `O(n^(${a}))`, why: `It is the other way round: ${a} is the base, and n the exponent.`},
      {text: `O(${a}^(n/2))`, why: 'The size goes down by 1 each time: there are n levels.'},
      {text: bigO({p: a}), why: ''},
    ]),
    explanation: a === 1
      ? `Subtraction scheme with a = 1, b = ${b} and k = ${k}. There are about ${b === 1 ? 'n' : `n/${b}`} calls, and each one costs ${workText(k)}: O(n^(k+1)) = ${right}.`
      : `Subtraction scheme with a = ${a}, b = ${b}. Each level has ${a} times more calls than the previous one, and there are ${b === 1 ? 'n' : `n/${b}`} levels: O(a^(n/b)) = ${right}.`,
  };
}

const DIVISIONS = [[1, 2, 0], [1, 2, 1], [2, 2, 0], [2, 2, 1], [2, 2, 2], [3, 2, 1], [4, 2, 1], [4, 2, 2], [8, 2, 2], [3, 3, 1], [9, 3, 1], [9, 3, 2], [2, 4, 1], [4, 4, 1], [7, 2, 2], [3, 2, 0], [1, 3, 1], [5, 2, 2], [16, 4, 2]];
const SUBTRACTIONS = [[1, 1, 0], [1, 1, 1], [1, 2, 1], [1, 1, 2], [1, 3, 0], [2, 1, 0], [2, 1, 1], [3, 1, 0], [2, 2, 0], [3, 2, 0], [2, 3, 1]];

export const recurrences = {
  id: 'recurrences', topic: 'dc', title: 'Solve the recurrence', lesson: DC,
  make(rng) {
    const division = rng.chance(0.65);
    const [a, b, k] = rng.pick(division ? DIVISIONS : SUBTRACTIONS);
    const {options, explanation} = (division ? divisionParts : subtractionParts)(rng, a, b, k);
    return {
      text: `Solve this recurrence: **T(n) = ${a === 1 ? '' : a}T(n ${division ? '/' : '−'} ${b}) + ${workText(k)}**`,
      ...options, explanation, meta: {division, a, b, k},
    };
  },
};

const CODE_CASES = [
  {division: true, a: 1, b: 2, k: 0}, {division: true, a: 2, b: 2, k: 0}, {division: true, a: 2, b: 2, k: 1}, {division: true, a: 1, b: 2, k: 1},
  {division: true, a: 4, b: 2, k: 1}, {division: true, a: 3, b: 3, k: 1}, {division: true, a: 2, b: 2, k: 2}, {division: true, a: 1, b: 2, k: 0, branch: true}, {division: true, a: 1, b: 3, k: 1, branch: true},
  {division: false, a: 1, b: 1, k: 0}, {division: false, a: 1, b: 1, k: 1}, {division: false, a: 2, b: 1, k: 0}, {division: false, a: 1, b: 2, k: 1}, {division: false, a: 2, b: 2, k: 0}, {division: false, a: 1, b: 1, k: 0, branch: true},
];

function recursiveCode({division, a, b, k, branch}) {
  const make = (lang) => {
    const py = lang === 'python';
    const tab = lang === 'javascript' ? '  ' : '    ';
    const end = py ? '' : ';';
    const arg = division ? (py ? `n // ${b}` : lang === 'java' ? `n / ${b}` : `Math.floor(n / ${b})`) : `n - ${b}`;
    const lines = [py ? 'def f(n):' : lang === 'java' ? 'void f(int n) {' : 'function f(n) {'];
    lines.push(py ? `${tab}if n <= 1: return` : `${tab}if (n <= 1) return;`);
    const v = lang === 'java' ? 'int' : 'let';
    for (let d = 0; d < k; d += 1) {
      const name = 'ij'[d];
      lines.push(tab.repeat(d + 1) + (py ? `for ${name} in range(n):` : `for (${v} ${name} = 0; ${name} < n; ${name}++)`));
    }
    lines.push(`${tab.repeat(k + 1)}work()${end}`);
    if (branch) {
      lines.push(py ? `${tab}if condition(n):` : `${tab}if (condition(n))`, `${tab}${tab}f(${arg})${end}`, py ? `${tab}else:` : `${tab}else`, `${tab}${tab}f(${arg})${end}`);
    } else {
      for (let i = 0; i < a; i += 1) lines.push(`${tab}f(${arg})${end}`);
    }
    if (!py) lines.push('}');
    return lines.join('\n');
  };
  return {java: make('java'), python: make('python'), javascript: make('javascript')};
}

export const recursiveCost = {
  id: 'recursive-cost', topic: 'dc', title: 'Complexity of a recursive method', lesson: DC,
  make(rng) {
    const c = rng.pick(CODE_CASES);
    const {options, explanation} = (c.division ? divisionParts : subtractionParts)(rng, c.a, c.b, c.k);
    const work = c.k === 0 ? 'Besides the calls, the work is constant' : `The ${c.k === 1 ? 'loop does' : 'loops do'} ${workText(c.k)} work`;
    const calls = c.branch ? 'There are two calls written, but only **one** of them is executed each time' : `Each execution makes ${c.a} recursive ${c.a === 1 ? 'call' : 'calls'}`;
    const {options: opts} = options;
    if (c.branch) {
      const two = (c.division ? solveDivision : solveSubtraction)(2, c.b, c.k);
      const i = opts.findIndex((o, j) => j !== options.correct);
      if (!opts.some((o) => o.text === two)) opts[i] = {text: two, why: 'There are two calls written, but they are in different branches of the `if`: only one is executed.'};
    }
    return {
      text: `${c.branch ? '\`work()\` and \`condition(n)\` take' : '\`work()\` takes'} constant time. What is the complexity of \`f(n)\`?`,
      code: recursiveCode(c),
      ...options,
      explanation: `${calls}. ${work}. ${explanation}`,
      meta: c,
    };
  },
};

// -- Recursion: follow it by hand -------------------------------------------

const three = (java, python, javascript) => ({java, python, javascript});

export const recursionTrace = {
  id: 'recursion-trace', topic: 'basics', title: 'Follow the recursion', lesson: '/concepts/first-steps/recursion',
  make(rng) {
    const kind = rng.int(1, 4);
    if (kind === 1) {
      const a = rng.int(2, 5); const d = rng.int(2, 6); const base = rng.int(1, 9); const calls = rng.int(2, 4);
      const n = a * calls + rng.int(0, a - 1); const f = (x) => (x < a ? base : f(x - a) + d);
      return {
        text: `What does \`f(${n})\` return?`,
        code: three(`int f(int n) {\n    if (n < ${a}) return ${base};\n    return f(n - ${a}) + ${d};\n}`, `def f(n):\n    if n < ${a}: return ${base}\n    return f(n - ${a}) + ${d}`, `function f(n) {\n  if (n < ${a}) return ${base};\n  return f(n - ${a}) + ${d};\n}`),
        ...number(f(n)),
        explanation: `The calls are ${Array.from({length: calls + 1}, (_, i) => `f(${n - i * a})`).join(' → ')}. The last one is the base case, and returns ${base}. On the way back, ${d} is added ${calls} times: ${base} + ${calls} × ${d} = ${f(n)}.`,
      };
    }
    if (kind === 2) {
      const n = rng.int(1000, 9999); const f = (x) => (x < 10 ? x : (x % 10) + f(Math.floor(x / 10)));
      return {
        text: `What does \`f(${n})\` return? (\`%\` is the remainder.)`,
        code: three('int f(int n) {\n    if (n < 10) return n;\n    return n % 10 + f(n / 10);\n}', 'def f(n):\n    if n < 10: return n\n    return n % 10 + f(n // 10)', 'function f(n) {\n  if (n < 10) return n;\n  return n % 10 + f(Math.floor(n / 10));\n}'),
        ...number(f(n)),
        explanation: `Each call takes the last digit and passes the rest on. It adds up the digits: ${String(n).split('').join(' + ')} = ${f(n)}.`,
      };
    }
    if (kind === 3) {
      const n = rng.int(4, 7); const a = rng.int(1, 3); const b = rng.int(2, 4);
      const f = (x) => (x === 0 ? a : x === 1 ? b : f(x - 1) + f(x - 2));
      return {
        text: `What does \`f(${n})\` return?`,
        code: three(`int f(int n) {\n    if (n == 0) return ${a};\n    if (n == 1) return ${b};\n    return f(n - 1) + f(n - 2);\n}`, `def f(n):\n    if n == 0: return ${a}\n    if n == 1: return ${b}\n    return f(n - 1) + f(n - 2)`, `function f(n) {\n  if (n === 0) return ${a};\n  if (n === 1) return ${b};\n  return f(n - 1) + f(n - 2);\n}`),
        ...number(f(n)),
        explanation: `Start from the base cases, and add the last two each time: ${Array.from({length: n + 1}, (_, i) => `f(${i}) = ${f(i)}`).join(', ')}.`,
      };
    }
    const n = rng.int(3, 7); const c = rng.int(2, 3); const m = c === 3 ? Math.min(n, 4) : n;
    const total = (c ** (m + 1) - 1) / (c - 1);
    const call = (lang) => Array.from({length: c}, () => (lang === 'python' ? '    f(n - 1)' : lang === 'java' ? '    f(n - 1);' : '  f(n - 1);')).join('\n');
    return {
      text: `How many calls to \`f\` are made in total by \`f(${m})\`, counting the first one?`,
      code: three(`void f(int n) {\n    if (n == 0) return;\n${call('java')}\n}`, `def f(n):\n    if n == 0: return\n${call('python')}`, `function f(n) {\n  if (n === 0) return;\n${call('javascript')}\n}`),
      ...number(total),
      explanation: `Each call makes ${c} more, until n = 0. By levels: ${Array.from({length: m + 1}, (_, i) => c ** i).join(' + ')} = ${num(total)}.`,
    };
  },
};
