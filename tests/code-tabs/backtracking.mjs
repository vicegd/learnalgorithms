// Test cases of the CodeTabs blocks of the Backtracking, Branch and Bound and
// Mathematical Background chapters (see cases.mjs).

import {callCase} from './helpers.mjs';

const ind = (code, n) => code.split('\n').map((l) => (l ? ' '.repeat(n) + l : l)).join('\n');

/**
 * The members of the lesson (fields and methods) inside a class Solver, with
 * `extra` members (the helper methods the lesson does not show) and a `main`
 * that creates a Solver, sets its fields and runs it.
 */
export function solverCase(blocks, {extra, main}) {
  return {
    kind: 'run',
    blocks,
    wrap: {
      java: (code) => `class Solver {\n${ind(code, 4)}\n\n${ind(extra.java, 4)}\n}`,
      python: (code) => `class Solver:\n${ind(code, 4)}\n\n${ind(extra.python, 4)}`,
      javascript: (code) => `class Solver {\n${ind(code, 2)}\n\n${ind(extra.javascript, 2)}\n}`,
    },
    main,
  };
}

const QUEENS_EXTRA = {
  java: `int n, count;
boolean found;
int[] sol;
boolean[] a, b, c;

Solver(int n) {
    this.n = n;
    sol = new int[n];
    a = new boolean[n];
    b = new boolean[2 * n - 1];
    c = new boolean[2 * n - 1];
}

void printSolution() { System.out.println(Arrays.toString(sol)); }`,
  python: `def __init__(self, n):
    self.n, self.count, self.found = n, 0, False
    self.sol = [0] * n
    self.a = [False] * n
    self.b = [False] * (2 * n - 1)
    self.c = [False] * (2 * n - 1)

def print_solution(self):
    print(self.sol)`,
  javascript: `constructor(n) {
  this.n = n;
  this.count = 0;
  this.found = false;
  this.sol = new Array(n).fill(0);
  this.a = new Array(n).fill(false);
  this.b = new Array(2 * n - 1).fill(false);
  this.c = new Array(2 * n - 1).fill(false);
}

printSolution() { console.log('[' + this.sol.join(', ') + ']'); }`,
};

