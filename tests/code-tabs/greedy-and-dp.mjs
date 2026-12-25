// Test cases of the CodeTabs blocks of the Greedy Algorithms and Dynamic
// Programming chapters (see cases.mjs).

import {solverCase} from './backtracking.mjs';
import {callCase, inPlaceCase, named} from './helpers.mjs';

const RIVER = [
  [0, 3, 10, 9, 20],
  [0, 0, 8, 6, 2],
  [0, 0, 0, 4, 7],
  [0, 0, 0, 0, 2],
  [0, 0, 0, 0, 0],
];

export const GREEDY_AND_DP = {
  'greedy-coins': callCase('greedy-coins', named('calculateCoins'), [
    [289, [200, 100, 50, 20, 10, 5, 2, 1]],
    [0, [200, 100, 50, 20, 10, 5, 2, 1]],
    [6, [4, 3, 1]],
    [7, [5, 2]],
  ]),
  'greedy-file-count': callCase('greedy-file-count', named('maximizeFileCount'), [
    [[100, 500, 50, 800, 350, 700, 370, 450, 5000], 1000],
    [[5, 5, 5], 4],
    [[], 10],
  ]),
  'activity-selection': {
    kind: 'run',
    blocks: ['activity-selection'],
    main: {
      java: `int[][] requests = {{8, 11}, {9, 10}, {10, 12}, {11, 14}, {12, 13}, {13, 16}, {15, 17}, {16, 18}};
for (int[] a : selectActivities(requests)) System.out.println(a[0] + " to " + a[1]);`,
      python: `requests = [[8, 11], [9, 10], [10, 12], [11, 14], [12, 13], [13, 16], [15, 17], [16, 18]]
for start, end in select_activities(requests):
    print(start, "to", end)`,
      javascript: `const requests = [[8, 11], [9, 10], [10, 12], [11, 14], [12, 13], [13, 16], [15, 17], [16, 18]];
for (const [start, end] of selectActivities(requests)) console.log(start + ' to ' + end);`,
    },
  },
  'greedy-prim': callCase('greedy-prim', 'prim', [
    [[
      [0, 1, 0, 5, 0, 0],
      [1, 0, 6, 0, 0, 0],
      [0, 6, 0, 3, 4, 0],
      [5, 0, 3, 0, 2, 7],
      [0, 0, 4, 2, 0, 8],
      [0, 0, 0, 7, 8, 0],
    ]],
    [[[0]]],
    [[[0, 4], [4, 0]]],
  ]),
  dijkstra: callCase('dijkstra', 'dijkstra', [
    [[[[1, 4], [2, 1]], [[3, 1], [4, 6]], [[1, 2], [3, 5]], [[4, 3]], []], 0],
    [[[[1, 7], [2, 3]], [[0, 7], [2, 1], [3, 2]], [[0, 3], [1, 1], [3, 8], [4, 9]], [[1, 2], [2, 8], [4, 4]], [[2, 9], [3, 4]]], 0],
  ]),
  'bellman-ford': callCase('bellman-ford', named('bellmanFord'), [
    [5, [[3, 4, 1], [1, 3, 2], [2, 1, -3], [0, 1, 4], [0, 2, 5]], 0],
    [5, [[0, 1, 3], [1, 2, 4], [2, 3, -6], [3, 1, 3], [2, 4, 2]], 0],
  ]),
  'floyd-warshall': inPlaceCase('floyd-warshall', named('floydWarshall'), [
    [[[0, 6, 2, 1000000000], [1000000000, 0, 1000000000, 2], [1000000000, 1, 0, 7], [4, 1000000000, 1000000000, 0]]],
  ]),
  'verify-subset-sum': callCase('verify-subset-sum', 'verify', [[[3, 9, 8, 4], 12, [2, 3]], [[3, 9, 8, 4], 12, [0]], [[3, 9, 8, 4], 6, [0, 0]]]),
  'vertex-cover-approximation': callCase('vertex-cover-approximation', named('vertexCover'), [[5, [[0, 1], [1, 2], [2, 3], [3, 4]]], [4, [[0, 1], [0, 2], [0, 3]]]]),
  'fibonacci-dv': callCase('fibonacci-dv', 'fibonacci_dv', [[0], [1], [6], [20]]),
  'fibonacci-dp': callCase('fibonacci-dp', 'fibonacci_dp', [[1], [2], [6], [50]]),
  'fibonacci-memo': {
    kind: 'run',
    blocks: ['fibonacci-memo'],
    main: {
      java: 'memo = new long[51];\nArrays.fill(memo, -1);\nSystem.out.println(fibonacciMemo(50) + " " + fibonacciMemo(6));',
      python: 'memo.extend([-1] * 51)\nprint(fibonacci_memo(50), fibonacci_memo(6))',
      javascript: 'memo = new Array(51).fill(-1);\nconsole.log(fibonacciMemo(50) + " " + fibonacciMemo(6));',
    },
  },
  'combinations-recursive': callCase('combinations-recursive', named('combinationsRecursive'), [[5, 2], [10, 5], [6, 0], [6, 6]]),
  'combinations-dp': callCase('combinations-dp', {java: 'combinationsDP', python: 'combinations_dp', javascript: 'combinationsDP'}, [[5, 2], [10, 5], [6, 0], [6, 6], [40, 20]]),
  'knapsack01-dp': callCase('knapsack01-dp', 'knapsack01', [
    [10, [6, 5, 5], [8, 5, 5]],
    [0, [1], [1]],
    [15, [12, 2, 1, 1, 4], [4, 2, 1, 2, 10]],
  ]),
  'change-dp': callCase('change-dp', 'change', [[8, [1, 4, 6]], [12, [1, 6, 10]], [0, [1, 2]], [289, [1, 2, 5, 10, 20, 50, 100, 200]]]),
  'river-minimum-costs': callCase('river-minimum-costs', named('minimumCosts'), [[RIVER]]),
  'solution-non-adjacent-sum': {
    kind: 'run',
    blocks: ['solution-non-adjacent-sum'],
    wrap: {
      java: (code) => `int best(int[] a) {\n${code.replace(/^/gm, '    ')}\n}`,
      python: (code) => `def best(a):\n${code.replace(/^/gm, '    ')}`,
      javascript: (code) => `function best(a) {\n${code.replace(/^/gm, '  ')}\n}`,
    },
    main: {
      java: 'for (int[] a : new int[][] {{5, 6, 5}, {}, {3}, {2, 7, 9, 3, 1}}) System.out.println(best(a));',
      python: 'for a in [[5, 6, 5], [], [3], [2, 7, 9, 3, 1]]:\n    print(best(a))',
      javascript: 'for (const a of [[5, 6, 5], [], [3], [2, 7, 9, 3, 1]]) console.log(best(a));',
    },
  },
};

