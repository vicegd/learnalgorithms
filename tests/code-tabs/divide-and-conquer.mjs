// Test cases of the CodeTabs blocks of the Brute Force and Divide and Conquer
// chapters (see cases.mjs).

import {callCase, named, lit} from './helpers.mjs';

const V = [4, 5, 6, 1, 3, 2, 7, 8];
// the example of the lesson, the one of its practice, all negative, all positive, and one element
const SUBARRAYS = [[3, -5, 4, -1, 2, 1, -6, 3], [-2, 6, -3, 4, -8, 5], [-5, -2, -9], [1, 2, 3], [7]];
const SORTED = [1, 3, 5, 7, 9, 11, 13];

export const DIVIDE_AND_CONQUER = {
  'string-matching-naive': callCase('string-matching-naive', 'match', [
    ['ABAABABACABA', 'ABAC'],
    ['ABAABABACABA', 'ABAB'],
    ['AAAA', 'B'],
    ['AB', 'ABC'],
    ['ABC', ''],
  ]),
  'knapsack-exhaustive': {
    kind: 'run',
    statements: true,
    blocks: ['knapsack-exhaustive'],
    before: {
      java: 'int[] w = {6, 5, 5}, v = {8, 5, 5};\nint n = 3, W = 10;',
      python: 'w, v = [6, 5, 5], [8, 5, 5]\nn, W = 3, 10',
      javascript: 'const w = [6, 5, 5], v = [8, 5, 5];\nconst n = 3, W = 10;',
    },
    main: {
      java: 'System.out.println(bestValue + " " + bestMask);',
      python: 'print(best_value, best_mask)',
      javascript: 'console.log(bestValue + " " + bestMask);',
    },
  },
  'solution-pairs-that-cancel': {
    kind: 'run',
    statements: true,
    blocks: ['solution-pairs-that-cancel'],
    before: {
      java: 'int[] a = {3, -3, 0, 5, 0, -5, 2};\nint n = a.length;',
      python: 'a = [3, -3, 0, 5, 0, -5, 2]\nn = len(a)',
      javascript: 'const a = [3, -3, 0, 5, 0, -5, 2];\nconst n = a.length;',
    },
    main: {java: 'System.out.println(count);', python: 'print(count)', javascript: 'console.log(count);'},
  },
  'prefix-sums': {
    kind: 'run',
    blocks: ['prefix-sums'],
    main: {
      java: `long[] prefix = prefixSums(new int[] {4, 2, 7, 1, 3, 5, 6});
System.out.println(Arrays.toString(prefix));
System.out.println(rangeSum(prefix, 2, 4) + " " + rangeSum(prefix, 0, 6) + " " + rangeSum(prefix, 5, 5));`,
      python: `prefix = prefix_sums([4, 2, 7, 1, 3, 5, 6])
print(prefix)
print(range_sum(prefix, 2, 4), range_sum(prefix, 0, 6), range_sum(prefix, 5, 5))`,
      javascript: `const prefix = prefixSums([4, 2, 7, 1, 3, 5, 6]);
console.log('[' + prefix.join(', ') + ']');
console.log(rangeSum(prefix, 2, 4) + ' ' + rangeSum(prefix, 0, 6) + ' ' + rangeSum(prefix, 5, 5));`,
    },
  },
  'two-pointers': callCase('two-pointers', named('pairWithSum'), [[[1, 3, 4, 6, 8, 11], 10], [[1, 3, 4, 6, 8, 11], 12], [[1, 3, 4, 6, 8, 11], 100], [[5], 10]], {
    support: {
      java: 'static String fmt(int[] x) { return x == null ? "there is none" : Arrays.toString(x); }',
      python: 'def fmt(x):\n    return "there is none" if x is None else str(x)',
      javascript: "fmt = (x) => (x === null ? 'there is none' : '[' + x.join(', ') + ']');",
    },
  }),
  'sliding-window-fixed': callCase('sliding-window-fixed', named('bestWindow'), [[[4, 2, 7, 1, 3, 5, 6], 3], [[4, 2, 7, 1, 3, 5, 6], 1], [[4, 2, 7, 1, 3, 5, 6], 7], [[-5, -1, -2], 2]]),
  'sliding-window-variable': callCase('sliding-window-variable', named('longestWithoutRepeats'), [['programming'], ['algorithms'], ['abba'], ['aaaa'], ['']]),
  'solution-shortest-run': callCase('solution-shortest-run', named('shortestRun'), [[[2, 3, 1, 2, 4, 3], 7], [[1, 1, 1], 3], [[1, 1, 1], 4], [[1, 9, 1], 9]]),
  'solution-how-many-groups': callCase('solution-how-many-groups', named('countGroups'), [[[1, 2, -2, 3, -1], 2], [[0, 0, 0], 0], [[1, 1, 1], 2], [[5], 3]]),
  'max-subarray-quadratic': callCase('max-subarray-quadratic', named('maxSubarrayQuadratic'), SUBARRAYS.map((a) => [a])),
  'max-subarray-divide': callCase('max-subarray-divide', named('maxSubarray'), SUBARRAYS.map((a) => [0, a.length - 1, a])),
  'max-subarray-linear': callCase('max-subarray-linear', named('maxSubarrayLinear'), SUBARRAYS.map((a) => [a])),
  'solution-four-numbers': callCase('solution-four-numbers', 'solve', SUBARRAYS.map((a) => [0, a.length - 1, a])),
  'divide-and-conquer-scheme': {kind: 'fragment'},
  'sum-three-ways': {
    kind: 'run',
    blocks: ['sum-three-ways'],
    main: {
      java: `int[] v = ${lit('java', V)};
System.out.println(sumIterative(v) + " " + sumBySubtraction(0, v) + " " + sumByDivision(0, v.length - 1, v));`,
      python: `v = ${lit('python', V)}
print(sum_iterative(v), sum_by_subtraction(0, v), sum_by_division(0, len(v) - 1, v))`,
      javascript: `const v = ${lit('javascript', V)};
console.log(sumIterative(v) + " " + sumBySubtraction(0, v) + " " + sumByDivision(0, v.length - 1, v));`,
    },
  },
  'factorial-recursive-dc': callCase('factorial-recursive-dc', named('factorialRecursive'), [[0], [1], [5], [15]]),
  'factorial-iterative-dc': callCase('factorial-iterative-dc', named('factorialIterative'), [[0], [1], [5], [15]]),
  'search-by-subtraction': callCase(
    'search-by-subtraction',
    named('searchBySubtraction'),
    [[0, V, 4], [0, V, 8], [0, V, 3], [0, V, 9], [0, [], 1]].map(([i, v, x]) => [i, v, x]),
    {support: notFound()},
  ),
  'search-by-division': callCase(
    'search-by-division',
    named('searchByDivision'),
    [1, 7, 13, 0, 8, 14].map((x) => [0, SORTED.length - 1, SORTED, x]),
    {support: notFound()},
  ),
  'fibonacci-naive': callCase('fibonacci-naive', named('fibonacciNaiveRecursive'), [[0], [1], [2], [10], [20]]),
  'fibonacci-iterative': callCase('fibonacci-iterative', named('fibonacciIterative'), [[0], [1], [2], [10], [50], [78]]),
  'fibonacci-array': callCase('fibonacci-array', named('fibonacciArray'), [[0], [1], [2], [10], [50], [78]]),
  'fibonacci-tail-recursive': callCase('fibonacci-tail-recursive', named('fibonacciTailRecursive'), [[0], [1], [2], [10], [50], [78]]),
  'fibonacci-logarithmic': callCase('fibonacci-logarithmic', named('fibonacciLogarithmic'), [[0], [1], [2], [10], [50], [78]]),
  'gcd-naive': callCase('gcd-naive', {java: 'naiveGCD', python: 'naive_gcd', javascript: 'naiveGCD'}, [[300, 120], [17, 5], [12, 18], [1071, 462]]),
  'gcd-euclidean-recursive': callCase('gcd-euclidean-recursive', 'euclidean', [[300, 120], [17, 5], [12, 18], [1071, 462], [7, 0]]),
};

