// Test cases of the CodeTabs blocks of the Principles of Algorithmics chapter
// (see cases.mjs).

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
