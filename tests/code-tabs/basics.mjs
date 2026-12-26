// Part 0, Before You Start (see cases.mjs).

import {callCase, named} from './helpers.mjs';

export const BASICS = {
  'balanced-brackets': callCase('balanced-brackets', named('isBalanced'), [['{[()]}'], ['([)]'], ['(('], [')'], ['f(a[i], {b})'], ['']]),
  // the operations of the figure, and enough elements to grow twice
  'circular-queue': {
    kind: 'run',
    nested: true,
    blocks: ['circular-queue'],
    main: {
      java: `CircularQueue queue = new CircularQueue();
for (int x = 10; x <= 40; x += 10) queue.enqueue(x);
System.out.println(queue.dequeue() + " " + queue.dequeue());
for (int x = 50; x <= 120; x += 10) queue.enqueue(x);
for (int i = 0; i < 10; i++) System.out.println(queue.dequeue());`,
      python: `queue = CircularQueue()
for x in range(10, 50, 10):
    queue.enqueue(x)
print(queue.dequeue(), queue.dequeue())
for x in range(50, 130, 10):
    queue.enqueue(x)
for i in range(10):
    print(queue.dequeue())`,
      javascript: `const queue = new CircularQueue();
for (let x = 10; x <= 40; x += 10) queue.enqueue(x);
console.log(queue.dequeue() + ' ' + queue.dequeue());
for (let x = 50; x <= 120; x += 10) queue.enqueue(x);
for (let i = 0; i < 10; i++) console.log(queue.dequeue());`,
    },
  },
};

// A case with one or more classes: its `main` in each language.
const classCase = (id, java, python, javascript) => ({kind: 'run', nested: true, blocks: [id], main: {java, python, javascript}});
const GRAPH = {
  java: 'int[][] graph = {{1, 2}, {0, 3, 4}, {0, 4, 5}, {1}, {1, 2}, {2}, {}};',
  python: 'graph = [[1, 2], [0, 3, 4], [0, 4, 5], [1], [1, 2], [2], []]',
  javascript: 'const graph = [[1, 2], [0, 3, 4], [0, 4, 5], [1], [1, 2], [2], []];',
};

