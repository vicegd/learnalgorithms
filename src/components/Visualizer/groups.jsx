/** The categories of /visualizer, in the order of the course: {id, label, about, icon, color, list}. */
import {ALGORITHMS as SORTING} from '@site/src/practice/sorting';
import {ARRAY_ALGORITHMS, COUNTING} from '@site/src/visual/arrays';
import {GEOMETRY} from '@site/src/visual/geometry';
import {BRACKETS, MEMORY} from '@site/src/visual/memory';
import {PREFIX, RANGE_TREES} from '@site/src/visual/ranges';
import {STRUCTURES} from '@site/src/visual/structures';
import {RECURSION} from '@site/src/visual/recursion';
import {GRAPH_ALGORITHMS as G} from '@site/src/visual/graphs';
import {TABLE_ALGORITHMS} from '@site/src/visual/tables';
import {TEXT_ALGORITHMS} from '@site/src/visual/text';
import {CHAIN, DECISIONS, GREEDY} from '@site/src/visual/techniques';
import {QUEENS, TREES} from './panels';

const {bfs, dfs, topological, scc, dijkstra, bellman, floyd, prim, kruskal, coloring, flow} = G;
const {hash, bst, avl, sets, priority} = STRUCTURES;
const {sequential, binary, pairs, window, letters, subarray, quickselect} = ARRAY_ALGORITHMS;
const {permutations, subsets, sudoku, alphabeta, assignment} = DECISIONS;
const {calls, memo, hanoi} = RECURSION;

export const GROUPS = [
  {id: 'arrays', label: 'Searching and arrays', color: 'blue', list: {sequential, binary, ...PREFIX, pairs, window, letters, subarray, quickselect}},
  {id: 'sorting', label: 'Sorting', color: 'green', list: {...SORTING, ...COUNTING}},
  {id: 'structures', label: 'Data structures', color: 'orange', list: {...BRACKETS, hash, bst, priority, sets}},
  {id: 'recursion', label: 'Recursion', color: 'purple', list: {calls, hanoi}},
  {id: 'graphs', label: 'Exploring graphs', color: 'teal', list: {bfs, dfs, topological, scc}},
  {id: 'paths', label: 'Paths and spanning trees', color: 'indigo', list: {dijkstra, bellman, floyd, prim, kruskal, flow}},
  {id: 'greedy', label: 'Greedy algorithms', color: 'lime', list: GREEDY},
  {id: 'dp', label: 'Dynamic programming', color: 'pink', list: {memo, ...TABLE_ALGORITHMS, ...CHAIN}},
  {id: 'decisions', label: 'Backtracking and pruning', color: 'red', list: {permutations, subsets, ...QUEENS, coloring, sudoku, alphabeta, assignment}},
  {id: 'advanced', label: 'Advanced structures', color: 'cyan', list: {avl, ...TREES, ...RANGE_TREES, ...MEMORY}},
  {id: 'text', label: 'Text and geometry', color: 'grey', list: {...TEXT_ALGORITHMS, ...GEOMETRY}},
];
export const groupOf = (name) => (name === 'race' ? GROUPS[1] : GROUPS.find((g) => Object.hasOwn(g.list, name)));
export const known = (name) => Boolean(name && groupOf(name));
/** How many algorithms there are, for the texts. */
export const TOTAL = GROUPS.reduce((n, g) => n + Object.keys(g.list).length, 0);

/** Other names that somebody may look for. */
export const ALSO = {
  sequential: 'linear', binary: 'dichotomous', pairs: '2sum two sum', subarray: 'kadane', hash: 'dictionary set map', bst: 'bst', avl: 'balanced rotation', sets: 'union find', calls: 'fibonacci stairs recursion', memo: 'memoization fibonacci top-down', hanoi: 'divide conquer', bfs: 'bfs', dfs: 'dfs', scc: 'kosaraju', prim: 'mst', kruskal: 'mst', activities: 'interval scheduling meeting room', huffman: 'compression', lcs: 'lcs', edit: 'levenshtein', queens: 'eight queens', alphabeta: 'game tree', assignment: 'bnb', kmp: 'kmp', naive: 'brute force', heap: 'priority queue', counting: 'bucket radix', window: 'k consecutive', letters: 'longest substring without repeating', quickselect: 'median k-th', radix: 'digits queues', brackets: 'stack parentheses', priority: 'heap min', trie: 'autocomplete prefix tree', fenwick: 'binary indexed bit', segment: 'range minimum', bloom: 'hash set probabilistic', lru: 'cache least recently used', chain: 'matrix chain parenthesization', permutations: 'orders', coloring: 'map colors', flow: 'edmonds karp ford fulkerson', hull: 'convex andrew graham', prefix: 'range sum cumulative',
};
