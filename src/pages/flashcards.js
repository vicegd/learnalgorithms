import React, {useCallback, useEffect, useMemo, useState} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {ALGORITHMS} from './cheat-sheet';
import styles from './flashcards.module.css';
import {trackEvent} from '@site/src/telemetry';
import {
  BOX_INTERVALS,
  MAX_BOX,
  daysBetween,
  demote,
  forget,
  isDue,
  isMastered,
  migrate,
  promote,
  sanitize,
  todayIso,
} from '../utils/leitner';

const STORAGE_KEY = 'la.flashcards.mastered:v1';
const REVIEW_STORAGE_KEY = 'la.flashcards.review:v1';
// Spaced repetition (Leitner boxes); supersedes the two keys above, which are only read to migrate old progress.
const LEITNER_STORAGE_KEY = 'la.flashcards.leitner:v1';

const THEORY_CARDS = [
  {
    id: 'theory-asymptotic',
    paradigm: 'Core Theory',
    front: 'What is the difference between O(g(n)), Ω(g(n)), and Θ(g(n))?',
    answer:
      'O(g(n)) is an asymptotic upper bound (at most), Ω(g(n)) is an asymptotic lower bound (at least), and Θ(g(n)) is a tight bound meaning f(n) ∈ O(g(n)) AND f(n) ∈ Ω(g(n)).',
    lessonUrl: '/concepts/analysis-of-algorithms/asymptotic-notation',
  },
  {
    id: 'theory-master-theorem',
    paradigm: 'Core Theory',
    front: 'For T(n) = a·T(n/b) + Θ(n^d), what are the 3 cases of the Master Theorem?',
    answer:
      'Compare d with log_b(a): (1) if d < log_b(a) → Θ(n^(log_b a)); (2) if d = log_b(a) → Θ(n^d log n); (3) if d > log_b(a) → Θ(n^d).',
    lessonUrl: '/concepts/divide-and-conquer/analysis',
  },
  {
    id: 'theory-comparison-sort-lb',
    paradigm: 'Core Theory',
    front: 'Why is Ω(n log n) the lower bound for comparison-based sorting?',
    answer:
      'Any comparison sort corresponds to a binary decision tree with at least n! leaves (one per permutation). Its minimum height is ⌈log₂(n!)⌉ = Ω(n log n) by Stirling’s approximation.',
    lessonUrl: '/concepts/sorting/efficient-sorting',
  },
  {
    id: 'theory-greedy-properties',
    paradigm: 'Core Theory',
    front: 'What two properties guarantee that a Greedy algorithm finds the global optimum?',
    answer:
      '1) Greedy-choice property: a locally optimal choice can always be extended to a globally optimal solution. 2) Optimal substructure: an optimal solution contains optimal solutions to its subproblems.',
    lessonUrl: '/concepts/greedy-algorithms/greedy-method',
  },
  {
    id: 'theory-dp-vs-dc',
    paradigm: 'Core Theory',
    front: 'When should you use Dynamic Programming instead of Divide & Conquer?',
    answer:
      'When subproblems overlap (the same subproblems are solved repeatedly) and the problem has optimal substructure. Divide & Conquer assumes independent subproblems.',
    lessonUrl: '/concepts/dynamic-programming/dynamic-programming-method',
  },
  {
    id: 'theory-memo-vs-tab',
    paradigm: 'Core Theory',
    front: 'Memoization (top-down) vs. Tabulation (bottom-up) in Dynamic Programming?',
    answer:
      'Memoization uses recursion + cache and only computes reachable subproblems. Tabulation fills a table iteratively in topological order, avoiding recursion stack overhead and enabling space optimization.',
    lessonUrl: '/concepts/dynamic-programming/dynamic-programming-method',
  },
  {
    id: 'theory-knapsack-01-vs-frac',
    paradigm: 'Core Theory',
    front: 'Why does Greedy solve Fractional Knapsack optimally but fail on 0/1 Knapsack?',
    answer:
      'In Fractional Knapsack you can take any fraction of the highest value/weight item without wasting capacity. In 0/1 Knapsack indivisible items can leave unused capacity where a different combination yields higher total value.',
    lessonUrl: '/concepts/greedy-algorithms/classic-problems',
  },
  {
    id: 'theory-backtracking-pruning',
    paradigm: 'Core Theory',
    front: 'What makes Backtracking faster than naive Exhaustive Search?',
    answer:
      'Feasibility pruning: partial candidate solutions are checked as soon as a choice is made; whenever a constraint is violated, the entire subtree rooted at that partial state is pruned immediately.',
    lessonUrl: '/concepts/backtracking/backtracking-scheme',
  },
  {
    id: 'theory-bt-vs-bb',
    paradigm: 'Core Theory',
    front: 'How does Branch & Bound differ from Backtracking?',
    answer:
      'Backtracking uses DFS and prunes infeasible branches. Branch & Bound solves optimization problems using Best-First Search (priority queue) and prunes subtrees whose optimistic bound cannot beat the best incumbent solution.',
    lessonUrl: '/concepts/branch-and-bound/branch-and-bound-scheme',
  },
  {
    id: 'theory-admissible-heuristic',
    paradigm: 'Core Theory',
    front: 'What is an admissible heuristic in A* / Branch & Bound?',
    answer:
      'A bound function h(n) that never overestimates the true remaining cost (for minimization) — or never underestimates it (for maximization). Admissibility guarantees optimality of the first goal node expanded.',
    lessonUrl: '/concepts/branch-and-bound/branch-and-bound-scheme',
  },
  {
    id: 'theory-amdahl',
    paradigm: 'Core Theory',
    front: 'What does Amdahl’s Law state about parallel speedup?',
    answer:
      'If a fraction s of a program is strictly sequential, the maximum speedup on p processors is S(p) = 1 / (s + (1 − s)/p) ≤ 1/s. Even with infinite cores, the sequential portion caps total speedup.',
    lessonUrl: '/concepts/parallel-algorithms/parallel-performance',
  },
  {
    id: 'theory-p-np',
    paradigm: 'Core Theory',
    front: 'What distinguishes P, NP, NP-hard, and NP-complete?',
    answer:
      'P: easy to solve (in polynomial time). NP: easy to check (a yes can be checked in polynomial time). NP-hard: no easier than any problem in NP. NP-complete: both in NP and NP-hard.',
    lessonUrl: '/concepts/synthesis/hard-problems',
  },
];