Object.assign(BASICS, {
  'reading-test': callCase('reading-test', 'mystery', [[[1, 2, 3, 4, 5]], [[7]], [[1, 2, 3, 4]]]),
  'largest-value': callCase('largest-value', 'largest', [[[4, 9, 2, 11]], [[-5, -2, -8]], [[7]]]),
  'reference-or-copy': {
    kind: 'run',
    statements: true,
    blocks: ['reference-or-copy'],
    main: {
      java: 'System.out.println("a = " + Arrays.toString(a));\nSystem.out.println("b = " + Arrays.toString(b));\nSystem.out.println("c = " + Arrays.toString(c));',
      python: 'print("a =", a)\nprint("b =", b)\nprint("c =", c)',
      javascript: "console.log('a = [' + a.join(', ') + ']');\nconsole.log('b = [' + b.join(', ') + ']');\nconsole.log('c = [' + c.join(', ') + ']');",
    },
  },
  'recursive-factorial': callCase('recursive-factorial', 'factorial', [[0], [1], [4], [15]]),
  'recursion-order': {
    kind: 'run',
    blocks: ['recursion-order'],
    main: {java: 'countdown(3);', python: 'countdown(3)', javascript: 'countdown(3);'},
  },
  'climb-stairs': callCase('climb-stairs', 'ways', [[1], [2], [5], [10], [20]]),
  'array-insert': {
    kind: 'run',
    blocks: ['array-insert'],
    main: {
      java: `int[] values = {10, 20, 30, 40, 0, 0};
insert(values, 4, 1, 15);
System.out.println(Arrays.toString(values));
insert(values, 5, 0, 5);
System.out.println(Arrays.toString(values));`,
      python: `values = [10, 20, 30, 40, 0, 0]
insert(values, 4, 1, 15)
print(values)
insert(values, 5, 0, 5)
print(values)`,
      javascript: `const values = [10, 20, 30, 40, 0, 0];
insert(values, 4, 1, 15);
console.log('[' + values.join(', ') + ']');
insert(values, 5, 0, 5);
console.log('[' + values.join(', ') + ']');`,
    },
  },
  'simple-linked-list': classCase(
    'simple-linked-list',
    `SimpleList list = new SimpleList();
for (int x : new int[] {31, 7, 12}) list.addFirst(x);
list.insertAfter(list.head, 99);
for (Node node = list.head; node != null; node = node.next) System.out.println(node.value);
System.out.println("contains 31: " + (list.contains(31) ? "yes" : "no"));
System.out.println("contains 50: " + (list.contains(50) ? "yes" : "no"));`,
    `list_ = SimpleList()
for x in [31, 7, 12]:
    list_.add_first(x)
list_.insert_after(list_.head, 99)
node = list_.head
while node is not None:
    print(node.value)
    node = node.next
print("contains 31:", "yes" if list_.contains(31) else "no")
print("contains 50:", "yes" if list_.contains(50) else "no")`,
    `const list = new SimpleList();
for (const x of [31, 7, 12]) list.addFirst(x);
list.insertAfter(list.head, 99);
for (let node = list.head; node !== null; node = node.next) console.log(node.value);
console.log('contains 31: ' + (list.contains(31) ? 'yes' : 'no'));
console.log('contains 50: ' + (list.contains(50) ? 'yes' : 'no'));`,
  ),
  // enough elements to make the table grow twice
  'hash-set-chaining': classCase(
    'hash-set-chaining',
    `IntSet set = new IntSet();
int added = 0, found = 0;
for (int i = 0; i < 40; i++) if (set.add(i * i % 50)) added++;
for (int x = 0; x < 100; x++) if (set.contains(x)) found++;
System.out.println("different values: " + added + ", found: " + found);
System.out.println("contains 24: " + (set.contains(24) ? "yes" : "no"));
System.out.println("contains 23: " + (set.contains(23) ? "yes" : "no"));`,
    `s = IntSet()
added = sum(s.add(i * i % 50) for i in range(40))
found = sum(s.contains(x) for x in range(100))
print(f"different values: {added}, found: {found}")
print("contains 24:", "yes" if s.contains(24) else "no")
print("contains 23:", "yes" if s.contains(23) else "no")`,
    `const set = new IntSet();
let added = 0, found = 0;
for (let i = 0; i < 40; i++) if (set.add(i * i % 50)) added++;
for (let x = 0; x < 100; x++) if (set.contains(x)) found++;
console.log('different values: ' + added + ', found: ' + found);
console.log('contains 24: ' + (set.contains(24) ? 'yes' : 'no'));
console.log('contains 23: ' + (set.contains(23) ? 'yes' : 'no'));`,
  ),
  'most-frequent': callCase('most-frequent', named('mostFrequent'), [[[3, 7, 3, 9, 7, 3]], [[1, 2, 2, 1]], [[5]]]),
  'binary-search-tree': classCase(
    'binary-search-tree',
    `for (int[] values : new int[][] {{40, 20, 60, 10, 30, 50, 70, 40}, {10, 20, 30, 40, 50, 60, 70}}) {
    SearchTree tree = new SearchTree();
    for (int x : values) tree.add(x);
    List<Integer> order = new ArrayList<>();
    tree.inOrder(tree.root, order);
    System.out.println(order + " height " + tree.height(tree.root));
    System.out.println((tree.contains(50) ? "50 is in the tree" : "no 50") + ", " + (tree.contains(55) ? "55 too" : "55 is not"));
}`,
    `for values in ([40, 20, 60, 10, 30, 50, 70, 40], [10, 20, 30, 40, 50, 60, 70]):
    tree = SearchTree()
    for x in values:
        tree.add(x)
    order = []
    tree.in_order(tree.root, order)
    print(order, "height", tree.height(tree.root))
    print(("50 is in the tree" if tree.contains(50) else "no 50") + ", " + ("55 too" if tree.contains(55) else "55 is not"))`,
    `for (const values of [[40, 20, 60, 10, 30, 50, 70, 40], [10, 20, 30, 40, 50, 60, 70]]) {
  const tree = new SearchTree();
  for (const x of values) tree.add(x);
  const order = [];
  tree.inOrder(tree.root, order);
  console.log('[' + order.join(', ') + '] height ' + tree.height(tree.root));
  console.log((tree.contains(50) ? '50 is in the tree' : 'no 50') + ', ' + (tree.contains(55) ? '55 too' : '55 is not'));
}`,
  ),
  // the steps of the lesson, and 200 values that must come out sorted
  'min-heap': classCase(
    'min-heap',
    `MinHeap heap = new MinHeap();
for (int x : new int[] {2, 5, 3, 9, 6, 8}) heap.add(x);
System.out.println(heap.items);
heap.add(1);
System.out.println("add 1: " + heap.items);
System.out.println("remove " + heap.removeMin() + ": " + heap.items);
for (int i = 0; i < 200; i++) heap.add(i * 37 % 101);
int previous = -1, wrong = 0;
while (!heap.isEmpty()) { int x = heap.removeMin(); if (x < previous) wrong++; previous = x; }
System.out.println("out of order: " + wrong);`,
    `heap = MinHeap()
for x in [2, 5, 3, 9, 6, 8]:
    heap.add(x)
print(heap.items)
heap.add(1)
print("add 1:", heap.items)
print(f"remove {heap.remove_min()}: {heap.items}")
for i in range(200):
    heap.add(i * 37 % 101)
previous, wrong = -1, 0
while not heap.is_empty():
    x = heap.remove_min()
    if x < previous:
        wrong += 1
    previous = x
print("out of order:", wrong)`,
    `const heap = new MinHeap();
const show = () => '[' + heap.items.join(', ') + ']';
for (const x of [2, 5, 3, 9, 6, 8]) heap.add(x);
console.log(show());
heap.add(1);
console.log('add 1: ' + show());
console.log('remove ' + heap.removeMin() + ': ' + show());
for (let i = 0; i < 200; i++) heap.add(i * 37 % 101);
let previous = -1, wrong = 0;
while (!heap.isEmpty()) { const x = heap.removeMin(); if (x < previous) wrong++; previous = x; }
console.log('out of order: ' + wrong);`,
  ),
  // the graph of the figure, plus a node with no edges
  'bfs-distances': {
    kind: 'run',
    blocks: ['bfs-distances'],
    main: {
      java: `${GRAPH.java}\nSystem.out.println(Arrays.toString(distances(graph, 0)));\nSystem.out.println(Arrays.toString(distances(graph, 3)));`,
      python: `${GRAPH.python}\nprint(distances(graph, 0))\nprint(distances(graph, 3))`,
      javascript: `${GRAPH.javascript}\nconsole.log('[' + distances(graph, 0).join(', ') + ']');\nconsole.log('[' + distances(graph, 3).join(', ') + ']');`,
    },
  },
  'dfs-order': {
    kind: 'run',
    blocks: ['dfs-order'],
    main: {
      java: `${GRAPH.java}\nList<Integer> order = new ArrayList<>();\nvisit(graph, 0, new boolean[graph.length], order);\nSystem.out.println(order);`,
      python: `${GRAPH.python}\norder = []\nvisit(graph, 0, [False] * len(graph), order)\nprint(order)`,
      javascript: `${GRAPH.javascript}\nconst order = [];\nvisit(graph, 0, new Array(graph.length).fill(false), order);\nconsole.log('[' + order.join(', ') + ']');`,
    },
  },
  // the subjects of the figure, a cycle, and a graph without edges
  'topological-order': callCase('topological-order', named('topologicalOrder'), [[[[3], [3], [0, 1], [], [0], [2]]], [[[1], [2], [0], [0]]], [[[], []]]], {
    support: {
      java: 'static String fmt(int[] x) { return x == null ? "no order" : Arrays.toString(x); }',
      python: 'def fmt(x):\n    return "no order" if x is None else str(x)',
      javascript: "fmt = (x) => (x === null ? 'no order' : '[' + x.join(', ') + ']');",
    },
  }),
  'topological-order-dfs': {
    kind: 'run',
    blocks: ['topological-order-dfs'],
    main: {
      java: `for (int[][] graph : new int[][][] {{{3}, {3}, {0, 1}, {}, {0}, {2}}, {{1}, {2}, {0}, {0}}}) {
    int[] state = new int[graph.length];
    Deque<Integer> order = new ArrayDeque<>();
    boolean possible = true;
    for (int u = 0; u < graph.length && possible; u++)
        if (state[u] == 0) possible = place(graph, u, state, order);
    System.out.println(possible ? order.toString() : "no order");
}`,
      python: `for graph in [[[3], [3], [0, 1], [], [0], [2]], [[1], [2], [0], [0]]]:
    state = [0] * len(graph)
    order = deque()
    possible = all(state[u] != 0 or place(graph, u, state, order) for u in range(len(graph)))
    print(list(order) if possible else "no order")`,
      javascript: `for (const graph of [[[3], [3], [0, 1], [], [0], [2]], [[1], [2], [0], [0]]]) {
  const state = new Array(graph.length).fill(0);
  const order = [];
  let possible = true;
  for (let u = 0; u < graph.length && possible; u++)
    if (state[u] === 0) possible = place(graph, u, state, order);
  console.log(possible ? '[' + order.reverse().join(', ') + ']' : 'no order');
}`,
    },
  },
  // the friendships of exercise "count-components"
  'union-find': classCase(
    'union-find',
    `UnionFind sets = new UnionFind(8);
int groups = 8;
for (int[] e : new int[][] {{0, 1}, {2, 3}, {1, 3}, {4, 5}, {6, 4}, {0, 2}}) {
    boolean joined = sets.union(e[0], e[1]);
    if (joined) groups--;
    System.out.println(e[0] + "-" + e[1] + ": " + (joined ? "joined" : "already together"));
}
System.out.println("groups: " + groups);
System.out.println("0 and 3 " + (sets.find(0) == sets.find(3) ? "together" : "apart") + ", 0 and 7 " + (sets.find(0) == sets.find(7) ? "together" : "apart"));`,
    `sets = UnionFind(8)
groups = 8
for a, b in [(0, 1), (2, 3), (1, 3), (4, 5), (6, 4), (0, 2)]:
    joined = sets.union(a, b)
    if joined:
        groups -= 1
    print(f"{a}-{b}: {'joined' if joined else 'already together'}")
print(f"groups: {groups}")
print("0 and 3 " + ("together" if sets.find(0) == sets.find(3) else "apart") + ", 0 and 7 " + ("together" if sets.find(0) == sets.find(7) else "apart"))`,
    `const sets = new UnionFind(8);
let groups = 8;
for (const [a, b] of [[0, 1], [2, 3], [1, 3], [4, 5], [6, 4], [0, 2]]) {
  const joined = sets.union(a, b);
  if (joined) groups--;
  console.log(a + '-' + b + ': ' + (joined ? 'joined' : 'already together'));
}
console.log('groups: ' + groups);
console.log('0 and 3 ' + (sets.find(0) === sets.find(3) ? 'together' : 'apart') + ', 0 and 7 ' + (sets.find(0) === sets.find(7) ? 'together' : 'apart'));`,
  ),
  'count-repeated': callCase('count-repeated', named('countRepeated'), [[[4, 8, 4, 4, 9, 8]], [[1, 2, 3]]]),
});
