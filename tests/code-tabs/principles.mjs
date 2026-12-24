// Test cases of the CodeTabs blocks of the Principles of Algorithmics chapter
// (see cases.mjs).

import {callCase} from './helpers.mjs';

export const PRINCIPLES = {
  'gcd-euclid': {
    kind: 'run',
    blocks: ['gcd-euclid'],
    main: {
      java: 'System.out.println(gcd(12, 18) + " " + gcd(17, 5) + " " + gcd(0, 7) + " " + gcd(1071, 462));',
      python: 'print(gcd(12, 18), gcd(17, 5), gcd(0, 7), gcd(1071, 462))',
      javascript: 'console.log(gcd(12, 18), gcd(17, 5), gcd(0, 7), gcd(1071, 462));',
    },
  },
  'factorial-error-value': {
    kind: 'run',
    blocks: ['factorial-error-value'],
    main: {
      java: 'System.out.println(factorial(-3) + " " + factorial(0) + " " + factorial(10));',
      python: 'print(factorial(-3), factorial(0), factorial(10))',
      javascript: 'console.log(factorial(-3), factorial(0), factorial(10));',
    },
  },
  'factorial-contract': {
    kind: 'run',
    blocks: ['factorial-contract'],
    main: {
      java: `System.out.println(factorial(0) + " " + factorial(12));
try { factorial(-1); } catch (IllegalArgumentException e) { System.out.println("rejected"); }`,
      python: `print(factorial(0), factorial(12))
try:
    factorial(-1)
except ValueError:
    print("rejected")`,
      javascript: `console.log(factorial(0), factorial(12));
try { factorial(-1); } catch (e) { console.log('rejected'); }`,
    },
  },
  'factorial-iterative': {
    kind: 'run',
    blocks: ['factorial-iterative'],
    main: {
      java: `System.out.println(factorial(0) + " " + factorial(13) + " " + factorial(20));
try { factorial(21); } catch (IllegalArgumentException e) { System.out.println("rejected"); }`,
      python: `print(factorial(0), factorial(13), factorial(20))
try:
    factorial(21)
except ValueError:
    print("rejected")`,
      javascript: `console.log(String(factorial(0)), String(factorial(13)), String(factorial(20)));
try { factorial(21); } catch (e) { console.log('rejected'); }`,
    },
  },
};

// ------------------------------------------------------------ pairwise

const indent = (code, n) => code.split('\n').map((l) => (l ? ' '.repeat(n) + l : l)).join('\n');

// The compute() methods of the lesson, inside a class that holds the numbers.
const PAIRWISE_WRAP = {
  java: (code) => `class Pairwise {
    private final List<Integer> numbers;

    Pairwise(List<Integer> numbers) {
        this.numbers = new ArrayList<>(numbers);
    }

${indent(code, 4)}
}`,
  python: (code) => `class Pairwise:
    def __init__(self, numbers):
        self.numbers = list(numbers)

${indent(code, 4)}`,
  javascript: (code) => `class Pairwise {
  constructor(numbers) {
    this.numbers = [...numbers];
  }

${indent(code, 2)}
}`,
};

// The same inputs in the three languages, including 1,000 pseudo-random
// numbers between 0 and 99 (a generator that is exact in JavaScript numbers).
const PAIRWISE_MAIN = {
  java: `List<List<Integer>> inputs = new ArrayList<>(List.of(
    List.of(5, 3, 5), List.of(7, 3, 6), List.of(1, 2, 3, 4), List.of(0, 0), List.of(99, 98, 99, 1)));
long x = 1;
List<Integer> big = new ArrayList<>();
for (int i = 0; i < 1000; i++) { x = x * 48271 % 2147483647; big.add((int) (x % 100)); }
inputs.add(big);
for (List<Integer> input : inputs) System.out.println(new Pairwise(input).compute());`,
  python: `inputs = [[5, 3, 5], [7, 3, 6], [1, 2, 3, 4], [0, 0], [99, 98, 99, 1]]
x = 1
big = []
for i in range(1000):
    x = x * 48271 % 2147483647
    big.append(x % 100)
inputs.append(big)
for numbers in inputs:
    print(Pairwise(numbers).compute())`,
  javascript: `const inputs = [[5, 3, 5], [7, 3, 6], [1, 2, 3, 4], [0, 0], [99, 98, 99, 1]];
let x = 1;
const big = [];
for (let i = 0; i < 1000; i++) { x = x * 48271 % 2147483647; big.push(x % 100); }
inputs.push(big);
for (const numbers of inputs) console.log(new Pairwise(numbers).compute());`,
};