// Lessons added to chapters 4, 9 and 10, and chapters 14 to 17
const FURTHER_CARDS = [
  {
    id: 'theory-amortized',
    paradigm: 'Core Theory',
    front: 'What is the amortized cost of an operation, and how is it different from the average case?',
    answer:
      'The cost of a sequence of n operations in the worst case, divided by n. There are no probabilities: it holds for any sequence, although one single operation may be expensive.',
    lessonUrl: '/concepts/analysis-of-algorithms/amortized-analysis',
  },
  {
    id: 'concept-dp-shapes',
    paradigm: 'Dynamic Programming',
    front: 'Name four shapes of subproblem in dynamic programming, with an example of each.',
    answer:
      'A beginning (knapsack), an interval (multiplying matrices), a subset (traveling salesman) and a branch of a tree (choosing nodes that are not neighbors).',
    lessonUrl: '/concepts/dynamic-programming/intervals-subsets-and-trees',
  },
  {
    id: 'concept-minimax',
    paradigm: 'Backtracking',
    front: 'What does minimax calculate, and what does alpha-beta pruning add?',
    answer:
      'The best result that can be guaranteed if the rival also plays perfectly: I choose the maximum, and he chooses the minimum. Alpha-beta gives the same result without looking at what one of the two would never allow.',
    lessonUrl: '/concepts/backtracking/games-and-minimax',
  },
  {
    id: 'large-blocks',
    paradigm: 'Large Data',
    front: 'What is counted when the data does not fit in memory?',
    answer:
      'The blocks that move between the slow and the fast memory, not the operations. Working in order uses the whole block; jumping wastes it.',
    lessonUrl: '/concepts/large-data-and-online-decisions/data-that-does-not-fit',
  },
  {
    id: 'large-external-sort',
    paradigm: 'Large Data',
    front: 'How is a file larger than the memory sorted?',
    answer:
      'Read what fits, sort it and write it: a sorted run. Then merge all the runs at once, keeping only the first element of each one in a heap. Two passes over the data are usually enough.',
    lessonUrl: '/concepts/large-data-and-online-decisions/data-that-does-not-fit#sorting-a-file-that-does-not-fit',
  },
  {
    id: 'large-reservoir',
    paradigm: 'Large Data',
    front: 'How do you choose a fair sample of k elements from a stream of unknown length?',
    answer:
      'Keep the first k. Element number i enters with probability k/i, in the place of one of them at random. At every moment, all of them have had the same probability.',
    lessonUrl: '/concepts/large-data-and-online-decisions/data-that-passes-once#a-fair-sample',
  },
  {
    id: 'large-bloom',
    paradigm: 'Large Data',
    front: 'What can a Bloom filter answer, and with which errors?',
    answer:
      '“Surely not” or “probably yes”. It never forgets an element that was added, and it has some false positives: about 1% with 10 bits per element.',
    lessonUrl: '/concepts/large-data-and-online-decisions/data-that-passes-once#bloom-filters-remembering-without-storing',
  },
  {
    id: 'large-competitive',
    paradigm: 'Large Data',
    front: 'What is the competitive ratio of an online algorithm?',
    answer:
      'How many times worse than somebody who knows the future it can be, in the worst case. Renting skis until you have spent their price, and then buying them, is less than 2.',
    lessonUrl: '/concepts/large-data-and-online-decisions/deciding-without-the-future',
  },
  {
    id: 'large-lru',
    paradigm: 'Large Data',
    front: 'How does an LRU cache work in constant time?',
    answer:
      'A hash table finds the element, and a doubly linked list keeps the order of use. Each use moves the element to the end; when it is full, the first one leaves.',
    lessonUrl: '/concepts/large-data-and-online-decisions/deciding-without-the-future#an-lru-cache-in-constant-time',
  },
  {
    id: 'advanced-avl',
    paradigm: 'Advanced Structures',
    front: 'What does an AVL tree guarantee, and how?',
    answer:
      'That the heights of the two sides of every node differ by at most 1, so the height is logarithmic. After each change, rotations repair the nodes of the path.',
    lessonUrl: '/concepts/advanced-data-structures/balanced-trees',
  },
  {
    id: 'advanced-rotation',
    paradigm: 'Advanced Structures',
    front: 'What does a rotation do, and why does it not break the search tree?',
    answer:
      'It raises a child and lowers its parent, changing three references. The subtree in the middle changes its parent, and the in-order traversal stays the same.',
    lessonUrl: '/concepts/advanced-data-structures/balanced-trees#rotations',
  },
  {
    id: 'advanced-b-tree',
    paradigm: 'Advanced Structures',
    front: 'Why do databases use B-trees, and how do they grow?',
    answer:
      'Each page read from the disk has hundreds of keys, so a billion keys fit in about 4 levels. A full node splits and its middle key goes up: the tree only gets taller at the root.',
    lessonUrl: '/concepts/advanced-data-structures/b-trees-and-indexes',
  },
  {
    id: 'advanced-index',
    paradigm: 'Advanced Structures',
    front: 'Which questions does an index on (surname, name) help with?',
    answer:
      'A surname, a surname and a name, or the beginning of a surname. Not a name on its own, nor the end of a surname, nor a function of the column.',
    lessonUrl: '/concepts/advanced-data-structures/b-trees-and-indexes#it-is-a-sorted-list-with-its-limits',
  },
  {
    id: 'advanced-fenwick',
    paradigm: 'Advanced Structures',
    front: 'Prefix sums, Fenwick tree or segment tree?',
    answer:
      'Data that does not change: prefix sums. Sums of data that changes: Fenwick tree. Minimum, maximum or other operations on data that changes: segment tree.',
    lessonUrl: '/concepts/advanced-data-structures/fenwick-and-segment-trees',
  },
  {
    id: 'advanced-trie',
    paradigm: 'Advanced Structures',
    front: 'When is a trie better than a hash table?',
    answer:
      'When you search by the beginning of the word: autocomplete, or the longest rule that matches an address. Only to know if a word exists, a hash set uses less memory.',
    lessonUrl: '/concepts/advanced-data-structures/tries',
  },
  {
    id: 'further-scc',
    paradigm: 'Graphs, Text & Geometry',
    front: 'What is a strongly connected component, and how does Kosaraju find all of them?',
    answer:
      'A group of nodes that can all reach each other. A depth-first search writes down the order in which the nodes finish; another one, with the edges reversed, starts from the last to finish.',
    lessonUrl: '/concepts/graphs-text-and-geometry/strongly-connected-components',
  },
  {
    id: 'further-flow',
    paradigm: 'Graphs, Text & Geometry',
    front: 'Why does the maximum flow algorithm need edges that go backwards?',
    answer:
      'To undo what it did. Without the residual network it would be greedy, and it could stop before the maximum.',
    lessonUrl: '/concepts/graphs-text-and-geometry/maximum-flow#being-able-to-change-your-mind',
  },
  {
    id: 'further-min-cut',
    paradigm: 'Graphs, Text & Geometry',
    front: 'What does the max-flow min-cut theorem say?',
    answer:
      'That the maximum flow is equal to the capacity of the minimum cut. The cut is the bottleneck, and it proves that the flow cannot be improved.',
    lessonUrl: '/concepts/graphs-text-and-geometry/maximum-flow#the-minimum-cut-the-proof-of-the-bottleneck',
  },
  {
    id: 'further-kmp',
    paradigm: 'Graphs, Text & Geometry',
    front: 'What is the border of a word, and what does Knuth–Morris–Pratt use it for?',
    answer:
      'The longest beginning that is also its end, without being all of it. After a mismatch, those letters are already known to match, so the text is never read again: O(n + m).',
    lessonUrl: '/concepts/graphs-text-and-geometry/searching-in-text',
  },
  {
    id: 'further-rolling-hash',
    paradigm: 'Graphs, Text & Geometry',
    front: 'What is special about the hash of Rabin–Karp?',
    answer:
      'It is updated in constant time when the window moves: one letter leaves and another enters. If two hashes are equal, the letters have to be checked.',
    lessonUrl: '/concepts/graphs-text-and-geometry/searching-in-text#rabinkarp-comparing-numbers',
  },
  {
    id: 'further-closest',
    paradigm: 'Graphs, Text & Geometry',
    front: 'In the closest pair of points, why is combining the two halves cheap?',
    answer:
      'Only the points at a distance smaller than d from the line matter, and in that strip each one has at most 7 candidates above it, because on each side all of them are at least d apart.',
    lessonUrl: '/concepts/graphs-text-and-geometry/points-in-the-plane#the-closest-pair',
  },
  {
    id: 'random-families',
    paradigm: 'Randomness & Approximation',
    front: 'What is the difference between a Las Vegas and a Monte Carlo algorithm?',
    answer:
      'Las Vegas: always right, random time (Quicksort with a random pivot). Monte Carlo: fixed time, wrong with a small probability (Miller–Rabin).',
    lessonUrl: '/concepts/randomness-and-approximation/randomized-algorithms',
  },
  {
    id: 'random-amplify',
    paradigm: 'Randomness & Approximation',
    front: 'How do you make the error of a Monte Carlo algorithm smaller?',
    answer:
      'Repeating it with new coins. If it only fails on one side, an error of 1/4 becomes 1/4^k with k rounds; if it fails on both, choose the most voted answer.',
    lessonUrl: '/concepts/randomness-and-approximation/randomized-algorithms#making-the-error-small',
  },
  {
    id: 'random-ratio',
    paradigm: 'Randomness & Approximation',
    front: 'How can you prove that a solution is at most twice the best one, if you do not know the best?',
    answer:
      'Comparing both with a lower bound that nobody can improve: the longest task, the average work, or the minimum spanning tree for the traveling salesman.',
    lessonUrl: '/concepts/randomness-and-approximation/approximation-algorithms',
  },
  {
    id: 'random-annealing',
    paradigm: 'Randomness & Approximation',
    front: 'Why does simulated annealing accept worse solutions?',
    answer:
      'To get out of local optima. The probability is e^(−Δ/T), and the temperature T goes down little by little: at the end it only improves.',
    lessonUrl: '/concepts/randomness-and-approximation/local-search#getting-out-of-the-valley',
  },
];

