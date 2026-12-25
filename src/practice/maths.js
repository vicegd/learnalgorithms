/** Questions of the mathematical appendix: counting, sums, logarithms, remainders and expected values. */
import {choices, num, number} from './helpers.js';

const L = '/concepts/mathematical-background';
const times = (a, b) => Array.from({length: b - a + 1}, (_, i) => a + i).reduce((x, y) => x * y, 1);
const comb = (n, k) => Math.round(times(n - k + 1, n) / times(1, k));

export const counting = {
  id: 'counting', topic: 'maths', title: 'How many are there?', lesson: `${L}/counting-and-probability#the-four-usual-cases`,
  make(rng) {
    const kind = rng.pick(['sequences', 'permutations', 'subsets', 'combinations', 'combinations']);
    if (kind === 'sequences') {
      const k = rng.int(2, 6); const n = rng.int(2, k > 3 ? 4 : 6);
      const text = rng.pick([`How many codes of ${n} symbols can be written with ${k} different symbols, if they may repeat?`, `A form has ${n} questions, with ${k} options each. In how many ways can it be answered, choosing one option in each question?`]);
      return {text, ...number(k ** n), explanation: `Each of the ${n} positions has ${k} options, whatever the others are: ${k}^(${n}) = ${num(k ** n)}.`};
    }
    if (kind === 'permutations') {
      const n = rng.int(3, 7);
      const text = rng.pick([`In how many orders can ${n} different songs be played?`, `In how many ways can ${n} people form a queue?`]);
      return {text, ...number(times(1, n)), explanation: `${n} options for the first place, ${n - 1} for the second, and so on: ${n}! = ${num(times(1, n))}.`};
    }
    if (kind === 'subsets') {
      const n = rng.int(4, 10);
      return {text: `How many subsets does a set of ${n} elements have, counting the empty one and the whole set?`, ...number(2 ** n), explanation: `Each element is in the subset or is not: 2^(${n}) = ${num(2 ** n)}.`};
    }
    const n = rng.int(5, 10); const k = rng.int(2, 3);
    const text = rng.pick([`In how many ways can we choose ${k} people out of ${n}? The order does not matter.`, `How many groups of ${k} elements can be formed with the ${n} elements of an array?`]);
    const top = Array.from({length: k}, (_, i) => n - i).join(' · ');
    return {text, ...number(comb(n, k)), explanation: `${top} ways if the order counted. Each group appears ${k}! = ${times(1, k)} times, so ${num(times(n - k + 1, n))} / ${times(1, k)} = ${comb(n, k)}.`};
  },
};

export const sums = {
  id: 'sums', topic: 'maths', title: 'Calculate the sum', lesson: `${L}/sums-and-logarithms#arithmetic-series`,
  make(rng) {
    if (rng.chance(0.35)) {
      const k = rng.int(4, 12);
      return {text: `How much is 1 + 2 + 4 + 8 + … + ${num(2 ** k)}? (Each term is twice the previous one.)`, ...number(2 ** (k + 1) - 1), lesson: `${L}/sums-and-logarithms#geometric-series`, explanation: `It is a geometric series: the next term minus 1, ${num(2 ** (k + 1))} − 1 = ${num(2 ** (k + 1) - 1)}.`};
    }
    const n = rng.pick([10, 20, 30, 40, 50, 60, 100, 200]);
    if (rng.chance(0.5)) return {text: `How much is 1 + 2 + 3 + … + ${n}?`, ...number((n * (n + 1)) / 2), explanation: `n(n + 1)/2 = ${n} · ${n + 1} / 2 = ${num((n * (n + 1)) / 2)}.`};
    return {text: `An algorithm compares each of the ${n} elements of an array with all the ones after it. How many comparisons does it do?`, ...number((n * (n - 1)) / 2), explanation: `${n - 1} for the first one, ${n - 2} for the second, … and 0 for the last: 1 + 2 + … + ${n - 1} = ${n} · ${n - 1} / 2 = ${num((n * (n - 1)) / 2)}.`};
  },
};