export const BACKTRACKING = {
  'backtracking-one-solution': {kind: 'fragment'},
  'backtracking-all-solutions': {kind: 'fragment'},
  'n-queens-symmetry': {kind: 'fragment'},
  'solution-derangements': {kind: 'fragment'},
  'branch-and-bound-scheme': {kind: 'fragment'},
  permutations: solverCase(['permutations'], {
    extra: {
      java: 'Solver(int n) { this.n = n; sol = new int[n]; used = new boolean[n]; }',
      python: 'def __init__(self, n):\n    self.n, self.sol, self.used = n, [0] * n, [False] * n',
      javascript: 'constructor(n) { this.n = n; this.sol = new Array(n).fill(0); this.used = new Array(n).fill(false); }',
    },
    main: {
      java: 'new Solver(3).permutations(0);',
      python: 'Solver(3).permutations(0)',
      javascript: 'new Solver(3).permutations(0);',
    },
  }),
  'subset-sum': solverCase(['subset-sum'], {
    extra: {
      java: `Solver(int[] v, int c) {
    this.v = v; this.c = c; taken = new boolean[v.length]; remaining = new int[v.length + 1];
    for (int k = v.length - 1; k >= 0; k--) remaining[k] = v[k] + remaining[k + 1];
}

void printSubset(int level) {
    StringBuilder s = new StringBuilder();
    for (int k = 0; k < level; k++) if (taken[k]) s.append(v[k]).append(' ');
    System.out.println(s.toString().trim());
}`,
      python: `def __init__(self, v, c):
    self.v, self.c, self.taken = v, c, [False] * len(v)
    self.remaining = [0] * (len(v) + 1)
    for k in range(len(v) - 1, -1, -1):
        self.remaining[k] = v[k] + self.remaining[k + 1]

def print_subset(self, level):
    print(" ".join(str(self.v[k]) for k in range(level) if self.taken[k]))`,
      javascript: `constructor(v, c) {
  this.v = v; this.c = c; this.taken = new Array(v.length).fill(false);
  this.remaining = new Array(v.length + 1).fill(0);
  for (let k = v.length - 1; k >= 0; k--) this.remaining[k] = v[k] + this.remaining[k + 1];
}

printSubset(level) {
  const s = [];
  for (let k = 0; k < level; k++) if (this.taken[k]) s.push(this.v[k]);
  console.log(s.join(' '));
}`,
    },
    main: {
      java: 'new Solver(new int[] {13, 11, 7, 6, 5, 2}, 20).subsets(0, 0);',
      python: 'Solver([13, 11, 7, 6, 5, 2], 20).subsets(0, 0)',
      javascript: 'new Solver([13, 11, 7, 6, 5, 2], 20).subsets(0, 0);',
    },
  }),
  'n-queens-one': solverCase(['n-queens-one'], {
    extra: QUEENS_EXTRA,
    main: {java: 'new Solver(8).backtracking(0);', python: 'Solver(8).backtracking(0)', javascript: 'new Solver(8).backtracking(0);'},
  }),
  'n-queens-all': solverCase(['n-queens-all'], {
    extra: QUEENS_EXTRA,
    main: {
      java: 'Solver s = new Solver(6);\ns.backtracking(0);\nSystem.out.println(s.count);',
      python: 's = Solver(6)\ns.backtracking(0)\nprint(s.count)',
      javascript: 'const s = new Solver(6);\ns.backtracking(0);\nconsole.log(s.count);',
    },
  }),
  'knight-tour': solverCase(['knight-tour'], {
    extra: {
      java: `int n;
boolean found;
int[][] board;
int[] a = {2, 1, -1, -2, -2, -1, 1, 2}, b = {1, 2, 2, 1, -1, -2, -2, -1};

Solver(int n) { this.n = n; board = new int[n][n]; board[0][0] = 1; }`,
      python: `a = [2, 1, -1, -2, -2, -1, 1, 2]
b = [1, 2, 2, 1, -1, -2, -2, -1]

def __init__(self, n):
    self.n, self.found = n, False
    self.board = [[0] * n for _ in range(n)]
    self.board[0][0] = 1`,
      javascript: `a = [2, 1, -1, -2, -2, -1, 1, 2];
b = [1, 2, 2, 1, -1, -2, -2, -1];

constructor(n) {
  this.n = n;
  this.found = false;
  this.board = Array.from({length: n}, () => new Array(n).fill(0));
  this.board[0][0] = 1;
}`,
    },
    main: {
      java: 'Solver s = new Solver(5);\ns.backtracking(2, 0, 0);\nfor (int[] r : s.board) System.out.println(Arrays.toString(r));',
      python: 's = Solver(5)\ns.backtracking(2, 0, 0)\nfor r in s.board:\n    print(r)',
      javascript: "const s = new Solver(5);\ns.backtracking(2, 0, 0);\nfor (const r of s.board) console.log('[' + r.join(', ') + ']');",
    },
  }),
  'graph-coloring': solverCase(['graph-coloring'], {
    extra: {
      java: `int n, solutions;

Solver(boolean[][] adj, int m) {
    this.adj = adj; this.m = m; n = adj.length; color = new int[n]; Arrays.fill(color, -1);
}

void printColoring() { solutions++; }`,
      python: `def __init__(self, adj, m):
    self.adj, self.m, self.n, self.solutions = adj, m, len(adj), 0
    self.color = [-1] * self.n

def print_coloring(self):
    self.solutions += 1`,
      javascript: `constructor(adj, m) {
  this.adj = adj; this.m = m; this.n = adj.length; this.solutions = 0;
  this.color = new Array(this.n).fill(-1);
}

printColoring() { this.solutions++; }`,
    },
    main: (() => {
      // a cycle of 5 vertices plus a chord
      const edges = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2]];
      const adj = Array.from({length: 5}, (_, i) => Array.from({length: 5}, (_, j) => edges.some(([u, v]) => (u === i && v === j) || (u === j && v === i))));
      const java = `{${adj.map((r) => `{${r.join(', ')}}`).join(', ')}}`;
      const py = JSON.stringify(adj).replace(/true/g, 'True').replace(/false/g, 'False');
      return {
        java: `boolean[][] adj = ${java};\nfor (int m = 2; m <= 4; m++) { Solver s = new Solver(adj, m); s.coloring(0); System.out.println(s.solutions); }`,
        python: `adj = ${py}\nfor m in range(2, 5):\n    s = Solver(adj, m)\n    s.coloring(0)\n    print(s.solutions)`,
        javascript: `const adj = ${JSON.stringify(adj)};\nfor (let m = 2; m <= 4; m++) { const s = new Solver(adj, m); s.coloring(0); console.log(s.solutions); }`,
      };
    })(),
  }),
  'task-assignment': solverCase(['task-assignment'], {
    extra: {
      java: `int n;

Solver(int[][] cost) { this.cost = cost; n = cost.length; assign = new int[n]; taskUsed = new boolean[n]; }`,
      python: `def __init__(self, cost):
    self.cost, self.n = cost, len(cost)
    self.assign, self.task_used = [0] * self.n, [False] * self.n`,
      javascript: `constructor(cost) {
  this.cost = cost; this.n = cost.length;
  this.assign = new Array(this.n).fill(0); this.taskUsed = new Array(this.n).fill(false);
}`,
    },
    main: (() => {
      const cost = [[11, 12, 18, 40], [14, 15, 13, 22], [11, 17, 19, 23], [17, 14, 20, 28]];
      return {
        java: `Solver s = new Solver(new int[][] {${cost.map((r) => `{${r}}`).join(', ')}});\ns.assignTasks(0, 0);\nSystem.out.println(s.bestCost + " " + Arrays.toString(s.bestAssign));`,
        python: `s = Solver(${JSON.stringify(cost)})\ns.assign_tasks(0, 0)\nprint(s.best_cost, s.best_assign)`,
        javascript: `const s = new Solver(${JSON.stringify(cost)});\ns.assignTasks(0, 0);\nconsole.log(s.bestCost + ' [' + s.bestAssign.join(', ') + ']');`,
      };
    })(),
  }),
  'magic-square': solverCase(['magic-square'], {
    extra: {
      java: 'int count;\n\nvoid printSquare() { count++; if (count == 1) System.out.println(Arrays.toString(cell)); }',
      python: 'count = 0\n\ndef print_square(self):\n    self.count += 1\n    if self.count == 1:\n        print(self.cell)',
      javascript: "count = 0;\n\nprintSquare() { this.count++; if (this.count === 1) console.log('[' + this.cell.join(', ') + ']'); }",
    },
    main: {
      java: 'Solver s = new Solver();\ns.magic(0);\nSystem.out.println(s.count);',
      python: 's = Solver()\ns.magic(0)\nprint(s.count)',
      javascript: 'const s = new Solver();\ns.magic(0);\nconsole.log(s.count);',
    },
  }),
  sudoku: solverCase(['sudoku'], {
    extra: {
      java: `void put(int r, int c, int v) {
    grid[r][c] = v;
    row[r][v] = col[c][v] = box[(r / 3) * 3 + c / 3][v] = true;
}`,
      python: `def put(self, r, c, v):
    self.grid[r][c] = v
    self.row[r][v] = self.col[c][v] = self.box[(r // 3) * 3 + c // 3][v] = True`,
      javascript: `put(r, c, v) {
  this.grid[r][c] = v;
  this.row[r][v] = this.col[c][v] = this.box[Math.floor(r / 3) * 3 + Math.floor(c / 3)][v] = true;
}`,
    },
    main: (() => {
      const puzzle = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';
      return {
        java: `String p = "${puzzle}";\nSolver s = new Solver();\nfor (int i = 0; i < 81; i++) if (p.charAt(i) != '0') s.put(i / 9, i % 9, p.charAt(i) - '0');\nSystem.out.println(s.solve());\nfor (int[] r : s.grid) System.out.println(Arrays.toString(r));`,
        python: `p = "${puzzle}"\ns = Solver()\nfor i in range(81):\n    if p[i] != "0":\n        s.put(i // 9, i % 9, int(p[i]))\nprint(str(s.solve()).lower())\nfor r in s.grid:\n    print(r)`,
        javascript: `const p = "${puzzle}";\nconst s = new Solver();\nfor (let i = 0; i < 81; i++) if (p[i] !== '0') s.put(Math.floor(i / 9), i % 9, Number(p[i]));\nconsole.log(s.solve());\nfor (const r of s.grid) console.log('[' + r.join(', ') + ']');`,
      };
    })(),
  }),
  'solution-parentheses': {
    kind: 'run',
    blocks: ['solution-parentheses'],
    main: {java: 'generate("", 0, 0, 3);', python: 'generate("", 0, 0, 3)', javascript: "generate('', 0, 0, 3);"},
  },
  'solution-word-split': {
    kind: 'run',
    blocks: ['solution-word-split'],
    support: {
      java: 'Set<String> dictionary = Set.of("a", "an", "and", "cat", "cats", "dog", "sand");',
      python: 'dictionary = {"a", "an", "and", "cat", "cats", "dog", "sand"}',
      javascript: "const dictionary = new Set(['a', 'an', 'and', 'cat', 'cats', 'dog', 'sand']);",
    },
    main: {
      java: 'split("catsanddog", 0, new ArrayList<>());',
      python: 'split("catsanddog", 0, [])',
      javascript: "split('catsanddog', 0, []);",
    },
  },
  'power-divide-and-conquer': callCase('power-divide-and-conquer', 'power', [[2, 0], [2, 10], [3, 13], [7, 1], [10, 15]]),
};