// Data structures and other basics (Part 0)
const BASICS_CARDS = [
  {
    id: 'basics-reference',
    paradigm: 'Data Structures',
    front: 'After b = a, where a is an array, what happens to a if you change b[0]?',
    answer:
      'It changes too: both variables refer to the same array. Assigning copies the reference, not the data; an independent array needs an explicit copy.',
    lessonUrl: '/concepts/first-steps/reading-code',
  },
  {
    id: 'basics-recursion',
    paradigm: 'Data Structures',
    front: 'What two parts does every recursive function need?',
    answer:
      'A base case, solved directly, and a recursive case, which calls the function with a smaller problem and completes its answer. Every call must get closer to the base case.',
    lessonUrl: '/concepts/first-steps/recursion',
  },
  {
    id: 'basics-call-stack',
    paradigm: 'Data Structures',
    front: 'How much memory does a recursive function need for its pending calls?',
    answer:
      'It depends on the depth of the recursion, not on the total number of calls: finished calls leave the call stack. If the base case is never reached, the stack overflows.',
    lessonUrl: '/concepts/first-steps/recursion',
  },
  {
    id: 'basics-array-access',
    paradigm: 'Data Structures',
    front: 'Why does an array reach any position in constant time?',
    answer:
      'Its elements are consecutive and have the same size, so the address of position i is calculated (start + i · size) instead of searched for.',
    lessonUrl: '/concepts/first-steps/arrays-and-linked-lists',
  },
  {
    id: 'basics-array-vs-list',
    paradigm: 'Data Structures',
    front: 'When is a linked list faster than an array?',
    answer:
      'When inserting or removing at the beginning, or at a node you already have: it only changes references, while an array has to move elements. To read by position the array wins.',
    lessonUrl: '/concepts/first-steps/arrays-and-linked-lists',
  },
  {
    id: 'basics-amortized',
    paradigm: 'Data Structures',
    front: 'Why is the amortized cost of adding at the end of a dynamic array constant, if it sometimes copies everything?',
    answer:
      'Because the size doubles each time it is full: the copies become rarer and rarer, and in total there is about one copy per element. Amortized means per operation in a long sequence, in any case, not only with luck.',
    lessonUrl: '/concepts/first-steps/arrays-and-linked-lists',
  },
  {
    id: 'basics-stack-vs-queue',
    paradigm: 'Data Structures',
    front: 'Which element leaves first in a stack? And in a queue?',
    answer:
      'In a stack, the last to enter (LIFO). In a queue, the first to enter (FIFO).',
    lessonUrl: '/concepts/first-steps/stacks-and-queues',
  },
  {
    id: 'basics-circular-array',
    paradigm: 'Data Structures',
    front: 'How does a queue on an array avoid moving its elements?',
    answer:
      'With a circular array: removing only advances the position of the front, and the free positions at the start are reused with the remainder, (head + size) mod length.',
    lessonUrl: '/concepts/first-steps/stacks-and-queues',
  },
  {
    id: 'basics-brackets',
    paradigm: 'Data Structures',
    front: 'Which structure checks that brackets are balanced, and why?',
    answer:
      'A stack: each closing bracket must match the most recent one still open, which is the one at the top. At the end the stack must be empty.',
    lessonUrl: '/concepts/first-steps/stacks-and-queues',
  },
  {
    id: 'basics-hash',
    paradigm: 'Data Structures',
    front: 'How does a hash table find an element without searching for it?',
    answer:
      'A hash function turns the element into a number, and its remainder by the size of the table gives the position. Search, add and remove are constant on average, and linear in the worst case.',
    lessonUrl: '/concepts/first-steps/hash-tables',
  },
  {
    id: 'basics-collision',
    paradigm: 'Data Structures',
    front: 'What is a collision in a hash table, and how does chaining solve it?',
    answer:
      'Two different elements that get the same position. With chaining, each position keeps a short list with all its elements; the table grows when it fills up, so that the lists stay short.',
    lessonUrl: '/concepts/first-steps/hash-tables',
  },
  {
    id: 'basics-bst',
    paradigm: 'Data Structures',
    front: 'What rule does a binary search tree follow, and which traversal gives its elements sorted?',
    answer:
      'All the elements on the left of a node are smaller than it, and all the ones on the right are larger. The inorder traversal (left, root, right) gives them sorted.',
    lessonUrl: '/concepts/trees-and-graphs/trees',
  },
  {
    id: 'basics-balance',
    paradigm: 'Data Structures',
    front: 'Why must a search tree be balanced?',
    answer:
      'Its operations cost as many steps as its height: logarithmic if it is balanced, but linear if it degenerates, for example when sorted data is inserted without rebalancing.',
    lessonUrl: '/concepts/trees-and-graphs/trees',
  },
  {
    id: 'basics-tree-vs-hash',
    paradigm: 'Data Structures',
    front: 'When is a balanced search tree better than a hash table?',
    answer:
      'When the order matters: the smallest element, the ones between two values, the next one after a given value, or all of them sorted.',
    lessonUrl: '/concepts/trees-and-graphs/trees',
  },
  {
    id: 'basics-heap',
    paradigm: 'Data Structures',
    front: 'What two rules does a min-heap follow?',
    answer:
      'Order: each node is smaller than or equal to its children, so the smallest is at the root. Shape: all the levels are full except perhaps the last one, which is filled from left to right.',
    lessonUrl: '/concepts/trees-and-graphs/heaps',
  },
  {
    id: 'basics-heap-array',
    paradigm: 'Data Structures',
    front: 'A heap is stored in an array starting at 0. Where are the children and the parent of position i?',
    answer:
      'The children are at 2i + 1 and 2i + 2, and the parent at (i − 1) / 2, with integer division.',
    lessonUrl: '/concepts/trees-and-graphs/heaps',
  },
  {
    id: 'basics-bfs-dfs',
    paradigm: 'Data Structures',
    front: 'What is the difference between breadth-first and depth-first search?',
    answer:
      'Breadth-first (BFS) uses a queue and visits level by level, so it finds the paths with the fewest edges. Depth-first (DFS) uses recursion or a stack and follows each path as far as it can before going back.',
    lessonUrl: '/concepts/trees-and-graphs/graphs',
  },
  {
    id: 'basics-graph-storage',
    paradigm: 'Data Structures',
    front: 'Adjacency matrix or adjacency lists?',
    answer:
      'Lists for most graphs: their memory is proportional to n + m. The matrix takes n^2 cells, but answers in constant time whether two nodes are joined; it suits small or very dense graphs.',
    lessonUrl: '/concepts/trees-and-graphs/graphs',
  },
  {
    id: 'basics-topological-order',
    paradigm: 'Data Structures',
    front: 'What is a topological order, and when does it exist?',
    answer:
      'A list of the nodes of a directed graph in which every edge goes forwards: each task appears after the ones it needs. It exists only if the graph has no cycles.',
    lessonUrl: '/concepts/trees-and-graphs/topological-order',
  },
  {
    id: 'basics-topological-how',
    paradigm: 'Data Structures',
    front: 'How do you find a topological order with a queue, and how do you notice a cycle?',
    answer:
      'Count how many tasks each one waits for. Do the ones that wait for none, and discount them from the others. If the queue is empty and some tasks are left, there is a cycle. The cost is proportional to n + m.',
    lessonUrl: '/concepts/trees-and-graphs/topological-order',
  },
  {
    id: 'basics-union-find',
    paradigm: 'Data Structures',
    front: 'What does union-find do, and which two improvements make it almost constant?',
    answer:
      'It keeps groups that merge and says whether two elements are in the same one. Improvements: hang the smaller group from the larger one (union by size), and bring nodes closer to the root while searching (path compression).',
    lessonUrl: '/concepts/trees-and-graphs/disjoint-sets',
  },
  {
    id: 'basics-choosing',
    paradigm: 'Data Structures',
    front: 'What is the first question when choosing a data structure?',
    answer:
      'Which operation the program repeats the most. Then choose the structure in which that operation is fast, or combine two if two operations matter.',
    lessonUrl: '/concepts/trees-and-graphs/choosing-a-structure',
  },
];

