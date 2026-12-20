// Test cases of the CodeTabs blocks of the Greedy Algorithms and Dynamic
// Programming chapters (see cases.mjs).

import {callCase, named} from './helpers.mjs';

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
  'greedy-fractional-knapsack': {kind: 'fragment'},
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