const pairwise = (id) => ({kind: 'run', blocks: [id], wrap: PAIRWISE_WRAP, main: PAIRWISE_MAIN});

Object.assign(PRINCIPLES, {
  'pairwise-brute-force': pairwise('pairwise-brute-force'),
  'pairwise-sort-descending': pairwise('pairwise-sort-descending'),
  'pairwise-sort-ascending': pairwise('pairwise-sort-ascending'),
  'pairwise-linear': pairwise('pairwise-linear'),
  'pairwise-buggy': {
    kind: 'run',
    blocks: ['pairwise-buggy'],
    main: {
      java: `for (int[] a : new int[][] {{7, 3, 6}, {1, 2, 3, 4}, {5, 5}, {3, 8, 4, 0, 5, 5, 8}})
    System.out.println(buggyMaxPairwise(a));`,
      python: `for a in [[7, 3, 6], [1, 2, 3, 4], [5, 5], [3, 8, 4, 0, 5, 5, 8]]:
    print(buggy_max_pairwise(a))`,
      javascript: `for (const a of [[7, 3, 6], [1, 2, 3, 4], [5, 5], [3, 8, 4, 0, 5, 5, 8]])
  console.log(buggyMaxPairwise(a));`,
    },
  },
  'pairwise-half-pairs': {kind: 'fragment'},
});

// ------------------------------------------------------- searches and others

// Prints f(array, value) for several arrays and values. `call` gives the name
// of the function in each language; `list` makes Java pass a List<Integer>.
function searchCase(id, {call = {}, list = false, sorted = false} = {}) {
  const arrays = sorted
    ? [[], [5], [1, 3, 5, 7, 9, 11], [2, 4, 4, 4, 8, 16, 23, 42, 56, 72, 91]]
    : [[], [5], [4, 5, 6, 1, 3, 2, 7, 8], [9, 9, 1, 0, 9]];
  const values = [0, 1, 4, 5, 9, 42, 56, 100];
  const name = {java: 'search', python: 'search', javascript: 'search', ...call};
  const javaArg = list ? 'new ArrayList<>(Arrays.stream(a).boxed().toList())' : 'a';
  return {
    kind: 'run',
    blocks: [id],
    main: {
      java: `for (int[] a : new int[][] ${JSON.stringify(arrays).replace(/\[/g, '{').replace(/\]/g, '}')})
    for (int v : new int[] {${values}})
        System.out.print(${name.java}(${javaArg}, v) + " ");`,
      python: `for a in ${JSON.stringify(arrays)}:
    for v in [${values}]:
        print("true" if ${name.python}(list(a), v) else "false", end=" ")`,
      javascript: `for (const a of ${JSON.stringify(arrays)})
  for (const v of [${values}])
    process.stdout.write(${name.javascript}([...a], v) + ' ');`,
    },
  };
}

function intCase(id, name, inputs, wrapPython = (x) => x) {
  return {
    kind: 'run',
    blocks: [id],
    main: {
      java: `for (int[] a : new int[][] ${JSON.stringify(inputs).replace(/\[/g, '{').replace(/\]/g, '}')})
    System.out.println(${name.java}(a));`,
      python: `for a in ${JSON.stringify(inputs)}:
    print(${wrapPython(`${name.python}(a)`)})`,
      javascript: `for (const a of ${JSON.stringify(inputs)})
  console.log(String(${name.javascript}(a)));`,
    },
  };
}
const pyBool = (expr) => `str(${expr}).lower()`;

Object.assign(PRINCIPLES, {
  'contains-sequential': searchCase('contains-sequential', {call: {java: 'contains', python: 'contains', javascript: 'contains'}}),
  'sequential-search': searchCase('sequential-search'),
  'sentinel-search': searchCase('sentinel-search', {list: true}),
  'binary-search': searchCase('binary-search', {sorted: true}),
  'exercise-collatz-steps': {
    kind: 'run',
    blocks: ['exercise-collatz-steps'],
    main: {
      java: 'for (int n : new int[] {1, 6, 7, 27, 97}) System.out.println(steps(n));',
      python: 'for n in [1, 6, 7, 27, 97]:\n    print(steps(n))',
      javascript: 'for (const n of [1, 6, 7, 27, 97]) console.log(steps(n));',
    },
  },
  'exercise-max-pairwise-counterexample': intCase(
    'exercise-max-pairwise-counterexample',
    {java: 'maxPairwise', python: 'max_pairwise', javascript: 'maxPairwise'},
    [[1, 2], [2, 1], [3, 1, 2], [5, 5, 1], [0, 0, 0], [7, 3, 6]],
  ),
  'exercise-equal-neighbors': intCase(
    'exercise-equal-neighbors',
    {java: 'hasEqualNeighbors', python: 'has_equal_neighbors', javascript: 'hasEqualNeighbors'},
    [[], [1], [1, 1], [1, 2, 3], [1, 2, 2, 3], [3, 1, 3]],
    pyBool,
  ),
});