// Concepts of each technique, one group per block of the course
const CONCEPT_CARDS = [
  {
    id: 'concept-core-theory-invariance',
    paradigm: 'Core Theory',
    front: 'Does a faster computer change the complexity of an algorithm?',
    answer:
      'No. With the same elementary operations, the language and the hardware change only the multiplicative constant (principle of invariance). Another data structure, such as a hash table instead of a list, can change the growth rate.',
    lessonUrl: '/concepts/analysis-of-algorithms/growth-rates',
  },
  {
    id: 'concept-core-theory-cases',
    paradigm: 'Core Theory',
    front: 'Are “worst case” and “big O” the same thing?',
    answer:
      'No. The best, worst and average cases are different cost functions; O, Ω and Θ describe the growth of any of them. The best case of sequential search is O(1), and its worst case, O(n).',
    lessonUrl: '/concepts/analysis-of-algorithms/asymptotic-notation',
  },
  {
    id: 'concept-core-theory-doubling-test',
    paradigm: 'Core Theory',
    front: 'You double n and the time multiplies by about 4. What does it suggest?',
    answer:
      'A quadratic algorithm, O(n²). A factor of 2 suggests O(n), and a factor of 8, O(n³).',
    lessonUrl: '/concepts/analysis-of-algorithms/measuring-efficiency',
  },
  {
    id: 'concept-core-theory-log-loop',
    paradigm: 'Core Theory',
    front: 'What is the complexity of a loop that starts at i = 1 and does i *= 2 while i < n?',
    answer:
      'O(log n): the number of iterations is the number of times that 1 can be doubled before reaching n. With i += 2 it would be O(n).',
    lessonUrl: '/concepts/analysis-of-algorithms/complexity-of-loops',
  },
  {
    id: 'concept-core-theory-triangular',
    paradigm: 'Core Theory',
    front: 'Two nested loops, and the inner one runs i times, for i from 1 to n. How many iterations in total?',
    answer:
      '1 + 2 + … + n = n(n + 1)/2, which is O(n²). When the limits depend on each other, add up instead of multiplying.',
    lessonUrl: '/concepts/analysis-of-algorithms/complexity-of-loops',
  },
  {
    id: 'concept-core-theory-stress-testing',
    paradigm: 'Core Theory',
    front: 'What is a stress test?',
    answer:
      'Comparing the fast algorithm with a simple and trusted one on thousands of small random inputs. When they disagree, you have a small counterexample.',
    lessonUrl: '/concepts/principles-of-algorithmics/case-study-pairwise',
  },
  {
    id: 'concept-searching-requirements',
    paradigm: 'Searching',
    front: 'What does binary search need that sequential search does not?',
    answer:
      'Sorted data, and direct access to any position (an array, not a linked list).',
    lessonUrl: '/concepts/analysis-of-algorithms/searching-case-studies',
  },
  {
    id: 'concept-searching-million',
    paradigm: 'Searching',
    front: 'How many steps does binary search need at most in a million sorted elements? And in a billion?',
    answer:
      'About 20 and about 30: each step halves the interval, and 2²⁰ is about a million. Multiplying the data by 1,000 adds only 10 steps.',
    lessonUrl: '/concepts/analysis-of-algorithms/searching-case-studies',
  },
  {
    id: 'concept-searching-sentinel',
    paradigm: 'Searching',
    front: 'What does a sentinel save in sequential search?',
    answer:
      'The check of the end of the array in each iteration: the value is placed at the end, so the loop always finds it. The complexity is still O(n); only the constant improves.',
    lessonUrl: '/concepts/analysis-of-algorithms/searching-case-studies',
  },
  {
    id: 'concept-searching-average',
    paradigm: 'Searching',
    front: 'If the value is present, how many elements does sequential search examine on average?',
    answer:
      '(n + 1)/2, when all the positions are equally likely. It is still O(n).',
    lessonUrl: '/concepts/analysis-of-algorithms/searching-case-studies',
  },
  {
    id: 'concept-searching-sort-first',
    paradigm: 'Searching',
    front: 'When is it worth sorting an array in order to search in it?',
    answer:
      'When there are many searches. For one search, sorting costs O(n log n) and a sequential search only O(n).',
    lessonUrl: '/concepts/analysis-of-algorithms/searching-case-studies',
  },
  {
    id: 'concept-searching-invariant',
    paradigm: 'Searching',
    front: 'Which property is true at every step of binary search?',
    answer:
      'If the value is in the array, it is inside the current interval. When the interval becomes empty, the value is not there.',
    lessonUrl: '/concepts/analysis-of-algorithms/proofs',
  },
  {
    id: 'concept-brute-force-definition',
    paradigm: 'Brute Force',
    front: 'What is brute force, and what is exhaustive search?',
    answer:
      'Brute force solves the problem in the most direct way, following its statement. Exhaustive search is its version for combinatorial problems: generate every candidate and test it.',
    lessonUrl: '/concepts/brute-force/brute-force-and-exhaustive-search',
  },
  {
    id: 'concept-brute-force-how-many',
    paradigm: 'Brute Force',
    front: 'How many subsets does a set of n elements have? And how many orderings?',
    answer:
      '2ⁿ subsets and n! orderings. With n = 20 there are about a million subsets, but more than 2 × 10¹⁸ orderings.',
    lessonUrl: '/concepts/brute-force/brute-force-and-exhaustive-search',
  },
  {
    id: 'concept-brute-force-when',
    paradigm: 'Brute Force',
    front: 'When is brute force the right choice?',
    answer:
      'When the input is small and will stay small, when the program runs only once, or when you need a trusted reference to test a faster algorithm.',
    lessonUrl: '/concepts/brute-force/brute-force-and-exhaustive-search',
  },
  {
    id: 'concept-brute-force-hardware',
    paradigm: 'Brute Force',
    front: 'A computer 1,000 times faster: how much larger can n be in a search over all the subsets?',
    answer:
      'Only about 10 elements more, because 2¹⁰ is about 1,000. For exponential algorithms, faster hardware adds instead of multiplying.',
    lessonUrl: '/concepts/analysis-of-algorithms/growth-rates',
  },
  {
    id: 'concept-brute-force-other-techniques',
    paradigm: 'Brute Force',
    front: 'How do the other design techniques improve on brute force?',
    answer:
      'They avoid part of its work: dividing the problem, choosing without looking back, not repeating subproblems, or discarding the branches that cannot lead to a solution or improve the best one.',
    lessonUrl: '/concepts/brute-force/brute-force-and-exhaustive-search',
  },
  {
    id: 'concept-brute-force-prefix-sums',
    paradigm: 'Brute Force',
    front: 'How do you answer many questions about the sum of a range?',
    answer:
      'With prefix sums: position i has the sum of the first i elements. Preparing them is O(n), and each range is a subtraction, prefix[to + 1] − prefix[from], in O(1). The data must not change.',
    lessonUrl: '/concepts/brute-force/avoiding-repeated-work',
  },
  {
    id: 'concept-brute-force-two-pointers',
    paradigm: 'Brute Force',
    front: 'Why can two pointers find a pair with a given sum in O(n), and what do they need?',
    answer:
      'The array must be sorted. If the sum of the two ends is too small, the smallest one is useless with any other; if it is too large, the largest one is. Each comparison discards an element for good.',
    lessonUrl: '/concepts/brute-force/avoiding-repeated-work',
  },
  {
    id: 'concept-brute-force-sliding-window',
    paradigm: 'Brute Force',
    front: 'What does a sliding window avoid?',
    answer:
      'Calculating each range from the beginning. When the window moves, its result is updated with the element that enters and the one that leaves: O(n) instead of O(n · k).',
    lessonUrl: '/concepts/brute-force/avoiding-repeated-work',
  },
  {
    id: 'concept-sorting-stable',
    paradigm: 'Sorting',
    front: 'What is a stable sorting algorithm?',
    answer:
      'One that keeps the relative order of the elements with equal keys. It matters when sorting by several criteria, one after another.',
    lessonUrl: '/concepts/sorting/the-sorting-problem',
  },
  {
    id: 'concept-sorting-in-place',
    paradigm: 'Sorting',
    front: 'What does it mean that a sorting algorithm works in place?',
    answer:
      'That it sorts inside the array itself, with only a small amount of extra memory. Basic Mergesort does not: it needs an auxiliary array of size O(n).',
    lessonUrl: '/concepts/sorting/the-sorting-problem',
  },
  {
    id: 'concept-sorting-almost-sorted',
    paradigm: 'Sorting',
    front: 'The array is almost sorted. Which simple algorithm do you choose?',
    answer:
      'Insertion sort: each element moves only a few positions, so its cost is close to O(n). It is also a good choice for very small arrays.',
    lessonUrl: '/concepts/sorting/insertion-sort',
  },
  {
    id: 'concept-sorting-selection-moves',
    paradigm: 'Sorting',
    front: 'What is the strong point of selection sort?',
    answer:
      'It makes few exchanges: at most n − 1. It is useful when moving an element is expensive. Its comparisons are always O(n²).',
    lessonUrl: '/concepts/sorting/selection-sort',
  },
  {
    id: 'concept-sorting-quicksort-worst',
    paradigm: 'Sorting',
    front: 'When does Quicksort become quadratic?',
    answer:
      'When the partitions are very unbalanced, with nothing on one side: for example, taking the first element as the pivot in a sorted array. The median of three makes it unlikely. It also happens with many equal elements, whatever the pivot, unless the partition has three parts.',
    lessonUrl: '/concepts/sorting/quicksort',
  },
  {
    id: 'concept-sorting-merge-or-quick',
    paradigm: 'Sorting',
    front: 'Mergesort or Quicksort?',
    answer:
      'Quicksort is usually faster and needs little memory. Mergesort guarantees O(n log n), is stable, and suits data in external memory, in exchange for O(n) extra memory.',
    lessonUrl: '/concepts/sorting/comparing-sorting-algorithms',
  },
  {
    id: 'concept-divide-conquer-steps',
    paradigm: 'Divide & Conquer',
    front: 'What are the three steps of divide and conquer?',
    answer:
      'Divide the problem into smaller subproblems of the same kind, solve them recursively, and combine their solutions.',
    lessonUrl: '/concepts/divide-and-conquer/divide-and-conquer-scheme',
  },
  {
    id: 'concept-divide-conquer-mergesort-recurrence',
    paradigm: 'Divide & Conquer',
    front: 'Which recurrence describes Mergesort, and what is its solution?',
    answer:
      'T(n) = 2T(n/2) + O(n): two halves and a linear merge. As a = b (2 = 2¹), the result is O(n log n).',
    lessonUrl: '/concepts/divide-and-conquer/analysis',
  },
  {
    id: 'concept-divide-conquer-subtraction',
    paradigm: 'Divide & Conquer',
    front: 'Why is T(n) = 2T(n − 1) + O(1) so different from T(n) = 2T(n/2) + O(1)?',
    answer:
      'The first one has n levels, and each has twice as many calls: O(2ⁿ). The second has only log n levels, and the result is O(n).',
    lessonUrl: '/concepts/divide-and-conquer/analysis',
  },
  {
    id: 'concept-divide-conquer-karatsuba-idea',
    paradigm: 'Divide & Conquer',
    front: 'How does Karatsuba’s algorithm beat the school multiplication?',
    answer:
      'It multiplies two large numbers with 3 products of half the size instead of 4, in exchange for some additions. The exponent goes from 2 to 1.585.',
    lessonUrl: '/concepts/divide-and-conquer/classic-problems',
  },
  {
    id: 'concept-divide-conquer-fast-power',
    paradigm: 'Divide & Conquer',
    front: 'How do you calculate a¹⁶ with few multiplications?',
    answer:
      'By squaring: a², a⁴, a⁸, a¹⁶, 4 multiplications instead of 15. In general, O(log n).',
    lessonUrl: '/concepts/divide-and-conquer/numbers-and-searches',
  },
  {
    id: 'concept-divide-conquer-quickselect-idea',
    paradigm: 'Divide & Conquer',
    front: 'Why is Quickselect linear on average, if Quicksort is O(n log n)?',
    answer:
      'After each partition it continues only in the part that contains the position it looks for. The sizes add up like n + n/2 + n/4 + …, which is less than 2n.',
    lessonUrl: '/concepts/divide-and-conquer/majority-mode-and-median',
  },
  {
    id: 'concept-divide-conquer-crossing',
    paradigm: 'Divide & Conquer',
    front: 'In the maximum subarray, what is missing if we only solve the two halves?',
    answer:
      'The subarrays that cross the middle. The best one is found going outwards from the middle, separately on each side, in O(n). With two halves, the total is O(n log n).',
    lessonUrl: '/concepts/divide-and-conquer/maximum-subarray',
  },
  {
    id: 'concept-divide-conquer-kadane',
    paradigm: 'Divide & Conquer',
    front: 'What question does Kadane’s algorithm ask at each position?',
    answer:
      'Which is the best subarray that ends here? It either extends the best one that ended just before, if its sum is positive, or starts again. One pass, O(n), and O(1) memory.',
    lessonUrl: '/concepts/divide-and-conquer/maximum-subarray',
  },
  {
    id: 'concept-greedy-irrevocable',
    paradigm: 'Greedy',
    front: 'What distinguishes a greedy algorithm from the other techniques?',
    answer:
      'It takes the choice that looks best at each step, and never reconsiders it. That is why it is fast, and why it can miss the optimum.',
    lessonUrl: '/concepts/greedy-algorithms/greedy-method',
  },
  {
    id: 'concept-greedy-activities',
    paradigm: 'Greedy',
    front: 'To accept as many activities as possible in one room, which one do you take first?',
    answer:
      'The one that ends first: it leaves the room free as soon as possible, and it is always optimal. Starting first and lasting less both have counterexamples.',
    lessonUrl: '/concepts/greedy-algorithms/classic-problems#the-meeting-room',
  },
  {
    id: 'concept-greedy-counterexample',
    paradigm: 'Greedy',
    front: 'How do you show that a greedy criterion is not optimal? And that it is?',
    answer:
      'One counterexample is enough to refute it. To prove it, the usual way is an exchange argument: any optimal solution can be changed into the greedy one without making it worse.',
    lessonUrl: '/concepts/greedy-algorithms/greedy-method',
  },
  {
    id: 'concept-greedy-change-fails',
    paradigm: 'Greedy',
    front: 'With coins of 1, 3 and 4, how does the greedy algorithm give 6?',
    answer:
      'With 4 + 1 + 1, three coins, when 3 + 3 needs only two. The highest coin first is optimal only in some coin systems, such as the euro.',
    lessonUrl: '/concepts/greedy-algorithms/greedy-method',
  },
  {
    id: 'concept-greedy-prim-kruskal',
    paradigm: 'Greedy',
    front: 'What is the difference between Prim and Kruskal?',
    answer:
      'Prim makes one tree grow, adding the closest node. Kruskal takes the edges from cheapest to most expensive, and skips the ones that would close a cycle. Both are optimal.',
    lessonUrl: '/concepts/greedy-algorithms/heuristics-and-spanning-trees',
  },
  {
    id: 'concept-greedy-kruskal-union-find',
    paradigm: 'Greedy',
    front: 'How does Kruskal know that an edge closes a cycle?',
    answer:
      'Its two ends are already in the same group. A union-find structure answers it in almost constant time.',
    lessonUrl: '/concepts/greedy-algorithms/heuristics-and-spanning-trees',
  },
  {
    id: 'concept-greedy-shortest-first',
    paradigm: 'Greedy',
    front: 'Several customers wait for one plumber. In which order do they wait the least in total?',
    answer:
      'Shortest tasks first: the first task delays all the others, so it must be the shortest one.',
    lessonUrl: '/concepts/greedy-algorithms/classic-problems',
  },
  {
    id: 'concept-dynamic-programming-cost',
    paradigm: 'Dynamic Programming',
    front: 'How do you calculate the cost of a dynamic programming algorithm?',
    answer:
      'Number of different subproblems × cost of each one. For example, the 0/1 knapsack has n · W cells with constant work: O(n · W).',
    lessonUrl: '/concepts/dynamic-programming/dynamic-programming-method',
  },
  {
    id: 'concept-dynamic-programming-optimality',
    paradigm: 'Dynamic Programming',
    front: 'What does the principle of optimality say?',
    answer:
      'That the parts of an optimal solution are optimal solutions of their subproblems. Without it, the best solutions of the subproblems cannot be combined.',
    lessonUrl: '/concepts/dynamic-programming/dynamic-programming-method',
  },
  {
    id: 'concept-dynamic-programming-steps',
    paradigm: 'Dynamic Programming',
    front: 'What do you decide when designing a dynamic programming algorithm?',
    answer:
      'What each subproblem means, the recurrence with its base cases, the order in which the table is filled, and how to recover the solution from the table.',
    lessonUrl: '/concepts/dynamic-programming/dynamic-programming-method',
  },
  {
    id: 'concept-dynamic-programming-knapsack-recurrence',
    paradigm: 'Dynamic Programming',
    front: '0/1 knapsack: how do you fill the cell for the first i objects and capacity j?',
    answer:
      'With the best of two options: leaving object i, V(i − 1, j), or taking it if it fits, V(i − 1, j − weight) + value.',
    lessonUrl: '/concepts/dynamic-programming/classic-problems',
  },
  {
    id: 'concept-dynamic-programming-pseudo',
    paradigm: 'Dynamic Programming',
    front: 'Why is O(n · W) called pseudo-polynomial?',
    answer:
      'Because it depends on the value of the capacity W, not on the size of the input: one more digit in W multiplies the table by 10.',
    lessonUrl: '/concepts/dynamic-programming/classic-problems',
  },
  {
    id: 'concept-dynamic-programming-lcs-recurrence',
    paradigm: 'Dynamic Programming',
    front: 'Longest common subsequence: what do you do if the last characters are equal? And if they are different?',
    answer:
      'Equal: 1 plus the result of the two strings without them. Different: the larger of the two results obtained by dropping one of them.',
    lessonUrl: '/concepts/dynamic-programming/sequences-and-strings',
  },
  {
    id: 'concept-dynamic-programming-one-row',
    paradigm: 'Dynamic Programming',
    front: 'When can the table be reduced to one or two rows?',
    answer:
      'When each cell depends only on the previous row, and we need the value but not the solution: recovering the solution needs the whole table.',
    lessonUrl: '/concepts/dynamic-programming/dynamic-programming-method',
  },
  {
    id: 'concept-backtracking-pattern',
    paradigm: 'Backtracking',
    front: 'What are the three steps of the backtracking pattern?',
    answer:
      'Choose a candidate, explore recursively, and undo the choice when going back, so that the next candidate starts from the same state.',
    lessonUrl: '/concepts/backtracking/backtracking-scheme',
  },
  {
    id: 'concept-backtracking-implicit-tree',
    paradigm: 'Backtracking',
    front: 'Is the tree of states stored in memory?',
    answer:
      'No, it is implicit: the nodes are created when they are visited, and only the current path is stored. The memory is proportional to the height of the tree.',
    lessonUrl: '/concepts/backtracking/backtracking-scheme',
  },
  {
    id: 'concept-backtracking-first-or-all',
    paradigm: 'Backtracking',
    front: 'What changes between finding the first solution and finding all of them?',
    answer:
      'For the first one, the search stops as soon as a solution appears. For all of them, it records the solution and continues, undoing each choice.',
    lessonUrl: '/concepts/backtracking/backtracking-scheme',
  },
  {
    id: 'concept-backtracking-forgotten-undo',
    paradigm: 'Backtracking',
    front: 'What usually happens if you forget to undo a choice?',
    answer:
      'The marks of abandoned branches remain, and the algorithm discards valid candidates: it misses solutions or finds wrong ones.',
    lessonUrl: '/concepts/backtracking/backtracking-scheme',
  },
  {
    id: 'concept-backtracking-queens-checks',
    paradigm: 'Backtracking',
    front: 'How can N-queens check a position in constant time?',
    answer:
      'With three arrays that mark the occupied rows and the two kinds of diagonals: on each diagonal, row + column or row − column is constant.',
    lessonUrl: '/concepts/backtracking/classic-problems',
  },
  {
    id: 'concept-backtracking-ordering',
    paradigm: 'Backtracking',
    front: 'Does the order of the candidates matter?',
    answer:
      'When looking for one solution, a lot: a good order finds it sooner. When looking for all of them, the whole tree is explored in any case, except for what the pruning discards.',
    lessonUrl: '/concepts/backtracking/backtracking-scheme',
  },
  {
    id: 'concept-branch-bound-live-nodes',
    paradigm: 'Branch & Bound',
    front: 'What are the live nodes in branch and bound?',
    answer:
      'The nodes already generated whose children have not been generated yet. They wait in a priority queue, ordered by their estimate.',
    lessonUrl: '/concepts/branch-and-bound/branch-and-bound-scheme',
  },
  {
    id: 'concept-branch-bound-optimistic',
    paradigm: 'Branch & Bound',
    front: 'Why must a bound be optimistic?',
    answer:
      'Because it is used to discard. If it promised less than what the node can really achieve, it could prune the optimal solution.',
    lessonUrl: '/concepts/branch-and-bound/branch-and-bound-scheme',
  },
  {
    id: 'concept-branch-bound-good-bound',
    paradigm: 'Branch & Bound',
    front: 'What makes a good bound?',
    answer:
      'It is optimistic, cheap to calculate, and tight, that is, close to the real value. A tighter bound prunes more, but it may cost more per node.',
    lessonUrl: '/concepts/branch-and-bound/branch-and-bound-scheme',
  },
  {
    id: 'concept-branch-bound-initial-limit',
    paradigm: 'Branch & Bound',
    front: 'Why start with a solution found by a greedy algorithm?',
    answer:
      'It gives an initial limit, so that the search can prune from the beginning, instead of waiting until it finds its first solution.',
    lessonUrl: '/concepts/branch-and-bound/branch-and-bound-scheme',
  },
  {
    id: 'concept-branch-bound-knapsack-bound',
    paradigm: 'Branch & Bound',
    front: 'Which bound is used for the 0/1 knapsack?',
    answer:
      'The value so far plus the greedy solution of the fractional knapsack for the rest: breaking the last object can only give more value than the real problem allows.',
    lessonUrl: '/concepts/branch-and-bound/classic-problems',
  },
  {
    id: 'concept-branch-bound-memory',
    paradigm: 'Branch & Bound',
    front: 'What is the price of best-first search, compared with backtracking?',
    answer:
      'Memory: it may store an exponential number of live nodes, while backtracking stores only the current path.',
    lessonUrl: '/concepts/branch-and-bound/branch-and-bound-scheme',
  },
  {
    id: 'concept-branch-bound-astar',
    paradigm: 'Branch & Bound',
    front: 'What do g and h mean in f = g + h?',
    answer:
      'g is the cost from the start to the node, already known, and h, the estimate of what remains. If h never overestimates, best-first search is the A* algorithm.',
    lessonUrl: '/concepts/branch-and-bound/branch-and-bound-scheme',
  },
  {
    id: 'concept-parallel-concurrency',
    paradigm: 'Parallel',
    front: 'What is the difference between concurrency and parallelism?',
    answer:
      'Concurrency is dealing with several tasks whose executions overlap, even on one core. Parallelism is executing them at the same time, on several cores.',
    lessonUrl: '/concepts/parallel-algorithms/parallel-algorithms',
  },
  {
    id: 'concept-parallel-race',
    paradigm: 'Parallel',
    front: 'What is a race condition?',
    answer:
      'An error that depends on the order in which the threads run: for example, two threads that read a counter, add 1 and write it, and one of the additions is lost.',
    lessonUrl: '/concepts/parallel-algorithms/parallel-algorithms',
  },
  {
    id: 'concept-parallel-threshold',
    paradigm: 'Parallel',
    front: 'Why do Fork/Join algorithms have a sequential threshold?',
    answer:
      'Because creating and coordinating tasks has a cost. Below a certain size, solving directly is faster than dividing.',
    lessonUrl: '/concepts/parallel-algorithms/fork-join-framework',
  },
  {
    id: 'concept-parallel-fork-order',
    paradigm: 'Parallel',
    front: 'What is wrong with left.fork(); left.join(); right.fork(); right.join()?',
    answer:
      'The right part does not start until the left one has finished: it is sequential. Start all the tasks before waiting for any of them.',
    lessonUrl: '/concepts/parallel-algorithms/fork-join-framework',
  },
  {
    id: 'concept-parallel-action-task',
    paradigm: 'Parallel',
    front: 'When do you use RecursiveAction, and when RecursiveTask?',
    answer:
      'RecursiveAction, when the task does not return a value, such as sorting in place. RecursiveTask, when it does, such as adding up an array.',
    lessonUrl: '/concepts/parallel-algorithms/fork-join-framework',
  },
  {
    id: 'concept-parallel-efficiency',
    paradigm: 'Parallel',
    front: 'A program takes 60 s with one core and 10 s with 8. What are its speedup and its efficiency?',
    answer:
      'Speedup: 60/10 = 6. Efficiency: 6/8 = 75%.',
    lessonUrl: '/concepts/parallel-algorithms/parallel-performance',
  },
  {
    id: 'concept-parallel-work-span',
    paradigm: 'Parallel',
    front: 'What are the work and the span of a parallel algorithm?',
    answer:
      'The work is the total number of operations. The span is the longest chain of operations that depend on each other: the time that no number of cores can reduce.',
    lessonUrl: '/concepts/parallel-algorithms/parallel-performance',
  },
  {
    id: 'concept-core-theory-np-name',
    paradigm: 'Core Theory',
    front: 'Does NP mean “not polynomial”?',
    answer:
      'No. NP contains the yes-or-no problems whose solutions can be checked in polynomial time. All the problems of P, such as sorting, are also in NP.',
    lessonUrl: '/concepts/synthesis/hard-problems',
  },
  {
    id: 'concept-core-theory-reduction',
    paradigm: 'Core Theory',
    front: 'You want to show that your problem X is NP-hard. Which problem do you translate into which?',
    answer:
      'A known NP-hard problem into X. Then, a fast algorithm for X would solve the known one. The opposite direction proves nothing.',
    lessonUrl: '/concepts/synthesis/hard-problems',
  },
  {
    id: 'concept-sorting-heapsort',
    paradigm: 'Sorting',
    front: 'Why does Heapsort use a max-heap to sort in ascending order?',
    answer:
      'Because the maximum goes to the end of the array, which is exactly the position that the heap leaves free when it loses an element. No extra memory is needed.',
    lessonUrl: '/concepts/sorting/shellsort-and-heapsort',
  },
  {
    id: 'concept-sorting-no-comparisons',
    paradigm: 'Sorting',
    front: 'Counting sort is linear. Why does it not contradict the n log n limit?',
    answer:
      'The limit is for algorithms that only compare elements. Counting sort uses the values as positions, and needs integers in a small range.',
    lessonUrl: '/concepts/sorting/sorting-without-comparisons',
  },
  {
    id: 'concept-sorting-radix-stable',
    paradigm: 'Sorting',
    front: 'Why must each pass of radix sort be stable?',
    answer:
      'Because the numbers with the same digit must keep the order of the previous passes. An unstable pass would destroy it.',
    lessonUrl: '/concepts/sorting/sorting-without-comparisons',
  },
  {
    id: 'concept-greedy-dijkstra',
    paradigm: 'Greedy',
    front: 'Why does Dijkstra fail with negative weights?',
    answer:
      'It declares final the distance of the closest pending node. That is safe only if a longer path can never become shorter, and a negative weight can do it.',
    lessonUrl: '/concepts/greedy-algorithms/shortest-paths',
  },
  {
    id: 'concept-dynamic-programming-bellman-floyd',
    paradigm: 'Dynamic Programming',
    front: 'What is a subproblem in Bellman-Ford? And in Floyd-Warshall?',
    answer:
      'Bellman-Ford: the shortest path to each node with at most k edges. Floyd-Warshall: the shortest path between each pair using only the first k nodes in the middle.',
    lessonUrl: '/concepts/dynamic-programming/shortest-paths',
  },
  {
    id: 'concept-dynamic-programming-negative-cycle',
    paradigm: 'Dynamic Programming',
    front: 'How does Bellman-Ford detect a negative cycle?',
    answer:
      'Without one, n − 1 rounds are enough, because a shortest path has at most n − 1 edges. If round n still improves a distance, there is a negative cycle.',
    lessonUrl: '/concepts/dynamic-programming/shortest-paths',
  },
];