// The data of the lesson: the best value for a capacity of 100 is 164.
GREEDY_AND_DP['greedy-fractional-knapsack'] = {
  kind: 'run',
  blocks: ['greedy-fractional-knapsack'],
  support: {
    java: `static class Item {
    final int index, weight, value;
    Item(int index, int weight, int value) { this.index = index; this.weight = weight; this.value = value; }
}`,
    python: `class Item:
    def __init__(self, index, weight, value):
        self.index, self.weight, self.value = index, weight, value`,
    javascript: '',
  },
  main: {
    java: `int[] weights = {10, 20, 30, 40, 50}, values = {20, 30, 66, 40, 60};
float[] solution = fillKnapsack(100, weights, values);
double total = 0;
for (int i = 0; i < weights.length; i++) {
    System.out.println("object " + (i + 1) + ": " + Math.round(100 * solution[i]) + " %");
    total += solution[i] * values[i];
}
System.out.println("value: " + Math.round(total));`,
    python: `weights, values = [10, 20, 30, 40, 50], [20, 30, 66, 40, 60]
solution = fill_knapsack(100, weights, values)
total = 0
for i in range(len(weights)):
    print(f"object {i + 1}: {round(100 * solution[i])} %")
    total += solution[i] * values[i]
print(f"value: {round(total)}")`,
    javascript: `const weights = [10, 20, 30, 40, 50], values = [20, 30, 66, 40, 60];
const solution = fillKnapsack(100, weights, values);
let total = 0;
for (let i = 0; i < weights.length; i++) {
  console.log('object ' + (i + 1) + ': ' + Math.round(100 * solution[i]) + ' %');
  total += solution[i] * values[i];
}
console.log('value: ' + Math.round(total));`,
  },
};

