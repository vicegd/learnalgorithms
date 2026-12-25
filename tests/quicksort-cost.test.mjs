import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import {makeRandom} from '../src/practice/random.js';

const lesson = fs.readFileSync('concepts/05-sorting/05-quicksort.mdx', 'utf8');
const block = (id) => lesson.split(`<CodeTabs id="${id}">`)[1].split('```javascript')[1].split('```')[0].replace(/^[^\n]*\n/, '');

/** The number of comparisons that the code of the lesson does. */
function comparisons(id, numbers) {
  const Util = {swap: (a, i, j) => { [a[i], a[j]] = [a[j], a[i]]; }};
  const Sorter = new Function('Util', `return class { ${block('quicksort-median-of-three')}\n${block(id)} };`)(Util);
  let count = 0;
  const elements = numbers.map((x) => ({valueOf() { count += 1; return x; }}));
  new Sorter().sort(elements);
  const calls = count;
  assert.deepEqual(elements.map(Number), [...numbers].sort((a, b) => a - b));
  return calls / 2; // each comparison reads two values
}

test('three-way Quicksort is linear with equal elements, and n log n with many repeated ones', () => {
  const rng = makeRandom('quicksort'); const n = 2000;
  const bound = 3 * n * Math.log2(n);
  for (const values of [1, 2, 3, 10, 100, 1e9]) {
    const cost = comparisons('quicksort-three-way', Array.from({length: n}, () => rng.int(1, values)));
    assert.ok(cost < (values === 1 ? 4 * n : bound), `${values} different values: ${cost} comparisons`);
  }
});

test('the partition of the lesson is quadratic with equal elements, as the lesson says', () => {
  const equal = (n) => comparisons('quicksort', Array(n).fill(7));
  assert.ok(equal(1000) > 3 * equal(500));
  const rng = makeRandom('different');
  assert.ok(comparisons('quicksort', rng.shuffle(Array.from({length: 1000}, (_, i) => i))) < 3 * 1000 * Math.log2(1000));
});