// the searches return Integer.MIN_VALUE in Java and -1 in Python and
// JavaScript when the value is not found: fmt prints both as "not found"
function notFound() {
  return {
    java: `static String fmt(int x) { return x < 0 ? "not found" : String.valueOf(x); }`,
    python: `def fmt(x):\n    return "not found" if x < 0 else str(x)`,
    javascript: `fmt = (x) => (x < 0 ? 'not found' : String(x));`,
  };
}

// ----------------------------------------------------------- classic problems

const UNSORTED = [[4, 5, 6, 1, 3, 2, 7, 8], [5], [2, 1], [3, 3, 1, 3, 2, 3], [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]];

// partition of the code repository: central pivot, moved to the beginning
const PARTITION = {
  java: `static class Util {
    static int partition(int[] v, int left, int right) {
        int center = (left + right) / 2;
        int pivot = v[center];
        int t = v[center]; v[center] = v[left]; v[left] = t;
        int i = left;
        for (int j = left + 1; j <= right; j++)
            if (v[j] <= pivot) { i++; t = v[i]; v[i] = v[j]; v[j] = t; }
        t = v[left]; v[left] = v[i]; v[i] = t;
        return i;
    }
}`,
  python: `class util:
    @staticmethod
    def partition(v, left, right):
        center = (left + right) // 2
        pivot = v[center]
        v[center], v[left] = v[left], v[center]
        i = left
        for j in range(left + 1, right + 1):
            if v[j] <= pivot:
                i += 1
                v[i], v[j] = v[j], v[i]
        v[left], v[i] = v[i], v[left]
        return i`,
  javascript: `const Util = {
  partition(v, left, right) {
    const center = Math.floor((left + right) / 2);
    const pivot = v[center];
    [v[center], v[left]] = [v[left], v[center]];
    let i = left;
    for (let j = left + 1; j <= right; j++)
      if (v[j] <= pivot) { i++; [v[i], v[j]] = [v[j], v[i]]; }
    [v[left], v[i]] = [v[i], v[left]];
    return i;
  },
};`,
};

