// Amortized analysis, games, more dynamic programming, and chapters 14 to 17 (see cases.mjs).

import {FORMAT, callCase, named} from './helpers.mjs';

/** A case with the program of each language written by hand. */
const program = (id, java, python, javascript, extra = {}) => ({kind: 'run', blocks: [id], main: {java, python, javascript}, ...extra});
const classCase = (id, java, python, javascript) => program(id, java, python, javascript, {nested: true});

const CITIES = [[0, 10, 15, 20, 12], [10, 0, 35, 25, 9], [15, 35, 0, 30, 28], [20, 25, 30, 0, 14], [12, 9, 28, 14, 0]];
const NETWORK = [[0, 10, 9, 0, 0, 0], [0, 0, 0, 6, 4, 0], [0, 0, 0, 0, 9, 0], [0, 0, 0, 0, 0, 8], [0, 0, 0, 5, 0, 10], [0, 0, 0, 0, 0, 0]];
const POINTS = [[1, 2], [2, 6], [4, 1], [4, 4], [5, 7], [6, 3], [7, 5], [8, 1], [9, 4], [3, 3]];

/** Points at random (the same ones in the three languages), to compare with brute force. */
const RANDOM_POINTS = {
  java: 'int[][] many = new int[300][];\nlong seed = 7;\nfor (int i = 0; i < 300; i++) { seed = seed * 48271 % 2147483647; int x = (int) (seed % 10007); seed = seed * 48271 % 2147483647; many[i] = new int[] {x, (int) (seed % 10007)}; }',
  python: 'many = []\nseed = 7\nfor i in range(300):\n    seed = seed * 48271 % 2147483647\n    x = seed % 10007\n    seed = seed * 48271 % 2147483647\n    many.append([x, seed % 10007])',
  javascript: 'const many = [];\nlet seed = 7;\nfor (let i = 0; i < 300; i++) { seed = seed * 48271 % 2147483647; const x = seed % 10007; seed = seed * 48271 % 2147483647; many.push([x, seed % 10007]); }',
};
/** Cities on a map, with whole distances, and the length of a tour. */
const MAP = {
  java: `static int[][] map(int n) {
    int[][] p = new int[n][];
    long seed = 11;
    for (int i = 0; i < n; i++) { seed = seed * 48271 % 2147483647; int x = (int) (seed % 1000); seed = seed * 48271 % 2147483647; p[i] = new int[] {x, (int) (seed % 1000)}; }
    int[][] d = new int[n][n];
    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) d[i][j] = (int) Math.ceil(Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]));
    return d;
}
static int length(int[][] d, int[] tour) {
    int total = 0;
    for (int i = 0; i < tour.length; i++) total += d[tour[i]][tour[(i + 1) % tour.length]];
    return total;
}`,
  python: `import math

def city_map(n):
    p, seed = [], 11
    for _ in range(n):
        seed = seed * 48271 % 2147483647
        x = seed % 1000
        seed = seed * 48271 % 2147483647
        p.append((x, seed % 1000))
    return [[math.ceil(math.hypot(a[0] - b[0], a[1] - b[1])) for b in p] for a in p]

def length(d, tour):
    return sum(d[tour[i]][tour[(i + 1) % len(tour)]] for i in range(len(tour)))`,
  javascript: `const cityMap = (n) => {
  const p = [];
  let seed = 11;
  for (let i = 0; i < n; i++) { seed = seed * 48271 % 2147483647; const x = seed % 1000; seed = seed * 48271 % 2147483647; p.push([x, seed % 1000]); }
  return p.map((a) => p.map((b) => Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1]))));
};
const length = (d, tour) => tour.reduce((total, u, i) => total + d[u][tour[(i + 1) % tour.length]], 0);`,
};

