/**
 * Code of the visualizer that is not in any lesson, in the three languages. At the
 * end of a line, @name: the line of src/visual/code.js that it corresponds to.
 * tests/listings.test.mjs runs all of it, and compares it with the visualizer.
 */
export const OWN = {
  kruskal: {
    java: `
// edges [u, v, weight]; returns the ones of the tree
List<int[]> kruskal(int n, int[][] edges) {
    int[][] sorted = edges.clone();
    Arrays.sort(sorted, (a, b) -> a[2] - b[2]); @sort
    int[] parent = new int[n];
    for (int v = 0; v < n; v++) parent[v] = v;
    List<int[]> tree = new ArrayList<>();
    for (int[] e : sorted) {
        int a = find(parent, e[0]), b = find(parent, e[1]);
        if (a == b) continue; @no
        parent[b] = a;
        tree.add(e); @yes
        if (tree.size() == n - 1) break; @end
    }
    return tree;
}

int find(int[] parent, int v) {
    while (parent[v] != v) v = parent[v];
    return v;
}`,
    python: `
# edges [u, v, weight]; returns the ones of the tree
def kruskal(n: int, edges: list) -> list:
    in_order = sorted(edges, key=lambda e: e[2]) @sort
    parent = list(range(n))
    tree = []
    for u, v, weight in in_order:
        a, b = find(parent, u), find(parent, v)
        if a == b:
            continue @no
        parent[b] = a
        tree.append([u, v, weight]) @yes
        if len(tree) == n - 1:
            break @end
    return tree

def find(parent, v):
    while parent[v] != v:
        v = parent[v]
    return v`,
    javascript: `
// edges [u, v, weight]; returns the ones of the tree
function kruskal(n, edges) {
  const sorted = [...edges].sort((a, b) => a[2] - b[2]); @sort
  const parent = Array.from({length: n}, (_, v) => v);
  const tree = [];
  for (const e of sorted) {
    const a = find(parent, e[0]), b = find(parent, e[1]);
    if (a === b) continue; @no
    parent[b] = a;
    tree.push(e); @yes
    if (tree.length === n - 1) break; @end
  }
  return tree;
}

function find(parent, v) {
  while (parent[v] !== v) v = parent[v];
  return v;
}`,
  },
  knapsack: {
    java: `
// returns the objects to take, from 1
List<Integer> knapsack(int[] w, int[] v, int capacity) {
    int n = w.length;
    int[][] t = new int[n + 1][capacity + 1]; @init
    for (int i = 1; i <= n; i++) {
        for (int j = 0; j <= capacity; j++) {
            t[i][j] = t[i - 1][j]; @no
            if (w[i - 1] <= j)
                t[i][j] = Math.max(t[i][j], t[i - 1][j - w[i - 1]] + v[i - 1]); @max
        }
    }
    List<Integer> taken = new ArrayList<>();
    int j = capacity; @back
    for (int i = n; i > 0; i--) {
        if (t[i][j] == t[i - 1][j]) continue; @same
        taken.add(0, i);
        j -= w[i - 1]; @taken
    }
    return taken;
}`,
    python: `
# returns the objects to take, from 1
def knapsack(w: list[int], v: list[int], capacity: int) -> list[int]:
    n = len(w)
    t = [[0] * (capacity + 1) for _ in range(n + 1)] @init
    for i in range(1, n + 1):
        for j in range(capacity + 1):
            t[i][j] = t[i - 1][j] @no
            if w[i - 1] <= j:
                t[i][j] = max(t[i][j], t[i - 1][j - w[i - 1]] + v[i - 1]) @max
    taken = []
    j = capacity @back
    for i in range(n, 0, -1):
        if t[i][j] == t[i - 1][j]:
            continue @same
        taken.insert(0, i)
        j -= w[i - 1] @taken
    return taken`,
    javascript: `
// returns the objects to take, from 1
function knapsack(w, v, capacity) {
  const n = w.length;
  const t = Array.from({length: n + 1}, () => Array(capacity + 1).fill(0)); @init
  for (let i = 1; i <= n; i++) {
    for (let j = 0; j <= capacity; j++) {
      t[i][j] = t[i - 1][j]; @no
      if (w[i - 1] <= j)
        t[i][j] = Math.max(t[i][j], t[i - 1][j - w[i - 1]] + v[i - 1]); @max
    }
  }
  const taken = [];
  let j = capacity; @back
  for (let i = n; i > 0; i--) {
    if (t[i][j] === t[i - 1][j]) continue; @same
    taken.unshift(i);
    j -= w[i - 1]; @taken
  }
  return taken;
}`,
  },
  change: {
    java: `
// coins in order, and the first one is 1; returns the coins used
List<Integer> change(int[] c, int amount) {
    int n = c.length;
    int[][] t = new int[n][amount + 1];
    for (int j = 0; j <= amount; j++) t[0][j] = j; @init
    for (int i = 1; i < n; i++) {
        for (int j = 0; j <= amount; j++) {
            t[i][j] = t[i - 1][j]; @no
            if (c[i] <= j)
                t[i][j] = Math.min(t[i][j], 1 + t[i][j - c[i]]); @min
        }
    }
    List<Integer> used = new ArrayList<>();
    int i = n - 1, j = amount; @back
    while (j > 0) {
        if (i > 0 && t[i][j] == t[i - 1][j]) {
            i--; @same
        } else {
            used.add(c[i]);
            j -= c[i]; @taken
        }
    }
    return used;
}`,
    python: `
# coins in order, and the first one is 1; returns the coins used
def change(c: list[int], amount: int) -> list[int]:
    n = len(c)
    t = [[0] * (amount + 1) for _ in range(n)]
    t[0] = list(range(amount + 1)) @init
    for i in range(1, n):
        for j in range(amount + 1):
            t[i][j] = t[i - 1][j] @no
            if c[i] <= j:
                t[i][j] = min(t[i][j], 1 + t[i][j - c[i]]) @min
    used = []
    i, j = n - 1, amount @back
    while j > 0:
        if i > 0 and t[i][j] == t[i - 1][j]:
            i -= 1 @same
        else:
            used.append(c[i])
            j -= c[i] @taken
    return used`,
    javascript: `
// coins in order, and the first one is 1; returns the coins used
function change(c, amount) {
  const n = c.length;
  const t = c.map(() => Array(amount + 1).fill(0));
  for (let j = 0; j <= amount; j++) t[0][j] = j; @init
  for (let i = 1; i < n; i++) {
    for (let j = 0; j <= amount; j++) {
      t[i][j] = t[i - 1][j]; @no
      if (c[i] <= j)
        t[i][j] = Math.min(t[i][j], 1 + t[i][j - c[i]]); @min
    }
  }
  const used = [];
  let i = n - 1, j = amount; @back
  while (j > 0) {
    if (i > 0 && t[i][j] === t[i - 1][j]) {
      i--; @same
    } else {
      used.push(c[i]);
      j -= c[i]; @taken
    }
  }
  return used;
}`,
  },
  lcs: {
    java: `
String lcs(String a, String b) {
    int n = a.length(), m = b.length();
    int[][] t = new int[n + 1][m + 1]; @init
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++)
            if (a.charAt(i - 1) == b.charAt(j - 1))
                t[i][j] = t[i - 1][j - 1] + 1; @eq
            else
                t[i][j] = Math.max(t[i - 1][j], t[i][j - 1]); @max
    StringBuilder common = new StringBuilder();
    int i = n, j = m; @back
    while (i > 0 && j > 0) {
        if (a.charAt(i - 1) == b.charAt(j - 1)) {
            common.append(a.charAt(i - 1)); @taken
            i--;
            j--;
        } else if (t[i - 1][j] >= t[i][j - 1]) { @same
            i--;
        } else {
            j--;
        }
    }
    return common.reverse().toString();
}`,
    python: `
def lcs(a: str, b: str) -> str:
    n, m = len(a), len(b)
    t = [[0] * (m + 1) for _ in range(n + 1)] @init
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if a[i - 1] == b[j - 1]:
                t[i][j] = t[i - 1][j - 1] + 1 @eq
            else:
                t[i][j] = max(t[i - 1][j], t[i][j - 1]) @max
    common = []
    i, j = n, m @back
    while i > 0 and j > 0:
        if a[i - 1] == b[j - 1]:
            common.append(a[i - 1]) @taken
            i -= 1
            j -= 1
        elif t[i - 1][j] >= t[i][j - 1]: @same
            i -= 1
        else:
            j -= 1
    return "".join(reversed(common))`,
    javascript: `
function lcs(a, b) {
  const n = a.length, m = b.length;
  const t = Array.from({length: n + 1}, () => Array(m + 1).fill(0)); @init
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      if (a[i - 1] === b[j - 1])
        t[i][j] = t[i - 1][j - 1] + 1; @eq
      else
        t[i][j] = Math.max(t[i - 1][j], t[i][j - 1]); @max
  let common = '';
  let i = n, j = m; @back
  while (i > 0 && j > 0) {
    if (a[i - 1] === b[j - 1]) {
      common = a[i - 1] + common; @taken
      i--;
      j--;
    } else if (t[i - 1][j] >= t[i][j - 1]) { @same
      i--;
    } else {
      j--;
    }
  }
  return common;
}`,
  },
  edit: {
    java: `
// the changes that turn a into b
List<String> editDistance(String a, String b) {
    int n = a.length(), m = b.length();
    int[][] t = new int[n + 1][m + 1];
    for (int i = 0; i <= n; i++) t[i][0] = i; @init
    for (int j = 0; j <= m; j++) t[0][j] = j;
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= m; j++) {
            int d = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
            t[i][j] = Math.min(t[i - 1][j - 1] + d, @min
                      Math.min(t[i - 1][j], t[i][j - 1]) + 1);
        }
    List<String> changes = new ArrayList<>();
    int i = n, j = m; @back
    while (i > 0 || j > 0) {
        boolean same = i > 0 && j > 0 && a.charAt(i - 1) == b.charAt(j - 1);
        if (i > 0 && j > 0 && t[i][j] == t[i - 1][j - 1] + (same ? 0 : 1)) { @step
            if (!same) changes.add(0, "change " + a.charAt(i - 1) + " for " + b.charAt(j - 1));
            i--;
            j--;
        } else if (i > 0 && t[i][j] == t[i - 1][j] + 1) {
            changes.add(0, "delete " + a.charAt(--i));
        } else {
            changes.add(0, "insert " + b.charAt(--j));
        }
    }
    return changes;
}`,
    python: `
# the changes that turn a into b
def edit_distance(a: str, b: str) -> list[str]:
    n, m = len(a), len(b)
    t = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        t[i][0] = i @init
    for j in range(m + 1):
        t[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            d = 0 if a[i - 1] == b[j - 1] else 1
            t[i][j] = min(t[i - 1][j - 1] + d, @min
                          t[i - 1][j] + 1,
                          t[i][j - 1] + 1)
    changes = []
    i, j = n, m @back
    while i > 0 or j > 0:
        same = i > 0 and j > 0 and a[i - 1] == b[j - 1]
        if i > 0 and j > 0 and t[i][j] == t[i - 1][j - 1] + (0 if same else 1): @step
            if not same:
                changes.insert(0, f"change {a[i - 1]} for {b[j - 1]}")
            i -= 1
            j -= 1
        elif i > 0 and t[i][j] == t[i - 1][j] + 1:
            i -= 1
            changes.insert(0, f"delete {a[i]}")
        else:
            j -= 1
            changes.insert(0, f"insert {b[j]}")
    return changes`,
    javascript: `
// the changes that turn a into b
function editDistance(a, b) {
  const n = a.length, m = b.length;
  const t = Array.from({length: n + 1}, () => Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) t[i][0] = i; @init
  for (let j = 0; j <= m; j++) t[0][j] = j;
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++) {
      const d = a[i - 1] === b[j - 1] ? 0 : 1;
      t[i][j] = Math.min(t[i - 1][j - 1] + d, @min
                         t[i - 1][j] + 1,
                         t[i][j - 1] + 1);
    }
  const changes = [];
  let i = n, j = m; @back
  while (i > 0 || j > 0) {
    const same = i > 0 && j > 0 && a[i - 1] === b[j - 1];
    if (i > 0 && j > 0 && t[i][j] === t[i - 1][j - 1] + (same ? 0 : 1)) { @step
      if (!same) changes.unshift(\`change \${a[i - 1]} for \${b[j - 1]}\`);
      i--;
      j--;
    } else if (i > 0 && t[i][j] === t[i - 1][j] + 1) {
      changes.unshift(\`delete \${a[--i]}\`);
    } else {
      changes.unshift(\`insert \${b[--j]}\`);
    }
  }
  return changes;
}`,
  },
  memo: {
    java: `
int[] memory;    // 0: not known yet

int ways(int n) {
    if (n <= 1) return 1; @base
    if (memory[n] != 0) return memory[n]; @known
    memory[n] = ways(n - 1) + ways(n - 2); @call,sum
    return memory[n];
}

int climb(int n) {
    memory = new int[n + 1];
    return ways(n);
}`,
    python: `
def climb(n: int) -> int:
    memory = {}

    def ways(n):
        if n <= 1:
            return 1 @base
        if n in memory:
            return memory[n] @known
        memory[n] = ways(n - 1) + ways(n - 2) @call,sum
        return memory[n]

    return ways(n)`,
    javascript: `
function climb(n) {
  const memory = new Map();

  function ways(n) {
    if (n <= 1) return 1; @base
    if (memory.has(n)) return memory.get(n); @known
    memory.set(n, ways(n - 1) + ways(n - 2)); @call,sum
    return memory.get(n);
  }

  return ways(n);
}`,
  },
  huffman: {
    java: `
class Tree {
    int count;
    char letter;
    Tree left, right;
    Tree(int count, char letter, Tree left, Tree right) {
        this.count = count; this.letter = letter; this.left = left; this.right = right;
    }
}

Map<Character, String> huffman(String text) {
    Map<Character, Integer> times = new TreeMap<>();
    for (char c : text.toCharArray()) times.merge(c, 1, Integer::sum); @count
    PriorityQueue<Tree> queue = new PriorityQueue<>((a, b) -> a.count - b.count);
    times.forEach((c, n) -> queue.add(new Tree(n, c, null, null)));
    while (queue.size() > 1) {
        Tree a = queue.poll(), b = queue.poll(); @take
        queue.add(new Tree(a.count + b.count, ' ', a, b)); @join
    }
    Map<Character, String> codes = new TreeMap<>();
    walk(queue.poll(), "", codes); @one
    return codes;
}

void walk(Tree node, String code, Map<Character, String> codes) {
    if (node.left == null) {
        codes.put(node.letter, code); @codes
    } else {
        walk(node.left, code + "0", codes);
        walk(node.right, code + "1", codes);
    }
}`,
    python: `
import heapq
from collections import Counter

def huffman(text: str) -> dict[str, str]:
    times = Counter(text) @count
    # (times, order, letter or pair): the order decides the ties
    queue = [(n, i, c) for i, (c, n) in enumerate(sorted(times.items()))]
    heapq.heapify(queue)
    order = len(queue)
    while len(queue) > 1:
        a, b = heapq.heappop(queue), heapq.heappop(queue) @take
        heapq.heappush(queue, (a[0] + b[0], order, (a[2], b[2]))) @join
        order += 1
    codes = {}
    walk(queue[0][2], "", codes) @one
    return codes

def walk(node, code, codes):
    if isinstance(node, str):
        codes[node] = code @codes
    else:
        walk(node[0], code + "0", codes)
        walk(node[1], code + "1", codes)`,
    javascript: `
function huffman(text) {
  const times = {};
  for (const c of text) times[c] = (times[c] || 0) + 1; @count
  let queue = Object.keys(times).sort().map((letter) => ({letter, count: times[letter]}));
  while (queue.length > 1) {
    queue.sort((a, b) => a.count - b.count);    // with a heap, it is faster
    const [a, b] = queue; @take
    queue = [...queue.slice(2), {count: a.count + b.count, left: a, right: b}]; @join
  }
  const codes = {};
  walk(queue[0], '', codes); @one
  return codes;
}

function walk(node, code, codes) {
  if (node.letter) {
    codes[node.letter] = code; @codes
  } else {
    walk(node.left, code + '0', codes);
    walk(node.right, code + '1', codes);
  }
}`,
  },
  alphabeta: {
    java: `
// answers[i] = the values of the answers of the rival to my move i
int bestMove(int[][] answers) {
    int alpha = Integer.MIN_VALUE; @init
    for (int[] move : answers) {
        int beta = Integer.MAX_VALUE; @rival
        for (int x : move) {
            beta = Math.min(beta, x); @leaf
            if (alpha >= beta) break; @cut
        }
        alpha = Math.max(alpha, beta); @best
    }
    return alpha;
}`,
    python: `
# answers[i] = the values of the answers of the rival to my move i
def best_move(answers: list[list[int]]) -> float:
    alpha = float("-inf") @init
    for move in answers:
        beta = float("inf") @rival
        for x in move:
            beta = min(beta, x) @leaf
            if alpha >= beta:
                break @cut
        alpha = max(alpha, beta) @best
    return alpha`,
    javascript: `
// answers[i] = the values of the answers of the rival to my move i
function bestMove(answers) {
  let alpha = -Infinity; @init
  for (const move of answers) {
    let beta = Infinity; @rival
    for (const x of move) {
      beta = Math.min(beta, x); @leaf
      if (alpha >= beta) break; @cut
    }
    alpha = Math.max(alpha, beta); @best
  }
  return alpha;
}`,
  },
  assignment: {
    java: `
int[][] cost;

// what is already assigned, and for each free task, its cheapest free agent
int bound(List<Integer> done) {
    int total = 0;
    for (int agent = 0; agent < done.size(); agent++) total += cost[agent][done.get(agent)];
    for (int task = 0; task < cost.length; task++) {
        if (done.contains(task)) continue;
        int cheapest = Integer.MAX_VALUE;
        for (int agent = done.size(); agent < cost.length; agent++)
            cheapest = Math.min(cheapest, cost[agent][task]);
        total += cheapest;
    }
    return total;
}

int assign() {
    int n = cost.length, one = 0, other = 0;
    for (int i = 0; i < n; i++) { one += cost[i][i]; other += cost[i][n - 1 - i]; }
    int limit = Math.min(one, other); @limit
    PriorityQueue<List<Integer>> live = new PriorityQueue<>((a, b) -> bound(a) - bound(b));
    live.add(new ArrayList<>());
    while (!live.isEmpty()) {
        List<Integer> node = live.poll(); @expand
        if (bound(node) >= limit) break; @stop
        for (int task = 0; task < n; task++) {
            if (node.contains(task)) continue;
            List<Integer> child = new ArrayList<>(node);
            child.add(task);
            if (child.size() == n - 1)          // the last agent has no choice
                limit = Math.min(limit, bound(child)); @solution
            else if (bound(child) < limit) @prune
                live.add(child); @child
        }
    }
    return limit;
}`,
    python: `
import heapq

# what is already assigned, and for each free task, its cheapest free agent
def bound(cost: list[list[int]], done: list[int]) -> int:
    n = len(cost)
    total = sum(cost[agent][task] for agent, task in enumerate(done))
    for task in range(n):
        if task not in done:
            total += min(cost[agent][task] for agent in range(len(done), n))
    return total

def assign(cost: list[list[int]]) -> int:
    n = len(cost)
    limit = min(sum(cost[i][i] for i in range(n)), @limit
                sum(cost[i][n - 1 - i] for i in range(n)))
    live = [(bound(cost, []), [])]
    while live:
        best, node = heapq.heappop(live) @expand
        if best >= limit:
            break @stop
        for task in range(n):
            if task in node:
                continue
            child = node + [task]
            if len(child) == n - 1:      # the last agent has no choice
                limit = min(limit, bound(cost, child)) @solution
            elif bound(cost, child) < limit: @prune
                heapq.heappush(live, (bound(cost, child), child)) @child
    return limit`,
    javascript: `
// what is already assigned, and for each free task, its cheapest free agent
function bound(cost, done) {
  let total = done.reduce((sum, task, agent) => sum + cost[agent][task], 0);
  for (let task = 0; task < cost.length; task++)
    if (!done.includes(task))
      total += Math.min(...cost.slice(done.length).map((row) => row[task]));
  return total;
}

function assign(cost) {
  const n = cost.length;
  const sum = (task) => cost.reduce((total, row, agent) => total + row[task(agent)], 0);
  let limit = Math.min(sum((i) => i), sum((i) => n - 1 - i)); @limit
  let live = [[]];
  while (live.length > 0) {
    live.sort((a, b) => bound(cost, a) - bound(cost, b));    // with a heap, it is faster
    const node = live.shift(); @expand
    if (bound(cost, node) >= limit) break; @stop
    for (let task = 0; task < n; task++) {
      if (node.includes(task)) continue;
      const child = [...node, task];
      if (child.length === n - 1)            // the last agent has no choice
        limit = Math.min(limit, bound(cost, child)); @solution
      else if (bound(cost, child) < limit) @prune
        live.push(child); @child
    }
  }
  return limit;
}`,
  },
};