function sortInPlaceCase(blocks, call) {
  return {
    kind: 'run',
    blocks,
    main: {
      java: `for (int[] a : ${lit('java', UNSORTED)}) { ${call.java}; System.out.println(Arrays.toString(a)); }`,
      python: `for a in ${lit('python', UNSORTED)}:\n    ${call.python}\n    print(a)`,
      javascript: `for (const a of ${lit('javascript', UNSORTED)}) { ${call.javascript}; console.log('[' + a.join(', ') + ']'); }`,
    },
  };
}

Object.assign(DIVIDE_AND_CONQUER, {
  'mergesort-combine': {kind: 'part'},
  'mergesort-dc': sortInPlaceCase(['mergesort-dc', 'mergesort-combine'], {
    java: 'mergesort(0, a.length - 1, a)',
    python: 'mergesort(0, len(a) - 1, a)',
    javascript: 'mergesort(0, a.length - 1, a)',
  }),
  hanoi: {
    kind: 'run',
    blocks: ['hanoi'],
    support: {
      java: 'void moveDisc(char from, char to) { System.out.print(from + "" + to + " "); }',
      python: 'def move_disc(source, target):\n    print(source + target, end=" ")',
      javascript: 'function moveDisc(from, to) { process.stdout.write(from + to + " "); }',
    },
    main: {java: "move(3, 'A', 'B', 'C');", python: 'move(3, "A", "B", "C")', javascript: "move(3, 'A', 'B', 'C');"},
  },
  karatsuba: {kind: 'fragment'},
  'majority-naive': callCase('majority-naive', named('hasMajorityNaive'), UNSORTED.map((a) => [a])),
  'majority-sorting': callCase('majority-sorting', named('hasMajoritySorting'), UNSORTED.map((a) => [a])),
  'mode-sorting': callCase('mode-sorting', named('calculateModeSorting'), UNSORTED.map((a) => [a])),
  'median-sorting': callCase('median-sorting', named('medianBySorting'), UNSORTED.map((a) => [a])),
  'median-quickselect': callCase('median-quickselect', named('medianQuickselect'), [[[4, 5, 6, 1, 3, 2, 7]], ...UNSORTED.map((a) => [a])], {
    support: PARTITION,
  }),
  'solution-counting-inversions': {
    kind: 'run',
    blocks: ['solution-counting-inversions'],
    main: {
      java: `for (int[] a : ${lit('java', UNSORTED)}) System.out.println(countInversions(a, new int[a.length], 0, a.length - 1));`,
      python: `for a in ${lit('python', UNSORTED)}:\n    print(count_inversions(a, [0] * len(a), 0, len(a) - 1))`,
      javascript: `for (const a of ${lit('javascript', UNSORTED)}) console.log(countInversions(a, new Array(a.length), 0, a.length - 1));`,
    },
  },
  'solution-peak': callCase('solution-peak', 'peak', [[[1, 3, 2]], [[1, 2, 3, 4]], [[4, 3, 2, 1]], [[1, 5, 2, 6, 3]], [[7]]]),
  'solution-min-rotated': callCase('solution-min-rotated', named('minRotated'), [[[4, 5, 6, 7, 1, 2, 3]], [[1, 2, 3]], [[3, 1, 2]], [[2, 3, 1]], [[5]]]),
  'solution-isqrt': {
    kind: 'run',
    blocks: ['solution-isqrt'],
    main: {
      java: 'for (long n : new long[] {0, 1, 15, 16, 17, 1_000_000_000_000_000_000L, 999_999_999_999_999_999L}) System.out.println(isqrt(n));',
      python: 'for n in [0, 1, 15, 16, 17, 10**18, 10**18 - 1]:\n    print(isqrt(n))',
      javascript: 'for (const n of [0n, 1n, 15n, 16n, 17n, 10n ** 18n, 10n ** 18n - 1n]) console.log(String(isqrt(n)));',
    },
  },
  'solution-median-two-arrays': callCase('solution-median-two-arrays', 'median', [
    [[1, 3, 5], [2, 4, 6]],
    [[1, 2, 3], [4, 5, 6]],
    [[4, 5, 6], [1, 2, 3]],
    [[1], [2]],
    [[1, 1, 1], [1, 1, 1]],
  ]),
});