// Warnsdorff's heuristic on the 8 x 8 board, from a corner: it prints the tour.
const KNIGHT = {
  java: `final int[] DX = {2, 1, -1, -2, -2, -1, 1, 2}, DY = {1, 2, 2, 1, -1, -2, -2, -1};
final int n = 8;
final int[][] board = new int[n][n];

private boolean isValidSquare(int x, int y) {
    return x >= 0 && x < n && y >= 0 && y < n && board[x][y] == 0;
}

private int countOnwardJumps(int x, int y) {
    int count = 0;
    for (int i = 0; i < 8; i++) if (isValidSquare(x + DX[i], y + DY[i])) count++;
    return count;
}

void tour() {
    int x = 0, y = 0, step = 1;
    board[x][y] = step;
    for (int i = findBestNextMove(x, y); i >= 0; i = findBestNextMove(x, y)) {
        x += DX[i];
        y += DY[i];
        board[x][y] = ++step;
    }
    for (int[] row : board) System.out.println(Arrays.toString(row));
    System.out.println("squares visited: " + step + " of " + n * n);
}`,
  python: `def __init__(self):
    self.n = 8
    self.board = [[0] * self.n for _ in range(self.n)]

def _is_valid_square(self, x, y):
    return 0 <= x < self.n and 0 <= y < self.n and self.board[x][y] == 0

def _count_onward_jumps(self, x, y):
    return sum(self._is_valid_square(x + DX[i], y + DY[i]) for i in range(8))

def tour(self):
    x, y, step = 0, 0, 1
    self.board[x][y] = step
    while (i := self._find_best_next_move(x, y)) >= 0:
        x, y, step = x + DX[i], y + DY[i], step + 1
        self.board[x][y] = step
    for row in self.board:
        print(row)
    print(f"squares visited: {step} of {self.n * self.n}")`,
  javascript: `n = 8;
board = Array.from({length: 8}, () => new Array(8).fill(0));

isValidSquare(x, y) {
  return x >= 0 && x < this.n && y >= 0 && y < this.n && this.board[x][y] === 0;
}

countOnwardJumps(x, y) {
  let count = 0;
  for (let i = 0; i < 8; i++) if (this.isValidSquare(x + DX[i], y + DY[i])) count++;
  return count;
}

tour() {
  let x = 0, y = 0, step = 1;
  this.board[x][y] = step;
  for (let i = this.findBestNextMove(x, y); i >= 0; i = this.findBestNextMove(x, y)) {
    x += DX[i];
    y += DY[i];
    this.board[x][y] = ++step;
  }
  for (const row of this.board) console.log('[' + row.join(', ') + ']');
  console.log('squares visited: ' + step + ' of ' + this.n * this.n);
}`,
};
GREEDY_AND_DP['greedy-knight-warnsdorff'] = {
  ...solverCase(['greedy-knight-warnsdorff'], {
    extra: KNIGHT,
    main: {java: 'new Solver().tour();', python: 'Solver().tour()', javascript: 'new Solver().tour();'},
  }),
  support: {
    java: '',
    python: 'import math\n\nDX, DY = [2, 1, -1, -2, -2, -1, 1, 2], [1, 2, 2, 1, -1, -2, -2, -1]',
    javascript: 'const DX = [2, 1, -1, -2, -2, -1, 1, 2], DY = [1, 2, 2, 1, -1, -2, -2, -1];',
  },
};