// ------------------------------------------- overflow, times and loop counts

const same = (text) => ({java: text, python: text, javascript: text});
const SUM = {
  java: 'long sum(int[] v) { long total = 0; for (int x : v) total += x; return total; }',
  python: 'def sum_vector(v):\n    total = 0\n    for x in v:\n        total += x\n    return total',
  javascript: 'function sum(v) { let total = 0; for (const x of v) total += x; return total; }',
};
const vectorOf = (size) => ({
  java: `int[] vector = new int[${size}];\nArrays.fill(vector, 1);`,
  python: `import time\nvector = [1] * ${size}`,
  javascript: `const vector = new Array(${size}).fill(1);`,
});
// Statements that count something: `before` declares the variables, and the
// value of each expression of `show` is printed.
const counting = (id, before, show) => ({
  kind: 'run',
  statements: true,
  blocks: [id],
  before,
  main: {
    java: `System.out.println(${show.map((x) => `"${x} = " + ${x}`).join(' + ", " + ')});`,
    python: `print(${show.map((x) => `f"${x} = {${x}}"`).join(', ')}, sep=", ")`,
    javascript: `console.log(${show.map((x) => `"${x} = " + ${x}`).join(' + ", " + ')});`,
  },
});
const OPERATION = {
  java: 'int count = 0;\nvoid operation() { count++; }',
  python: 'count = 0\ndef operation():\n    global count\n    count += 1',
  javascript: 'let count = 0;\nfunction operation() { count++; }',
};
const N = {java: 'int n = 100;', python: 'n = 100', javascript: 'const n = 100;'};