export const logarithms = {
  id: 'logarithms', topic: 'maths', title: 'Logarithms', lesson: `${L}/sums-and-logarithms#logarithms`,
  make(rng) {
    const kind = rng.int(0, 2);
    if (kind === 0) {
      const k = rng.int(4, 20); const n = 2 ** k;
      return {text: `How many times can we divide ${num(n)} by 2 until only 1 is left?`, ...number(k), explanation: `${num(n)} = 2^(${k}), so its logarithm in base 2 is ${k}.`};
    }
    if (kind === 1) {
      const [n, k] = rng.pick([[100, 6], [500, 8], [1000, 9], [3000, 11], [10000, 13], [50000, 15], [100000, 16], [1000000, 19]]);
      return {text: `How many times can we divide ${num(n)} by 2, rounding down, until only 1 is left?`, ...number(k), explanation: `2^(${k}) = ${num(2 ** k)} is not more than ${num(n)}, and 2^(${k + 1}) = ${num(2 ** (k + 1))} is. The logarithm, rounded down, is ${k}.`, lesson: `${L}/sums-and-logarithms#floors-and-ceilings`};
    }
    const a = rng.int(3, 9); const lesson = `${L}/sums-and-logarithms#rules`;
    const [text, right, wrong, explanation] = rng.pick([
      [`Which one is equal to log(n^(${a}))?`, `${a} · log n`, [[`(log n)^(${a})`, 'The exponent of n goes out as a factor. This is another thing: the logarithm, raised to a power.'], [`log n + ${a}`, 'Adding corresponds to a product inside the logarithm, not to a power.'], [`log(${a} · n)`, 'That is log n plus a constant.']], 'An exponent inside a logarithm goes out as a factor. That is why log(n²) and log n have the same order.'],
      [`Which one is equal to log(${a} · n)?`, `log ${a} + log n`, [[`${a} · log n`, `That is log(n^(${a})).`], [`log ${a} · log n`, 'The product becomes a sum, not a product.'], [`log n / log ${a}`, 'That is a change of base.']], 'The logarithm of a product is the sum of the logarithms. So a constant factor inside only adds a constant.'],
      [`Which one is equal to 2^(${a} · log_(2) n)?`, `n^(${a})`, [[`${a} · n`, 'The factor is in the exponent: it becomes a power, not a product.'], [`2^(n)`, 'The logarithm undoes the power of 2.'], [`${a}^(n)`, 'n is in the base of the result, not in the exponent.']], `2^(log_(2) n) = n, and the factor ${a} raises it: n^(${a}).`],
      [`What happens to log_(2) n when n is multiplied by ${2 ** Math.min(a, 6)}?`, `It grows by ${Math.min(a, 6)}`, [[`It is multiplied by ${2 ** Math.min(a, 6)}`, 'That would be a linear function.'], [`It is multiplied by ${Math.min(a, 6)}`, 'A factor inside the logarithm adds. It does not multiply.'], ['It doubles', 'It doubles only when n is squared.']], `log_(2)(${2 ** Math.min(a, 6)} · n) = ${Math.min(a, 6)} + log_(2) n.`],
    ]);
    return {text, ...choices(rng, right, wrong.map(([t, why]) => ({text: t, why}))), explanation, lesson};
  },
};

export const remainders = {
  id: 'remainders', topic: 'maths', title: 'Whole divisions', lesson: `${L}/numbers-and-functions#division-with-remainder`,
  make(rng) {
    const b = rng.int(3, 12); const a = rng.int(b + 1, 99); const q = Math.floor(a / b);
    const ask = rng.int(0, 2);
    if (ask === 0) return {text: `What is the remainder of ${a} divided by ${b}?`, ...number(a % b), explanation: `${a} = ${b} · ${q} + ${a % b}.`};
    if (ask === 1) return {text: `Groups of ${b} students are formed with ${a}, and the last one may be incomplete. How many groups are there?`, ...number(Math.ceil(a / b)), explanation: a % b ? `${a} / ${b} is not whole, so it is rounded up: ${q} complete groups and one more, ${q + 1}.` : `${a} / ${b} = ${q}, with no remainder.`, lesson: `${L}/numbers-and-functions#whole-numbers-only`};
    const n = rng.int(5, 12); const from = rng.int(Math.ceil(n / 2), n - 1); const step = rng.int(n - from, n - 1);
    return {text: `A circular array has the positions 0 to ${n - 1}. From position ${from}, we go forwards ${step} positions. Where do we arrive?`, ...number((from + step) % n), explanation: `(${from} + ${step}) mod ${n} = ${from + step} mod ${n} = ${(from + step) % n}. After position ${n - 1} comes 0 again.`};
  },
};

export const expected = {
  id: 'expected', topic: 'maths', title: 'On average', lesson: `${L}/counting-and-probability#expected-value-the-average`,
  make(rng) {
    const kind = rng.int(0, 2);
    if (kind === 0) {
      const n = rng.int(3, 60) * 2 - 1;
      return {text: `We look for an element that is in an array of ${n}, and all the positions are equally likely. How many elements do we look at, on average, from left to right?`, ...number((n + 1) / 2), lesson: `${L}/counting-and-probability#the-average-case-of-a-search`, explanation: `(1 + 2 + … + ${n}) / ${n} = (${n} + 1) / 2 = ${(n + 1) / 2}.`};
    }
    if (kind === 1) {
      const p = rng.int(2, 20);
      return {text: `An attempt succeeds 1 time out of ${p}. How many attempts do we need, on average, until the first success?`, ...number(p), lesson: `${L}/counting-and-probability#how-long-until-it-happens`, explanation: `If the probability is p, the average is 1/p: here, ${p}.`};
    }
    const k = rng.int(2, 9); const a = rng.int(1, 4); const extra = rng.int(1, 9); const b = a + 10 * extra;
    return {text: `An operation takes ${a} ms 9 times out of 10, and ${b} ms the other one. How long do ${k * 10} operations take, on average, in total? (In ms.)`, ...number(k * (9 * a + b)), explanation: `Each one takes 0.9 · ${a} + 0.1 · ${b} = ${((9 * a + b) / 10).toString()} ms on average. Averages can be added: ${k * 10} · ${(9 * a + b) / 10} = ${k * (9 * a + b)} ms.`, lesson: `${L}/counting-and-probability#averages-can-be-added`};
  },
};