export const ADVANCED = {
  'binary-counter': program(
    'binary-counter',
    `boolean[] bits = new boolean[4];
int total = 0;
for (int i = 1; i <= 16; i++) {
    int changes = increment(bits);
    total += changes;
    System.out.println(i + ": " + changes + " changes, " + total + " in total");
}`,
    `bits = [False] * 4
total = 0
for i in range(1, 17):
    changes = increment(bits)
    total += changes
    print(f"{i}: {changes} changes, {total} in total")`,
    `const bits = new Array(4).fill(false);
let total = 0;
for (let i = 1; i <= 16; i++) {
  const changes = increment(bits);
  total += changes;
  console.log(i + ': ' + changes + ' changes, ' + total + ' in total');
}`,
  ),
  'matrix-chain': callCase('matrix-chain', named('matrixChain'), [[[10, 100, 5, 50, 20]], [[10, 100, 5, 50]], [[3, 4]], [[30, 35, 15, 5, 10, 20, 25]]]),
  'held-karp': callCase('held-karp', named('shortestTour'), [[CITIES], [[[0, 7], [7, 0]]]]),
  party: callCase('party', 'party', [[[[1, 2], [3, 4], [5], [], [], []], [10, 6, 7, 3, 4, 9], 0], [[[1, 2], [], []], [10, 6, 7], 0]]),
  // from the empty board it takes too long in the browser: two moves already done
  minimax: callCase('minimax', 'minimax', [[[1, 0, 0, 0, -1, 0, 0, 0, 0], 1], [[1, -1, 0, 0, 0, 0, 0, 0, 0], 1], [[1, 1, 0, -1, -1, 0, 0, 0, 0], -1]]),
  'alpha-beta': {
    kind: 'run',
    blocks: ['minimax', 'alpha-beta'],
    main: {
      java: `System.out.println("empty board: " + alphaBeta(new int[9], 1, -2, 2));
int different = 0;
for (int a = 0; a < 9; a++)
    for (int b = 0; b < 9; b++) {
        if (a == b) continue;
        int[] board = new int[9];
        board[a] = 1;
        board[b] = -1;
        int c = (a + b + 1) % 9;
        if (board[c] == 0) board[c] = 1;
        else continue;
        if (minimax(board, -1) != alphaBeta(board, -1, -2, 2)) different++;
    }
System.out.println("boards with a different value: " + different);`,
      python: `print("empty board:", alpha_beta([0] * 9, 1, -2, 2))
different = 0
for a in range(9):
    for b in range(9):
        c = (a + b + 1) % 9
        if len({a, b, c}) < 3:
            continue
        board = [0] * 9
        board[a], board[b], board[c] = 1, -1, 1
        if minimax(board, -1) != alpha_beta(board, -1, -2, 2):
            different += 1
print("boards with a different value:", different)`,
      javascript: `console.log('empty board: ' + alphaBeta(new Array(9).fill(0), 1, -2, 2));
let different = 0;
for (let a = 0; a < 9; a++)
  for (let b = 0; b < 9; b++) {
    const c = (a + b + 1) % 9;
    if (new Set([a, b, c]).size < 3) continue;
    const board = new Array(9).fill(0);
    board[a] = 1; board[b] = -1; board[c] = 1;
    if (minimax(board, -1) !== alphaBeta(board, -1, -2, 2)) different++;
  }
console.log('boards with a different value: ' + different);`,
    },
  },

  // -- Chapter 14 ---------------------------------------------------------------
  'merge-runs': program(
    'merge-runs',
    'System.out.println(mergeRuns(List.of(List.of(2, 7, 9), List.of(1, 4, 8), List.of(3, 5, 6))));\nSystem.out.println(mergeRuns(List.of(List.of(), List.of(5, 5), List.of(5))));',
    'print(merge_runs([[2, 7, 9], [1, 4, 8], [3, 5, 6]]))\nprint(merge_runs([[], [5, 5], [5]]))',
    "console.log('[' + mergeRuns([[2, 7, 9], [1, 4, 8], [3, 5, 6]]).join(', ') + ']');\nconsole.log('[' + mergeRuns([[], [5, 5], [5]]).join(', ') + ']');",
  ),
  'map-reduce': program(
    'map-reduce',
    'countWords(List.of("the cat and the dog", "the dog", "a cat")).forEach((word, times) -> System.out.println(word + ": " + times));',
    'for word, times in count_words(["the cat and the dog", "the dog", "a cat"]).items():\n    print(f"{word}: {times}")',
    "for (const [word, times] of countWords(['the cat and the dog', 'the dog', 'a cat'])) console.log(word + ': ' + times);",
  ),
  // how often each of 10 elements is chosen, with 60,000 samples of 3: about 18,000
  'reservoir-sampling': program(
    'reservoir-sampling',
    `int[] times = new int[10];
Random random = new Random();
for (int i = 0; i < 60000; i++)
    for (int x : sample(java.util.stream.IntStream.range(0, 10).iterator(), 3, random)) times[x]++;
boolean fair = Arrays.stream(times).allMatch(t -> t > 17000 && t < 19000);
System.out.println(fair ? "every element, about 3 times out of 10" : "not fair: " + Arrays.toString(times));
System.out.println(sample(List.of(4, 8).iterator(), 3, random));`,
    `times = [0] * 10
for _ in range(60000):
    for x in sample(range(10), 3):
        times[x] += 1
fair = all(17000 < t < 19000 for t in times)
print("every element, about 3 times out of 10" if fair else f"not fair: {times}")
print(sample([4, 8], 3))`,
    `const times = new Array(10).fill(0);
for (let i = 0; i < 60000; i++)
  for (const x of sample(times.keys(), 3)) times[x]++;
const fair = times.every((t) => t > 17000 && t < 19000);
console.log(fair ? 'every element, about 3 times out of 10' : 'not fair: ' + times);
console.log('[' + sample([4, 8], 3).join(', ') + ']');`,
  ),
  'misra-gries': program(
    'misra-gries',
    `frequent(List.of("a b a c a d".split(" ")), 3).forEach((x, count) -> System.out.println(x + ": " + count));
System.out.println("majority: " + frequent(List.of("a b b a b c b".split(" ")), 2).keySet());`,
    `for x, count in frequent("a b a c a d".split(" "), 3).items():
    print(f"{x}: {count}")
print("majority: [" + ", ".join(frequent("a b b a b c b".split(" "), 2)) + "]")`,
    `for (const [x, count] of frequent('a b a c a d'.split(' '), 3)) console.log(x + ': ' + count);
console.log('majority: [' + [...frequent('a b b a b c b'.split(' '), 2).keys()].join(', ') + ']');`,
  ),
  'bloom-filter': classCase(
    'bloom-filter',
    `BloomFilter filter = new BloomFilter(10000, 7);
for (int i = 0; i < 1000; i++) filter.add("user" + i);
int forgotten = 0, wrong = 0;
for (int i = 0; i < 1000; i++) {
    if (!filter.mayContain("user" + i)) forgotten++;
    if (filter.mayContain("other" + i)) wrong++;
}
System.out.println(forgotten + " forgotten, " + wrong + " false positives of 1000");`,
    `filter = BloomFilter(10000, 7)
for i in range(1000):
    filter.add(f"user{i}")
forgotten = sum(not filter.may_contain(f"user{i}") for i in range(1000))
wrong = sum(filter.may_contain(f"other{i}") for i in range(1000))
print(f"{forgotten} forgotten, {wrong} false positives of 1000")`,
    `const filter = new BloomFilter(10000, 7);
for (let i = 0; i < 1000; i++) filter.add('user' + i);
let forgotten = 0, wrong = 0;
for (let i = 0; i < 1000; i++) {
  if (!filter.mayContain('user' + i)) forgotten++;
  if (filter.mayContain('other' + i)) wrong++;
}
console.log(forgotten + ' forgotten, ' + wrong + ' false positives of 1000');`,
  ),
  'lru-cache': classCase(
    'lru-cache',
    `LruCache cache = new LruCache(3);
int failures = 0;
for (String page : "A B C A D A B".split(" ")) {
    boolean there = cache.get(page) != null;
    if (!there) { failures++; cache.put(page, 1); }
    System.out.println(page + (there ? " is there: " : " fails:    ") + cache);
}
System.out.println(failures + " failures");`,
    `cache = LruCache(3)
failures = 0
for page in "A B C A D A B".split(" "):
    there = cache.get(page) is not None
    if not there:
        failures += 1
        cache.put(page, 1)
    print(page + (" is there: " if there else " fails:    ") + str(cache))
print(failures, "failures")`,
    `const cache = new LruCache(3);
let failures = 0;
for (const page of 'A B C A D A B'.split(' ')) {
  const there = cache.get(page) !== null;
  if (!there) { failures++; cache.put(page, 1); }
  console.log(page + (there ? ' is there: ' : ' fails:    ') + cache);
}
console.log(failures + ' failures');`,
  ),

  // -- Chapter 15 ---------------------------------------------------------------
  'avl-tree': classCase(
    'avl-tree',
    `for (int[] values : new int[][] {{10, 20, 30, 40, 50, 60}, {50, 20, 30}, {10, 50, 40}}) {
    AvlTree tree = new AvlTree();
    for (int x : values) tree.add(x);
    System.out.println(Arrays.toString(values) + ": root " + tree.root.value + ", height " + tree.root.height);
}
AvlTree large = new AvlTree();
for (int i = 1; i <= 1000; i++) large.add(i);
System.out.println("from 1 to 1000, in order: height " + large.root.height);`,
    `for values in ([10, 20, 30, 40, 50, 60], [50, 20, 30], [10, 50, 40]):
    tree = AvlTree()
    for x in values:
        tree.add(x)
    print(f"{values}: root {tree.root.value}, height {tree.root.height}")
large = AvlTree()
for i in range(1, 1001):
    large.add(i)
print("from 1 to 1000, in order: height", large.root.height)`,
    `for (const values of [[10, 20, 30, 40, 50, 60], [50, 20, 30], [10, 50, 40]]) {
  const tree = new AvlTree();
  for (const x of values) tree.add(x);
  console.log('[' + values.join(', ') + ']: root ' + tree.root.value + ', height ' + tree.root.height);
}
const large = new AvlTree();
for (let i = 1; i <= 1000; i++) large.add(i);
console.log('from 1 to 1000, in order: height ' + large.root.height);`,
  ),
  'b-tree': classCase(
    'b-tree',
    `BTree tree = new BTree();
for (int key = 10; key <= 80; key += 10) tree.add(key);
System.out.print("root " + tree.root.keys + ", children");
for (BNode child : tree.root.children) System.out.print(" " + child.keys);
System.out.println();
System.out.println((tree.contains(50) ? "50 is there" : "50 is not there") + ", " + (tree.contains(55) ? "55 too" : "55 is not"));
BTree large = new BTree();
for (int i = 0; i < 1000; i++) large.add(i * 37 % 1000);
int found = 0, levels = 1;
for (int i = 0; i < 2000; i++) if (large.contains(i)) found++;
for (BNode node = large.root; !node.children.isEmpty(); node = node.children.get(0)) levels++;
System.out.println(found + " keys in " + levels + " levels");`,
    `tree = BTree()
for key in range(10, 81, 10):
    tree.add(key)
print("root", tree.root.keys, end=", children")
for child in tree.root.children:
    print("", child.keys, end="")
print()
print(("50 is there" if tree.contains(50) else "50 is not there") + ", " + ("55 too" if tree.contains(55) else "55 is not"))
large = BTree()
for i in range(1000):
    large.add(i * 37 % 1000)
found = sum(large.contains(i) for i in range(2000))
levels, node = 1, large.root
while node.children:
    levels, node = levels + 1, node.children[0]
print(f"{found} keys in {levels} levels")`,
    `const tree = new BTree();
for (let key = 10; key <= 80; key += 10) tree.add(key);
const show = (node) => '[' + node.keys.join(', ') + ']';
console.log('root ' + show(tree.root) + ', children ' + tree.root.children.map(show).join(' '));
console.log((tree.contains(50) ? '50 is there' : '50 is not there') + ', ' + (tree.contains(55) ? '55 too' : '55 is not'));
const large = new BTree();
for (let i = 0; i < 1000; i++) large.add(i * 37 % 1000);
let found = 0, levels = 1;
for (let i = 0; i < 2000; i++) if (large.contains(i)) found++;
for (let node = large.root; node.children.length > 0; node = node.children[0]) levels++;
console.log(found + ' keys in ' + levels + ' levels');`,
  ),
  'fenwick-tree': classCase(
    'fenwick-tree',
    `int[] values = {3, 1, 4, 1, 5, 9, 2, 6};
FenwickTree tree = new FenwickTree(8);
for (int i = 0; i < 8; i++) tree.add(i + 1, values[i]);
System.out.println("the first 7: " + tree.sum(7) + "; from 3 to 6: " + tree.sum(3, 6));
tree.add(5, 10);
System.out.println("after adding 10 to position 5: " + tree.sum(7) + " and " + tree.sum(3, 6));`,
    `tree = FenwickTree(8)
for i, value in enumerate([3, 1, 4, 1, 5, 9, 2, 6], start=1):
    tree.add(i, value)
print(f"the first 7: {tree.prefix(7)}; from 3 to 6: {tree.sum(3, 6)}")
tree.add(5, 10)
print(f"after adding 10 to position 5: {tree.prefix(7)} and {tree.sum(3, 6)}")`,
    `const tree = new FenwickTree(8);
[3, 1, 4, 1, 5, 9, 2, 6].forEach((value, i) => tree.add(i + 1, value));
console.log('the first 7: ' + tree.prefix(7) + '; from 3 to 6: ' + tree.sum(3, 6));
tree.add(5, 10);
console.log('after adding 10 to position 5: ' + tree.prefix(7) + ' and ' + tree.sum(3, 6));`,
  ),
  'segment-tree': classCase(
    'segment-tree',
    `int[] values = {3, 1, 4, 1, 5, 9, 2};    // any number of values
SegmentTree tree = new SegmentTree(values);
int wrong = 0;
for (int step = 0; step < 50; step++) {
    values[step % 7] = step * 13 % 20;
    tree.set(step % 7, values[step % 7]);
    for (int i = 0; i < 7; i++)
        for (int j = i; j < 7; j++)
            if (tree.min(i, j) != Arrays.stream(values, i, j + 1).min().getAsInt()) wrong++;
}
System.out.println(Arrays.toString(values) + ": from 2 to 5, " + tree.min(2, 5) + "; wrong answers: " + wrong);`,
    `values = [3, 1, 4, 1, 5, 9, 2]    # any number of values
tree = SegmentTree(values)
wrong = 0
for step in range(50):
    values[step % 7] = step * 13 % 20
    tree.set(step % 7, values[step % 7])
    wrong += sum(tree.min(i, j) != min(values[i:j + 1]) for i in range(7) for j in range(i, 7))
print(f"{values}: from 2 to 5, {tree.min(2, 5)}; wrong answers: {wrong}")`,
    `const values = [3, 1, 4, 1, 5, 9, 2];    // any number of values
const tree = new SegmentTree(values);
let wrong = 0;
for (let step = 0; step < 50; step++) {
  values[step % 7] = step * 13 % 20;
  tree.set(step % 7, values[step % 7]);
  for (let i = 0; i < 7; i++)
    for (let j = i; j < 7; j++)
      if (tree.min(i, j) !== Math.min(...values.slice(i, j + 1))) wrong++;
}
console.log('[' + values.join(', ') + ']: from 2 to 5, ' + tree.min(2, 5) + '; wrong answers: ' + wrong);`,
  ),
  trie: classCase(
    'trie',
    `Trie trie = new Trie();
for (String word : "dog car care do cat card".split(" ")) trie.add(word);
for (String prefix : new String[] {"car", "do", "x", ""}) System.out.println("\\"" + prefix + "\\": " + trie.startingWith(prefix));
System.out.println((trie.contains("car") ? "car is a word" : "car is not") + ", " + (trie.contains("ca") ? "ca too" : "ca is not"));`,
    `trie = Trie()
for word in "dog car care do cat card".split(" "):
    trie.add(word)
for prefix in ["car", "do", "x", ""]:
    print(f'"{prefix}": [{", ".join(trie.starting_with(prefix))}]')
print(("car is a word" if trie.contains("car") else "car is not") + ", " + ("ca too" if trie.contains("ca") else "ca is not"))`,
    `const trie = new Trie();
for (const word of 'dog car care do cat card'.split(' ')) trie.add(word);
for (const prefix of ['car', 'do', 'x', '']) console.log('"' + prefix + '": [' + trie.startingWith(prefix).join(', ') + ']');
console.log((trie.contains('car') ? 'car is a word' : 'car is not') + ', ' + (trie.contains('ca') ? 'ca too' : 'ca is not'));`,
  ),

  // -- Chapter 16 ---------------------------------------------------------------
  'strong-components': callCase('strong-components', 'components', [[[[1], [2, 3], [0, 6], [4], [5], [3, 7], [7], []]], [[[1], [2, 3], [0, 6], [4], [5], [3, 7], [7], [3]]], [[[], [0]]]]),
  'maximum-flow': callCase('maximum-flow', named('maximumFlow'), [[NETWORK, 0, 5], [[[0, 1, 1, 0], [0, 0, 1, 1], [0, 0, 0, 1], [0, 0, 0, 0]], 0, 3]]),
  'bipartite-matching': callCase('bipartite-matching', 'assign', [[[[0, 1], [0], [1, 2]], 3], [[[0, 1, 2], [0, 1, 2], [0, 1, 2], [0, 1, 2]], 4]]),
  kmp: callCase('kmp', 'search', [['abababcab', 'ababc'], ['aaaa', 'aa'], ['aaab', 'aab'], ['abc', 'x'], ['ab', 'abc']]),
  'rabin-karp': callCase('rabin-karp', 'search', [['abababcab', 'ababc'], ['aaaa', 'aa'], ['aaab', 'aab'], ['abc', 'x'], ['ab', 'abc'], ['waterbottlewaterbottle', 'erbottlewat']]),
  'convex-hull': {
    kind: 'run',
    blocks: ['convex-hull'],
    support: FORMAT,
    main: {
      java: `System.out.println(fmt(convexHull(new int[][] {${POINTS.map((p) => `{${p.join(', ')}}`).join(', ')}}).toArray(new int[0][])));\nSystem.out.println(fmt(convexHull(new int[][] {{0, 0}, {2, 0}, {1, 0}, {2, 2}, {0, 2}, {1, 1}}).toArray(new int[0][])));`,
      python: `print(fmt(convex_hull(${JSON.stringify(POINTS)})))\nprint(fmt(convex_hull([[0, 0], [2, 0], [1, 0], [2, 2], [0, 2], [1, 1]])))`,
      javascript: `console.log(fmt(convexHull(${JSON.stringify(POINTS)})));\nconsole.log(fmt(convexHull([[0, 0], [2, 0], [1, 0], [2, 2], [0, 2], [1, 1]])));`,
    },
  },
  'closest-pair': program(
    'closest-pair',
    `${RANDOM_POINTS.java}
long best = Long.MAX_VALUE;
for (int i = 0; i < 300; i++)
    for (int j = i + 1; j < 300; j++) best = Math.min(best, square(many[i][0] - many[j][0]) + square(many[i][1] - many[j][1]));
System.out.println("divide and conquer: " + closest(many) + "; brute force: " + best);
System.out.println(closest(new int[][] {{0, 0}, {5, 5}, {5, 5}}));`,
    `${RANDOM_POINTS.python}
best = min((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 for i, a in enumerate(many) for b in many[:i])
print(f"divide and conquer: {closest(many)}; brute force: {best}")
print(closest([[0, 0], [5, 5], [5, 5]]))`,
    `${RANDOM_POINTS.javascript}
let best = Infinity;
for (let i = 0; i < 300; i++)
  for (let j = i + 1; j < 300; j++) best = Math.min(best, (many[i][0] - many[j][0]) ** 2 + (many[i][1] - many[j][1]) ** 2);
console.log('divide and conquer: ' + closest(many) + '; brute force: ' + best);
console.log(closest([[0, 0], [5, 5], [5, 5]]));`,
  ),

  // -- Chapter 17 ---------------------------------------------------------------
  // the six orders of three cards, about 10,000 times each
  shuffle: program(
    'shuffle',
    `Map<String, Integer> times = new TreeMap<>();
Random random = new Random();
for (int i = 0; i < 60000; i++) {
    int[] cards = {1, 2, 3};
    shuffle(cards, random);
    times.merge(Arrays.toString(cards), 1, Integer::sum);
}
boolean fair = times.values().stream().allMatch(t -> t > 9000 && t < 11000);
System.out.println(times.size() + " orders, " + (fair ? "all of them about the same" : "not fair: " + times));`,
    `times = {}
for _ in range(60000):
    cards = [1, 2, 3]
    shuffle(cards)
    times[str(cards)] = times.get(str(cards), 0) + 1
fair = all(9000 < t < 11000 for t in times.values())
print(f"{len(times)} orders, " + ("all of them about the same" if fair else f"not fair: {times}"))`,
    `const times = new Map();
for (let i = 0; i < 60000; i++) {
  const cards = [1, 2, 3];
  shuffle(cards);
  times.set(String(cards), (times.get(String(cards)) ?? 0) + 1);
}
const fair = [...times.values()].every((t) => t > 9000 && t < 11000);
console.log(times.size + ' orders, ' + (fair ? 'all of them about the same' : 'not fair'));`,
  ),
  'miller-rabin': program(
    'miller-rabin',
    `Random random = new Random();
List<Integer> primes = new ArrayList<>();
for (int n = 0; n < 60; n++) if (probablyPrime(n, 20, random)) primes.add(n);
System.out.println(primes);
for (int n : new int[] {561, 2147483647, 2147483645, 1000003})
    System.out.println(n + (probablyPrime(n, 20, random) ? ": probably prime" : ": not prime"));`,
    `print([n for n in range(60) if probably_prime(n, 20)])
for n in [561, 2147483647, 2147483645, 1000003]:
    print(f"{n}: probably prime" if probably_prime(n, 20) else f"{n}: not prime")`,
    `const primes = [];
for (let n = 0; n < 60; n++) if (probablyPrime(n, 20)) primes.push(n);
console.log('[' + primes.join(', ') + ']');
for (const n of [561, 2147483647, 2147483645, 1000003])
  console.log(n + (probablyPrime(n, 20) ? ': probably prime' : ': not prime'));`,
  ),
  'load-balancing': callCase('load-balancing', 'share', [[[2, 3, 4, 6, 2, 2], 3], [[6, 4, 3, 2, 2, 2], 3], [[1, 1, 2], 2]]),
  'tour-from-tree': callCase('tour-from-tree', 'tour', [[CITIES]]),
  'two-opt': program(
    'two-opt',
    `int[][] distance = map(60);
int[] tour = java.util.stream.IntStream.range(0, 60).toArray();
int before = length(distance, tour);
twoOpt(distance, tour);
System.out.println(before + " -> " + length(distance, tour) + ", " + Arrays.stream(tour).distinct().count() + " cities");`,
    `distance = city_map(60)
tour = list(range(60))
before = length(distance, tour)
two_opt(distance, tour)
print(f"{before} -> {length(distance, tour)}, {len(set(tour))} cities")`,
    `const distance = cityMap(60);
const tour = [...new Array(60).keys()];
const before = length(distance, tour);
twoOpt(distance, tour);
console.log(before + ' -> ' + length(distance, tour) + ', ' + new Set(tour).size + ' cities');`,
    {support: MAP},
  ),
  'simulated-annealing': program(
    'simulated-annealing',
    `int[][] distance = map(40);
int[] start = java.util.stream.IntStream.range(0, 40).toArray();
int[] tour = anneal(distance, start, 100000, 300, 1, new Random());
int before = length(distance, start), after = length(distance, tour);
System.out.println(Arrays.stream(tour).distinct().count() + " cities, " + (after < before / 2 ? "less than half as long" : before + " -> " + after));`,
    `distance = city_map(40)
start = list(range(40))
tour = anneal(distance, start, 100000, 300, 1)
before, after = length(distance, start), length(distance, tour)
print(f"{len(set(tour))} cities, " + ("less than half as long" if after < before / 2 else f"{before} -> {after}"))`,
    `const distance = cityMap(40);
const start = [...new Array(40).keys()];
const tour = anneal(distance, start, 100000, 300, 1);
const before = length(distance, start), after = length(distance, tour);
console.log(new Set(tour).size + ' cities, ' + (after < before / 2 ? 'less than half as long' : before + ' -> ' + after));`,
    {support: MAP},
  ),
};