function renderMathText(text, keyPrefix = 'm') {
  if (!text) return null;
  const parts = [];
  // Matches: ^(group), ^token, _(group), _token
  const re = /(\^\([^)]+\)|\^[A-Za-z0-9]+|_\([^)]+\)|_[A-Za-z0-9]+)/g;
  let last = 0;
  let m;
  let idx = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    const key = `${keyPrefix}-${idx++}`;
    if (tok.startsWith('^(')) {
      parts.push(<sup key={key}>{renderMathText(tok.slice(2, -1), `${key}-s`)}</sup>);
    } else if (tok.startsWith('^')) {
      parts.push(<sup key={key}>{tok.slice(1)}</sup>);
    } else if (tok.startsWith('_(')) {
      parts.push(<sub key={key}>{renderMathText(tok.slice(2, -1), `${key}-b`)}</sub>);
    } else if (tok.startsWith('_')) {
      parts.push(<sub key={key}>{tok.slice(1)}</sub>);
    }
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

function buildDeck() {
  const algoCards = ALGORITHMS.map((alg) => ({
    id: `alg-${alg.id}`,
    paradigm: alg.paradigm,
    front: `What are the time & space complexities and key properties of ${alg.name}?`,
    complexities: {
      best: alg.best,
      average: alg.average,
      worst: alg.worst,
      space: alg.space,
    },
    props: alg.props || [],
    notes: alg.notes || '',
    lessonUrl: alg.lessonUrl,
  }));
  return [...THEORY_CARDS, ...BASICS_CARDS, ...CONCEPT_CARDS, ...FURTHER_CARDS, ...algoCards];
}