Object.assign(DIVIDE_AND_CONQUER, {
  'mergesort-analysis': {
    ...sortInPlaceCase(['mergesort-analysis'], {
      java: 'mergesort(a, 0, a.length - 1)',
      python: 'mergesort(a, 0, len(a) - 1)',
      javascript: 'mergesort(a, 0, a.length - 1)',
    }),
    support: {
      java: `void merge(int[] v, int left, int center, int right) {
    int[] aux = v.clone();
    int i = left, j = center + 1;
    for (int k = left; k <= right; k++)
        v[k] = (j > right || (i <= center && aux[i] <= aux[j])) ? aux[i++] : aux[j++];
}`,
      python: `def merge(v, left, center, right):
    aux = v.copy()
    i, j = left, center + 1
    for k in range(left, right + 1):
        if j > right or (i <= center and aux[i] <= aux[j]):
            v[k] = aux[i]
            i += 1
        else:
            v[k] = aux[j]
            j += 1`,
      javascript: `function merge(v, left, center, right) {
  const aux = [...v];
  let i = left, j = center + 1;
  for (let k = left; k <= right; k++)
    v[k] = (j > right || (i <= center && aux[i] <= aux[j])) ? aux[i++] : aux[j++];
}`,
    },
  },
  // the calendar of 8 players: row i, the rivals of player i on days 1 to 7
  'tournament-schedule': {
    kind: 'run',
    blocks: ['tournament-schedule'],
    support: {
      java: `void completeCrossMatches(int[][] table, int lower, int center, int upper) {
    int half = center - lower + 1;
    for (int i = 0; i < half; i++)
        for (int d = 0; d < half; d++) {
            int a = lower + i, b = center + 1 + (i + d) % half;
            table[a][half + d] = b;
            table[b][half + d] = a;
        }
}`,
      python: `def complete_cross_matches(table, lower, center, upper):
    half = center - lower + 1
    for i in range(half):
        for d in range(half):
            a, b = lower + i, center + 1 + (i + d) % half
            table[a][half + d] = b
            table[b][half + d] = a`,
      javascript: `function completeCrossMatches(table, lower, center, upper) {
  const half = center - lower + 1;
  for (let i = 0; i < half; i++)
    for (let d = 0; d < half; d++) {
      const a = lower + i, b = center + 1 + (i + d) % half;
      table[a][half + d] = b;
      table[b][half + d] = a;
    }
}`,
    },
    main: {
      java: `int n = 8;
int[][] table = new int[n + 1][n];
schedule(table, 1, n);
for (int i = 1; i <= n; i++)
    System.out.println("player " + i + ": " + Arrays.toString(Arrays.copyOfRange(table[i], 1, n)));`,
      python: `n = 8
table = [[0] * n for _ in range(n + 1)]
schedule(table, 1, n)
for i in range(1, n + 1):
    print(f"player {i}: {table[i][1:]}")`,
      javascript: `const n = 8;
const table = Array.from({length: n + 1}, () => new Array(n).fill(0));
schedule(table, 1, n);
for (let i = 1; i <= n; i++) console.log('player ' + i + ': [' + table[i].slice(1).join(', ') + ']');`,
    },
  },
});