Object.assign(PRINCIPLES, {
  'factorial-naive': callCase('factorial-naive', 'factorial', [[0], [1], [5], [15]]),
  // the point of the lesson: only Java overflows
  'pairwise-int-overflow': {
    kind: 'run',
    nested: true,
    blocks: ['pairwise-int-overflow'],
    main: {
      java: 'System.out.println(new MaxPairWiseProduct().compute());',
      python: 'print(MaxPairWiseProduct().compute())',
      javascript: 'console.log(new MaxPairWiseProduct().compute());',
    },
    expected: {java: '1215752192', python: '100000000000', javascript: '100000000000'},
  },
  'pairwise-long': {
    kind: 'run',
    blocks: ['pairwise-long'],
    wrap: {
      java: (code) => `class Pairwise {\n${indent(code, 4)}\n}`,
      python: (code) => `class Pairwise:\n${indent(code, 4)}`,
      javascript: (code) => `class Pairwise {\n${indent(code, 2)}\n}`,
    },
    main: {
      java: 'System.out.println(new Pairwise().compute());',
      python: 'print(Pairwise().compute())',
      javascript: 'console.log(String(new Pairwise().compute()));',
    },
  },
  'pairwise-promotion': {
    kind: 'run',
    statements: true,
    blocks: ['pairwise-promotion'],
    main: {
      java: 'System.out.println("wrong = " + wrong);\nSystem.out.println("right = " + right);',
      python: 'print("right =", right)',
      javascript: "console.log('right = ' + right);\nconsole.log('exact = ' + exact);",
    },
    expected: {
      java: 'wrong = 1215752192\nright = 100000000000',
      python: 'right = 100000000000',
      javascript: 'right = 100000000000\nexact = 100000000000',
    },
  },
  // random: each run may find a different counterexample
  'pairwise-stress-test': {
    kind: 'run',
    statements: true,
    blocks: ['pairwise-stress-test'],
    support: {
      java: `long bruteForce(int[] a) {
    long best = 0;
    for (int i = 0; i < a.length; i++)
        for (int j = i + 1; j < a.length; j++) best = Math.max(best, (long) a[i] * a[j]);
    return best;
}

long buggyMaxPairwise(int[] a) {
    int max1 = -1, max2 = -1;
    for (int x : a) if (x > max1) max1 = x;
    for (int x : a) if (x != max1 && x > max2) max2 = x;   // BUG
    return (long) max1 * max2;
}`,
      python: `def brute_force(a):
    return max(a[i] * a[j] for i in range(len(a)) for j in range(i + 1, len(a)))


def buggy_max_pairwise(a):
    max1 = max(a)
    max2 = max((x for x in a if x != max1), default=-1)   # BUG
    return max1 * max2`,
      javascript: `function bruteForce(a) {
  let best = 0;
  for (let i = 0; i < a.length; i++)
    for (let j = i + 1; j < a.length; j++) best = Math.max(best, a[i] * a[j]);
  return best;
}

function buggyMaxPairwise(a) {
  let max1 = -1, max2 = -1;
  for (const x of a) if (x > max1) max1 = x;
  for (const x of a) if (x !== max1 && x > max2) max2 = x;   // BUG
  return max1 * max2;
}`,
    },
    main: same(''),
    match: /^Counterexample: \[[\d, ]+\] expected \d+ but got -?\d+$/,
  },
  'measure-clock': {
    kind: 'run',
    statements: true,
    blocks: ['measure-clock'],
    support: SUM,
    before: vectorOf(1_000_000),
    main: same(''),
    match: /^Time: \d+ ms$/,
  },
  'measure-repetitions': {
    kind: 'run',
    statements: true,
    blocks: ['measure-repetitions'],
    support: SUM,
    before: vectorOf(1000),
    main: {
      java: 'System.out.println("One execution: about " + (t2 - t1) + " microseconds");',
      python: 'print(f"One execution: about {(t2 - t1) * 1000:.0f} microseconds")',
      javascript: "console.log('One execution: about ' + Math.round(t2 - t1) + ' microseconds');",
    },
    match: /^One execution: about \d+ microseconds$/,
  },
  'loop-triangular': counting('loop-triangular', {java: 'int n = 100, count = 0;', python: 'n, count = 100, 0', javascript: 'const n = 100;\nlet count = 0;'}, ['n', 'count']),
  'loop-doubling': counting('loop-doubling', {java: 'int n = 100, count = 0;', python: 'n, count = 100, 0', javascript: 'const n = 100;\nlet count = 0;'}, ['n', 'count']),
  'loop-matrix': counting(
    'loop-matrix',
    {
      java: 'int[][] matrix = {{1, 2, 3}, {4, 5, 6}};\nint rows = 2, cols = 3;',
      python: 'matrix = [[1, 2, 3], [4, 5, 6]]\nrows, cols = 2, 3',
      javascript: 'const matrix = [[1, 2, 3], [4, 5, 6]];\nconst rows = 2, cols = 3;',
    },
    ['total'],
  ),
  // every value is in the list, but the search does not find all of them
  'binary-search-buggy': {
    kind: 'run',
    blocks: ['binary-search-buggy'],
    wrap: {
      java: (code) => `boolean search(int[] list, int value) {\n${indent(code, 4)}\n}`,
      python: (code) => `def search(lst, value):\n${indent(code, 4)}`,
      javascript: (code) => `function search(list, value) {\n${indent(code, 2)}\n}`,
    },
    main: {
      java: 'int[] list = {1, 3, 5, 7, 9, 11};\nfor (int value : list) System.out.println(value + ": " + (search(list, value) ? "found" : "NOT found"));',
      python: 'lst = [1, 3, 5, 7, 9, 11]\nfor value in lst:\n    print(f"{value}: {\'found\' if search(lst, value) else \'NOT found\'}")',
      javascript: "const list = [1, 3, 5, 7, 9, 11];\nfor (const value of list) console.log(value + ': ' + (search(list, value) ? 'found' : 'NOT found'));",
    },
  },
  'exercise-growing-step': counting('exercise-growing-step', N, ['n', 'i', 's']),
  'exercise-doubling-bounds': {...counting('exercise-doubling-bounds', N, ['n', 'count']), support: OPERATION},
  'exercise-early-exit': {
    ...counting(
      'exercise-early-exit',
      {
        java: 'int[] a = {3, 1, -2, 5, 4};\nint n = a.length;',
        python: 'a = [3, 1, -2, 5, 4]\nn = len(a)',
        javascript: 'const a = [3, 1, -2, 5, 4];\nconst n = a.length;',
      },
      ['n', 'count'],
    ),
    support: OPERATION,
  },
});