function loadLeitner() {
  try {
    const raw = window.localStorage.getItem(LEITNER_STORAGE_KEY);
    if (raw) return sanitize(JSON.parse(raw));
  } catch {
    // fall through to the migration
  }
  return migrate([...loadSet(STORAGE_KEY)], [...loadSet(REVIEW_STORAGE_KEY)]);
}

function loadSet(key) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export default function FlashcardsPage() {
  const allCards = useMemo(() => buildDeck(), []);
  const paradigms = useMemo(() => {
    const set = new Set(allCards.map((c) => c.paradigm));
    return ['All', ...set];
  }, [allCards]);

  const [selectedParadigm, setSelectedParadigm] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'due' | 'unseen' | 'review' | 'mastered'
  const [leitner, setLeitner] = useState({});
  const today = todayIso();
  const mastered = useMemo(
    () => new Set(Object.keys(leitner).filter((id) => isMastered(leitner, id))),
    [leitner],
  );
  const needsReview = useMemo(
    () => new Set(Object.keys(leitner).filter((id) => !isMastered(leitner, id))),
    [leitner],
  );
  const [order, setOrder] = useState(() => allCards.map((c) => c.id));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [lastMove, setLastMove] = useState('');

  useEffect(() => {
    const loaded = loadLeitner();
    setLeitner(loaded);
    // /flashcards?topic=Greedy, from the summary of a chapter: all its cards.
    const topic = new URLSearchParams(window.location.search).get('topic');
    if (paradigms.includes(topic)) {
      setSelectedParadigm(topic);
      return;
    }
    // Start with the cards whose review is due, if there are any.
    if (Object.keys(loaded).some((id) => isDue(loaded, id))) setStatusFilter('due');
  }, [paradigms]);

  const persistLeitner = useCallback((next) => {
    setLeitner(next);
    try {
      window.localStorage.setItem(LEITNER_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }, []);

  const cardById = useMemo(() => {
    const map = new Map();
    for (const c of allCards) map.set(c.id, c);
    return map;
  }, [allCards]);

  const paradigmCards = useMemo(() => {
    return order
      .map((id) => cardById.get(id))
      .filter(Boolean)
      .filter((c) => selectedParadigm === 'All' || c.paradigm === selectedParadigm);
  }, [order, cardById, selectedParadigm]);

  const statusCounts = useMemo(() => {
    let mCount = 0;
    let rCount = 0;
    let uCount = 0;
    let dCount = 0;
    for (const c of paradigmCards) {
      if (isDue(leitner, c.id, today)) dCount += 1;
      if (mastered.has(c.id)) mCount += 1;
      else if (needsReview.has(c.id)) rCount += 1;
      else uCount += 1;
    }
    return {all: paradigmCards.length, due: dCount, unseen: uCount, review: rCount, mastered: mCount};
  }, [paradigmCards, mastered, needsReview, leitner, today]);

  const visibleCards = useMemo(() => {
    if (statusFilter === 'all') return paradigmCards;
    if (statusFilter === 'due') return paradigmCards.filter((c) => isDue(leitner, c.id, today));
    if (statusFilter === 'mastered') return paradigmCards.filter((c) => mastered.has(c.id));
    if (statusFilter === 'review') {
      return paradigmCards.filter((c) => !mastered.has(c.id) && needsReview.has(c.id));
    }
    return paradigmCards.filter((c) => !mastered.has(c.id) && !needsReview.has(c.id));
  }, [paradigmCards, statusFilter, mastered, needsReview, leitner, today]);

  const safeIndex = visibleCards.length > 0 ? Math.min(index, visibleCards.length - 1) : 0;
  const currentCard = visibleCards[safeIndex] || null;

  const goNext = useCallback(() => {
    if (visibleCards.length === 0) return;
    setFlipped(false);
    setIndex((i) => (i + 1) % visibleCards.length);
  }, [visibleCards.length]);

  const goPrev = useCallback(() => {
    if (visibleCards.length === 0) return;
    setFlipped(false);
    setIndex((i) => (i - 1 + visibleCards.length) % visibleCards.length);
  }, [visibleCards.length]);

  const markStatus = useCallback(
    (status) => {
      if (!currentCard) return;
      let next;
      if (status === 'mastered') next = promote(leitner, currentCard.id, today); // knew it
      else if (status === 'review') next = demote(leitner, currentCard.id, today); // did not know it
      else next = forget(leitner, currentCard.id);
      persistLeitner(next);
      setFlipped(false);
      if (status === 'mastered' || status === 'review') {
        trackEvent('flashcard_review', {result: status === 'mastered' ? 'known' : 'unknown', box: next[currentCard.id]?.box ?? null});
      }
      if (next[currentCard.id]) {
        const {box, due} = next[currentCard.id];
        const days = daysBetween(today, due);
        const when = days === 1 ? 'tomorrow' : `in ${days} days`;
        setLastMove(
          status === 'mastered'
            ? box >= MAX_BOX
              ? `✓ Mastered: box ${MAX_BOX} of ${MAX_BOX}. Next review ${when}.`
              : `Moved up to box ${box} of ${MAX_BOX}. Next review ${when}.`
            : `Back to box 1 of ${MAX_BOX}. Next review ${when}.`,
        );
      } else {
        setLastMove('Card reset: it is new again.');
      }
      // In the filtered views the graded card leaves the list, so the index already points to the next one.
      if ((statusFilter === 'all' || (statusFilter === 'review' && status === 'review')) && visibleCards.length > 1) {
        setIndex((i) => (i + 1) % visibleCards.length);
      }
    },
    [currentCard, leitner, today, persistLeitner, statusFilter, visibleCards.length],
  );

  function handleShuffle() {
    const arr = [...order];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setOrder(arr);
    setIndex(0);
    setFlipped(false);
  }

  function handleResetProgress() {
    persistLeitner({});
    setIndex(0);
    setFlipped(false);
  }

  useEffect(() => {
    function onKeyDown(e) {
      if (e.target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key.toLowerCase() === 'm') {
        markStatus('mastered');
      } else if (e.key.toLowerCase() === 'r') {
        markStatus('review');
      } else if (e.key.toLowerCase() === 'u') {
        markStatus('unseen');
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, markStatus]);

  const boxCounts = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    for (const entry of Object.values(leitner)) counts[entry.box - 1] += 1;
    return counts;
  }, [leitner]);

  const totalCount = allCards.length;
  const masteredCount = mastered.size;
  const pct = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;

  return (
    <Layout
      title="Flashcards"
      description="Interactive study flashcards for algorithms, complexities, data structures, and core theory — saved locally in your browser.">
      <main className={styles.main}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>Active Recall · Spaced Repetition</p>
            <h1 className={styles.title}>Algorithm Flashcards</h1>
            <p className={styles.subtitle}>
              Test yourself on complexities, trade-offs, and core theorems. Each card you know moves up
              one of {MAX_BOX} boxes and comes back after a longer interval ({BOX_INTERVALS[1]}, {BOX_INTERVALS[2]},{' '}
              {BOX_INTERVALS[3]}, {BOX_INTERVALS[4]} and {BOX_INTERVALS[5]} days); a card you miss goes back to box 1.
              Study the <strong>Due today</strong> cards a little every day rather than everything before the exam.
              Progress is stored privately in your browser (<code>localStorage</code>).
            </p>
          </div>
          <div className={styles.progressBox}>
            <div className={styles.progressMeta}>
              <span>
                Mastered <strong>{masteredCount}</strong> / {totalCount}
              </span>
              <span>{pct}%</span>
            </div>
            <div className={styles.progressTrack} role="progressbar" aria-label="Cards mastered" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div className={styles.progressFill} style={{width: `${pct}%`}} />
            </div>
            <div className={styles.boxRow} aria-label="Cards in each Leitner box">
              <div className={styles.boxCell}>
                <span className={styles.boxLabel}>New</span>
                <strong>{totalCount - Object.keys(leitner).length}</strong>
              </div>
              {boxCounts.map((n, i) => (
                <div key={i} className={`${styles.boxCell} ${i === MAX_BOX - 1 ? styles.boxCellLast : ''}`}>
                  <span className={styles.boxLabel}>Box {i + 1}</span>
                  <strong>{n}</strong>
                </div>
              ))}
            </div>
          </div>
        </header>


        <section className={styles.controls} aria-label="Deck filters">
          <div className={styles.pills}>
            {paradigms.map((p) => (
              <button
                key={p}
                type="button"
                className={`${styles.pill} ${selectedParadigm === p ? styles.pillActive : ''}`}
                onClick={() => {
                  setSelectedParadigm(p);
                  setIndex(0);
                  setFlipped(false);
                }}>
                {p}
              </button>
            ))}
          </div>
          <div className={styles.toolRow}>
            <div className={styles.statusPills} role="group" aria-label="Filter by card status">
              <button
                type="button"
                className={`${styles.statusPill} ${statusFilter === 'all' ? styles.statusPillActive : ''}`}
                onClick={() => { setStatusFilter('all'); setIndex(0); setFlipped(false); }}>
                All ({statusCounts.all})
              </button>
              <button
                type="button"
                className={`${styles.statusPill} ${statusFilter === 'due' ? styles.statusPillActive : ''}`}
                onClick={() => { setStatusFilter('due'); setIndex(0); setFlipped(false); }}>
                📅 Due today ({statusCounts.due})
              </button>
              <button
                type="button"
                className={`${styles.statusPill} ${statusFilter === 'unseen' ? styles.statusPillActive : ''}`}
                onClick={() => { setStatusFilter('unseen'); setIndex(0); setFlipped(false); }}>
                Unseen ({statusCounts.unseen})
              </button>
              <button
                type="button"
                className={`${styles.statusPill} ${styles.statusPillReview} ${statusFilter === 'review' ? styles.statusPillReviewActive : ''}`}
                onClick={() => { setStatusFilter('review'); setIndex(0); setFlipped(false); }}>
                ↻ Learning ({statusCounts.review})
              </button>
              <button
                type="button"
                className={`${styles.statusPill} ${styles.statusPillMastered} ${statusFilter === 'mastered' ? styles.statusPillMasteredActive : ''}`}
                onClick={() => { setStatusFilter('mastered'); setIndex(0); setFlipped(false); }}>
                ✓ Mastered · box {MAX_BOX} ({statusCounts.mastered})
              </button>
            </div>
            <div className={styles.toolBtns}>
              <button type="button" className={styles.secondaryBtn} onClick={handleShuffle}>
                🔀 Shuffle
              </button>
              <button type="button" className={styles.secondaryBtn} onClick={handleResetProgress}>
                Reset progress
              </button>
            </div>
          </div>
        </section>

        {!currentCard ? (
          <div className={styles.emptyBox} role="status">
            <h2>
              {statusFilter === 'due'
                ? 'Nothing due today 🎉'
                : statusFilter === 'review'
                ? 'No cards in progress'
                : statusFilter === 'unseen'
                ? 'All cards reviewed! 🎉'
                : statusFilter === 'mastered'
                ? 'No mastered cards yet'
                : 'No cards in this filter'}
            </h2>
            <p>Switch status filter above or pick another topic to keep studying.</p>
          </div>
        ) : (
          <>
            <div className={styles.cardCounter}>
              <span>
                Card <strong>{safeIndex + 1}</strong> of <strong>{visibleCards.length}</strong>
              </span>
              {mastered.has(currentCard.id) && (
                <span className={styles.masteredTag}>✓ Mastered · box {MAX_BOX} of {MAX_BOX}</span>
              )}
              {!mastered.has(currentCard.id) && needsReview.has(currentCard.id) && (
                <span className={styles.reviewTag}>Box {leitner[currentCard.id].box} of {MAX_BOX}</span>
              )}
              {!leitner[currentCard.id] && <span className={styles.sideLabel}>New card</span>}
              {leitner[currentCard.id] && (
                <span className={styles.sideLabel}>
                  {isDue(leitner, currentCard.id, today)
                    ? 'Review due'
                    : `Next review in ${daysBetween(today, leitner[currentCard.id].due)} day(s)`}
                </span>
              )}
            </div>

            <div
              role="button"
              tabIndex={0}
              className={`${styles.card} ${flipped ? styles.cardFlipped : ''} ${
                mastered.has(currentCard.id)
                  ? styles.cardMastered
                  : needsReview.has(currentCard.id)
                  ? styles.cardReview
                  : ''
              }`}
              onClick={() => setFlipped((f) => !f)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              aria-live="polite">
              <div className={styles.cardTop}>
                <span className={styles.badge}>{currentCard.paradigm}</span>
                <span className={styles.sideLabel}>{flipped ? 'Answer' : 'Question'}</span>
              </div>

              {!flipped ? (
                <div className={styles.cardBody}>
                  <p className={styles.question}>{renderMathText(currentCard.front, 'q')}</p>
                  <span className={styles.flipHint}>Click card or press Space to reveal answer</span>
                </div>
              ) : (
                <div className={styles.cardBody}>
                  {currentCard.complexities ? (
                    <div className={styles.complexityGrid}>
                      <div className={styles.complexityCell}>
                        <span className={styles.complexityLabel}>Best</span>
                        <span className={styles.complexityVal}>{renderMathText(currentCard.complexities.best, 'cb')}</span>
                      </div>
                      <div className={styles.complexityCell}>
                        <span className={styles.complexityLabel}>Average</span>
                        <span className={styles.complexityVal}>{renderMathText(currentCard.complexities.average, 'ca')}</span>
                      </div>
                      <div className={styles.complexityCell}>
                        <span className={styles.complexityLabel}>Worst</span>
                        <span className={styles.complexityVal}>{renderMathText(currentCard.complexities.worst, 'cw')}</span>
                      </div>
                      <div className={styles.complexityCell}>
                        <span className={styles.complexityLabel}>Space</span>
                        <span className={styles.complexityVal}>{renderMathText(currentCard.complexities.space, 'cs')}</span>
                      </div>
                    </div>
                  ) : (
                    <p className={styles.answer}>{renderMathText(currentCard.answer, 'a')}</p>
                  )}
                  {currentCard.props && currentCard.props.length > 0 && (
                    <div className={styles.propRow}>
                      {currentCard.props.map((pr) => (
                        <span key={pr} className={styles.propTag}>{pr}</span>
                      ))}
                    </div>
                  )}
                  {currentCard.notes && <p className={styles.notes}>{renderMathText(currentCard.notes, 'n')}</p>}
                  {currentCard.lessonUrl && (
                    <Link
                      to={currentCard.lessonUrl}
                      className={styles.lessonLink}
                      onClick={(e) => e.stopPropagation()}>
                      Open lesson →
                    </Link>
                  )}
                </div>
              )}
            </div>

            <div className={styles.actionBar}>
              <button type="button" className={styles.secondaryBtn} onClick={goPrev}>
                ← Prev
              </button>
              <div className={styles.gradeBtns}>
                <button
                  type="button"
                  className={styles.unseenBtn}
                  disabled={!mastered.has(currentCard.id) && !needsReview.has(currentCard.id)}
                  onClick={() => markStatus('unseen')}>
                  ○ Reset card (U)
                </button>
                <button
                  type="button"
                  className={styles.reviewBtn}
                  onClick={() => markStatus('review')}>
                  ✗ Didn&apos;t know it (R)
                </button>
                <button
                  type="button"
                  className={styles.masterBtn}
                  onClick={() => markStatus('mastered')}>
                  ✓ Knew it (M)
                </button>
              </div>
              <button type="button" className={styles.secondaryBtn} onClick={goNext}>
                Next →
              </button>
            </div>

            <p className={styles.moveMsg} role="status" aria-live="polite">{lastMove}</p>

            <p className={styles.kbdHint}>
              Shortcuts: <kbd>Space</kbd> flip · <kbd>←</kbd>/<kbd>→</kbd> prev/next · <kbd>U</kbd> reset card · <kbd>R</kbd> didn&apos;t know it · <kbd>M</kbd> knew it
            </p>
          </>
        )}
        <details className={styles.why}>
          <summary>Why study this way? The research behind these flashcards</summary>
          <p>
            <strong>Retrieval practice.</strong> Trying to recall the answer before you see it strengthens
            long-term memory much more than re-reading it (Roediger &amp; Karpicke, 2006).
          </p>
          <p>
            <strong>Spacing.</strong> Since Ebbinghaus (1885) we know that we remember more when the same total
            study time is spread over several sessions than when it is concentrated in one. A synthesis of
            hundreds of experiments confirmed it (Cepeda et al., 2006), and a review of learning techniques
            ranks practice testing and distributed practice as the two with the strongest evidence
            (Dunlosky et al., 2013).
          </p>
          <p>
            <strong>Leitner boxes.</strong> Sebastian Leitner (1972) proposed a simple way to combine both ideas
            with paper cards: cards you know move to a box that is reviewed less often, and cards you miss go back
            to the first box. Here each box doubles the interval (1, 2, 4, 8 and 16 days). That doubling is a
            common convention rather than a proven optimum: the best gap depends on how long you want to remember
            (Cepeda et al., 2008), and intervals of days suit an exam a few weeks away.
          </p>
          <ul className={styles.whyRefs}>
            <li>Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., &amp; Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. <em>Psychological Bulletin, 132</em>(3), 354–380.</li>
            <li>Cepeda, N. J., Vul, E., Rohrer, D., Wixted, J. T., &amp; Pashler, H. (2008). Spacing effects in learning: A temporal ridgeline of optimal retention. <em>Psychological Science, 19</em>(11), 1095–1102.</li>
            <li>Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., &amp; Willingham, D. T. (2013). Improving students’ learning with effective learning techniques. <em>Psychological Science in the Public Interest, 14</em>(1), 4–58.</li>
            <li>Ebbinghaus, H. (1885). <em>Über das Gedächtnis</em>. Duncker &amp; Humblot.</li>
            <li>Leitner, S. (1972). <em>So lernt man lernen</em>. Herder.</li>
            <li>Roediger, H. L., &amp; Karpicke, J. D. (2006). Test-enhanced learning: Taking memory tests improves long-term retention. <em>Psychological Science, 17</em>(3), 249–255.</li>
          </ul>
        </details>
      </main>
    </Layout>
  );
}
