import React, {useMemo, useState} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import {trackEvent} from '@site/src/telemetry';
import styles from './cheat-sheet.module.css';

const JAVA_REPO = 'https://github.com/vicegd/algorithms/tree/master/src/topics';

export const ALGORITHMS = [
  // ── Foundations & Brute Force ─────────────────────────────────────────────
  {
    id: 'pairwise-brute',
    name: 'Max Pairwise Product (Brute Force)',
    paradigm: 'Brute Force',
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    props: ['In-place', 'Exact'],
    notes: 'Checks every pair (i, j); baseline for stress testing.',
    lessonUrl: '/concepts/principles-of-algorithmics/case-study-pairwise#step-4-the-brute-force-approach',
    codeUrl: `${JAVA_REPO}/foundation`,
  },
  {
    id: 'pairwise-sort',
    name: 'Max Pairwise Product (Sorting)',
    paradigm: 'Brute Force',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(log n)',
    props: ['Exact'],
    notes: 'Sorts the array and multiplies the last two elements. Only for numbers that are not negative.',
    lessonUrl: '/concepts/principles-of-algorithmics/case-study-pairwise#step-5-improving-time-by-sorting',
    codeUrl: `${JAVA_REPO}/foundation`,
  },
  {
    id: 'pairwise-linear',
    name: 'Max Pairwise Product (Single Pass)',
    paradigm: 'Brute Force',
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    props: ['In-place', 'Exact'],
    notes: 'Keeps the two largest elements. Only for numbers that are not negative.',
    lessonUrl: '/concepts/principles-of-algorithmics/case-study-pairwise#step-7-the-optimal-linear-solution',
    codeUrl: `${JAVA_REPO}/foundation`,
  },
  {
    id: 'linear-search',
    name: 'Sequential Search',
    paradigm: 'Searching',
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    props: ['In-place'],
    notes: 'Works on unsorted arrays.',
    lessonUrl: '/concepts/analysis-of-algorithms/searching-case-studies',
    codeUrl: `${JAVA_REPO}/foundation`,
  },
  {
    id: 'linear-search-sentinel',
    name: 'Sequential Search (Sentinel)',
    paradigm: 'Searching',
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    props: ['In-place'],
    notes: 'Eliminates the bounds check inside the loop.',
    lessonUrl: '/concepts/analysis-of-algorithms/searching-case-studies#sequential-search-with-a-sentinel',
    codeUrl: `${JAVA_REPO}/foundation`,
  },
  {
    id: 'naive-string',
    name: 'Naive String Matching',
    paradigm: 'Brute Force',
    best: 'O(m)',
    average: 'O(n + m)',
    worst: 'O(n · m)',
    space: 'O(1)',
    props: ['In-place'],
    notes: 'Brute-force pattern search of length m in text of length n.',
    lessonUrl: '/concepts/brute-force/brute-force-and-exhaustive-search#example-naive-string-matching',
    codeUrl: `${JAVA_REPO}/foundation`,
  },
  {
    id: 'prefix-sums',
    name: 'Prefix Sums',
    paradigm: 'Brute Force',
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(n)',
    props: [],
    notes: 'Cost of the preparation; then the sum of any range is a subtraction, O(1).',
    lessonUrl: '/concepts/brute-force/avoiding-repeated-work#prefix-sums-prepare-the-data-once',
    codeUrl: `${JAVA_REPO}/bruteforce`,
  },
  {
    id: 'two-pointers',
    name: 'Pair with a Given Sum (Two Pointers)',
    paradigm: 'Brute Force',
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    props: ['In-place'],
    notes: 'Needs a sorted array; each step discards one element.',
    lessonUrl: '/concepts/brute-force/avoiding-repeated-work#two-pointers-discard-without-looking',
    codeUrl: `${JAVA_REPO}/bruteforce`,
  },
  {
    id: 'sliding-window',
    name: 'Best k Consecutive Elements (Sliding Window)',
    paradigm: 'Brute Force',
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    props: ['In-place', 'Exact'],
    notes: 'Adds the element that enters and subtracts the one that leaves.',
    lessonUrl: '/concepts/brute-force/avoiding-repeated-work#sliding-windows-update-do-not-recalculate',
    codeUrl: `${JAVA_REPO}/bruteforce`,
  },
  {
    id: 'exhaustive-subsets',
    name: 'Exhaustive Subset Search',
    paradigm: 'Brute Force',
    best: 'O(2^n · n)',
    average: 'O(2^n · n)',
    worst: 'O(2^n · n)',
    space: 'O(n)',
    props: ['Exact'],
    notes: 'Generates and tests all 2^n subsets; useful only for small n or as a test oracle.',
    lessonUrl: '/concepts/brute-force/brute-force-and-exhaustive-search#example-exhaustive-search-over-subsets',
    codeUrl: `${JAVA_REPO}/foundation`,
  },

  // ── Sorting ───────────────────────────────────────────────────────────────
  {
    id: 'bubble-sort',
    name: 'Bubble Sort',
    paradigm: 'Sorting',
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    props: ['Stable', 'In-place'],
    notes: 'Always makes n(n − 1)/2 comparisons; the sentinel version stops early.',
    lessonUrl: '/concepts/sorting/bubble-sort',
    codeUrl: `${JAVA_REPO}/sorting`,
  },
  {
    id: 'bubble-sentinel',
    name: 'Bubble Sort (Sentinel)',
    paradigm: 'Sorting',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    props: ['Stable', 'In-place'],
    notes: 'Stops as soon as a pass makes no exchange: linear on sorted data.',
    lessonUrl: '/concepts/sorting/bubble-sort#bubble-sort-with-a-sentinel',
    codeUrl: `${JAVA_REPO}/sorting`,
  },
  {
    id: 'bubble-bidirectional',
    name: 'Bidirectional Bubble Sort',
    paradigm: 'Sorting',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    props: ['Stable', 'In-place'],
    notes: 'Cocktail shaker sort; mitigates the "turtles" problem.',
    lessonUrl: '/concepts/sorting/bubble-sort#bidirectional-bubble-sort',
    codeUrl: `${JAVA_REPO}/sorting`,
  },
  {
    id: 'insertion-sort',
    name: 'Insertion Sort',
    paradigm: 'Sorting',
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    props: ['Stable', 'In-place'],
    notes: 'Adaptive; very fast on small or nearly sorted inputs.',
    lessonUrl: '/concepts/sorting/insertion-sort',
    codeUrl: `${JAVA_REPO}/sorting`,
  },
  {
    id: 'binary-insertion-sort',
    name: 'Binary Insertion Sort',
    paradigm: 'Sorting',
    best: 'O(n log n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    props: ['Stable', 'In-place'],
    notes: 'Reduces comparisons to O(n log n), but shifts remain O(n²).',
    lessonUrl: '/concepts/sorting/insertion-sort#binary-insertion',
    codeUrl: `${JAVA_REPO}/sorting`,
  },
  {
    id: 'selection-sort',
    name: 'Selection Sort',
    paradigm: 'Sorting',
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(1)',
    props: ['In-place'],
    notes: 'Not stable; performs at most n - 1 swaps.',
    lessonUrl: '/concepts/sorting/selection-sort',
    codeUrl: `${JAVA_REPO}/sorting`,
  },
  {
    id: 'quicksort',
    name: 'Quicksort',
    paradigm: 'Sorting',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    space: 'O(log n)',
    props: ['In-place'],
    notes: 'Not stable. The memory is the recursion: O(n) in the worst case, unless the larger part is done with a loop. With many equal elements, use a three-way partition.',
    lessonUrl: '/concepts/sorting/quicksort',
    codeUrl: `${JAVA_REPO}/sorting`,
  },
  {
    id: 'mergesort',
    name: 'Mergesort',
    paradigm: 'Sorting',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    props: ['Stable'],
    notes: 'Classic Divide & Conquer with guaranteed O(n log n).',
    lessonUrl: '/concepts/sorting/efficient-sorting#mergesort-sorting-by-merging',
    codeUrl: `${JAVA_REPO}/sorting`,
  },
  {
    id: 'shellsort',
    name: 'Shellsort',
    paradigm: 'Sorting',
    best: 'O(n log n)',
    average: 'O(n^1.3)',
    worst: 'O(n²)',
    space: 'O(1)',
    props: ['In-place'],
    notes: 'Insertion sort with decreasing gaps; the cost depends on the gaps.',
    lessonUrl: '/concepts/sorting/shellsort-and-heapsort#shellsort-insertion-over-long-distances',
    codeUrl: `${JAVA_REPO}/sorting`,
  },
  {
    id: 'heapsort',
    name: 'Heapsort',
    paradigm: 'Sorting',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1)',
    props: ['In-place'],
    notes: 'Selection with a heap: guaranteed O(n log n) without extra memory.',
    lessonUrl: '/concepts/sorting/shellsort-and-heapsort#heapsort-selection-with-a-heap',
    codeUrl: `${JAVA_REPO}/sorting`,
  },
  {
    id: 'counting-sort',
    name: 'Counting Sort',
    paradigm: 'Sorting',
    best: 'O(n + k)',
    average: 'O(n + k)',
    worst: 'O(n + k)',
    space: 'O(n + k)',
    props: ['Stable'],
    notes: 'Does not compare; for keys in a range of k values. Stable with queues; to sort only numbers, k counters are enough, O(k).',
    lessonUrl: '/concepts/sorting/sorting-without-comparisons#counting-sort',
    codeUrl: `${JAVA_REPO}/sorting`,
  },
  {
    id: 'radix-sort',
    name: 'Radix Sort',
    paradigm: 'Sorting',
    best: 'O(d · n)',
    average: 'O(d · n)',
    worst: 'O(d · n)',
    space: 'O(n)',
    props: ['Stable'],
    notes: 'Does not compare; one stable pass per digit, beginning with the last one.',
    lessonUrl: '/concepts/sorting/sorting-without-comparisons#radix-sort',
    codeUrl: `${JAVA_REPO}/sorting`,
  },

  // ── Divide & Conquer ──────────────────────────────────────────────────────
  {
    id: 'binary-search',
    name: 'Binary Search',
    paradigm: 'Divide & Conquer',
    best: 'O(1)',
    average: 'O(log n)',
    worst: 'O(log n)',
    space: 'O(1)',
    props: ['In-place'],
    notes: 'Requires a sorted array; iterative uses O(1) space.',
    lessonUrl: '/concepts/divide-and-conquer/numbers-and-searches#sequential-and-binary-search',
    codeUrl: `${JAVA_REPO}/divideconquer`,
  },
  {
    id: 'vector-sum-dc',
    name: 'Vector Summation (D&C)',
    paradigm: 'Divide & Conquer',
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(log n)',
    props: [],
    notes: 'Splits array in half recursively; O(log n) call stack.',
    lessonUrl: '/concepts/divide-and-conquer/divide-and-conquer-scheme#a-first-example-three-ways-of-summing-an-array',
    codeUrl: `${JAVA_REPO}/divideconquer`,
  },
  {
    id: 'fib-recursive',
    name: 'Fibonacci (Naive Recursive)',
    paradigm: 'Divide & Conquer',
    best: 'O(2^n)',
    average: 'O(2^n)',
    worst: 'O(2^n)',
    space: 'O(n)',
    props: [],
    notes: 'The tight bound is Θ(φ^n) ⊂ O(1.62^n); exponential because the same subproblems are solved again and again.',
    lessonUrl: '/concepts/divide-and-conquer/numbers-and-searches#the-fibonacci-numbers',
    codeUrl: `${JAVA_REPO}/divideconquer`,
  },
  {
    id: 'euclid-gcd',
    name: "Euclid's GCD Algorithm",
    paradigm: 'Divide & Conquer',
    best: 'O(1)',
    average: 'O(log b)',
    worst: 'O(log b)',
    space: 'O(1)',
    props: ['In-place'],
    notes: 'Computes gcd(a, b) via repeated modulo reduction.',
    lessonUrl: '/concepts/divide-and-conquer/numbers-and-searches#euclids-algorithm',
    codeUrl: `${JAVA_REPO}/divideconquer`,
  },
  {
    id: 'hanoi',
    name: 'Towers of Hanoi',
    paradigm: 'Divide & Conquer',
    best: 'O(2^n)',
    average: 'O(2^n)',
    worst: 'O(2^n)',
    space: 'O(n)',
    props: [],
    notes: 'Minimum 2^n - 1 moves; classic subtraction recurrence T(n) = 2T(n-1) + 1.',
    lessonUrl: '/concepts/divide-and-conquer/classic-problems#the-towers-of-hanoi',
    codeUrl: `${JAVA_REPO}/divideconquer`,
  },
  {
    id: 'karatsuba',
    name: 'Karatsuba Multiplication',
    paradigm: 'Divide & Conquer',
    best: 'O(n^1.585)',
    average: 'O(n^1.585)',
    worst: 'O(n^1.585)',
    space: 'O(n)',
    props: [],
    notes: 'Multiplies n-digit integers with 3 recursive calls instead of 4.',
    lessonUrl: '/concepts/divide-and-conquer/classic-problems#multiplication-of-large-integers',
    codeUrl: `${JAVA_REPO}/divideconquer`,
  },
  {
    id: 'tennis-tournament',
    name: 'Tennis Tournament Schedule',
    paradigm: 'Divide & Conquer',
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(n²)',
    props: [],
    notes: 'Builds a round-robin schedule for n = 2^k players; optimal for output size.',
    lessonUrl: '/concepts/divide-and-conquer/classic-problems#the-tennis-tournament',
    codeUrl: `${JAVA_REPO}/divideconquer`,
  },
  {
    id: 'tromino',
    name: 'Tromino Tiling Puzzle',
    paradigm: 'Divide & Conquer',
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(n²)',
    props: [],
    notes: 'Tiles a 2^k × 2^k board (n = 2^k) minus one square in 4 quadrants.',
    lessonUrl: '/concepts/divide-and-conquer/classic-problems#the-tromino-puzzle',
    codeUrl: `${JAVA_REPO}/divideconquer`,
  },
  {
    id: 'majority-element',
    name: 'Majority Element (Sorting)',
    paradigm: 'Divide & Conquer',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(log n)',
    props: [],
    notes: 'Sorts and counts the central element, the only candidate.',
    lessonUrl: '/concepts/divide-and-conquer/majority-mode-and-median#the-majority-element',
    codeUrl: `${JAVA_REPO}/divideconquer`,
  },
  {
    id: 'mode-dc',
    name: 'Mode (Sorting / D&C)',
    paradigm: 'Divide & Conquer',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(log n)',
    props: [],
    notes: 'Improves over O(n²) brute force by sorting or partitioning.',
    lessonUrl: '/concepts/divide-and-conquer/majority-mode-and-median#the-mode',
    codeUrl: `${JAVA_REPO}/divideconquer`,
  },
  {
    id: 'quickselect',
    name: 'Quickselect / Median',
    paradigm: 'Divide & Conquer',
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n²)',
    space: 'O(log n)',
    props: ['In-place'],
    notes: 'Finds the k-th smallest element without sorting the whole array. The memory is the recursion: O(n) in the worst case, or O(1) with a loop.',
    lessonUrl: '/concepts/divide-and-conquer/majority-mode-and-median#the-median',
    codeUrl: `${JAVA_REPO}/divideconquer`,
  },
  {
    id: 'max-subarray-dc',
    name: 'Maximum Subarray (D&C)',
    paradigm: 'Divide & Conquer',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(log n)',
    props: ['Exact'],
    notes: 'Best of the left half, the right half, and the one that crosses the middle.',
    lessonUrl: '/concepts/divide-and-conquer/maximum-subarray#divide-and-conquer-on-log-n',
    codeUrl: `${JAVA_REPO}/divideconquer`,
  },
  {
    id: 'max-subarray-kadane',
    name: 'Maximum Subarray (Kadane)',
    paradigm: 'Dynamic Programming',
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    props: ['In-place', 'Exact'],
    notes: 'Keeps the best sum that ends at each position; a single pass.',
    lessonUrl: '/concepts/divide-and-conquer/maximum-subarray#a-better-question-on',
    codeUrl: `${JAVA_REPO}/divideconquer`,
  },

  // ── Greedy ────────────────────────────────────────────────────────────────
  {
    id: 'coin-change-greedy',
    name: 'Coin Change (Greedy)',
    paradigm: 'Greedy',
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    props: ['In-place'],
    notes: 'Optimal only for canonical coin systems (e.g. euros); can fail otherwise.',
    lessonUrl: '/concepts/greedy-algorithms/greedy-method#the-problem-of-the-change',
    codeUrl: `${JAVA_REPO}/greedy`,
  },
  {
    id: 'files-on-disk',
    name: 'Files on a Disk',
    paradigm: 'Greedy',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1)',
    props: ['Exact'],
    notes: 'Optimal for maximizing file count (smallest first), not for minimizing free space.',
    lessonUrl: '/concepts/greedy-algorithms/classic-problems#files-on-a-disk',
    codeUrl: `${JAVA_REPO}/greedy`,
  },
  {
    id: 'fractional-knapsack',
    name: 'Fractional Knapsack',
    paradigm: 'Greedy',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1)',
    props: ['Exact'],
    notes: 'Optimal when items can be broken; sort by value/weight ratio.',
    lessonUrl: '/concepts/greedy-algorithms/classic-problems#the-knapsack-problem',
    codeUrl: `${JAVA_REPO}/greedy`,
  },
  {
    id: 'diligent-plumber',
    name: 'Diligent Plumber Scheduling',
    paradigm: 'Greedy',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(1)',
    props: ['Exact'],
    notes: 'Shortest processing time first minimizes total waiting time.',
    lessonUrl: '/concepts/greedy-algorithms/classic-problems#the-diligent-plumber',
    codeUrl: `${JAVA_REPO}/greedy`,
  },
  {
    id: 'activity-selection',
    name: 'Activity Selection (Meeting Room)',
    paradigm: 'Greedy',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    props: ['Exact'],
    notes: 'Takes the compatible activity that ends first; the cost is that of sorting.',
    lessonUrl: '/concepts/greedy-algorithms/classic-problems#the-meeting-room',
    codeUrl: `${JAVA_REPO}/greedy`,
  },
  {
    id: 'knights-tour-warnsdorff',
    name: "Knight's Tour (Warnsdorff)",
    paradigm: 'Greedy',
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(n²)',
    props: [],
    notes: 'Always goes to the square with the fewest exits. It usually finds a tour, but it may fail.',
    lessonUrl: '/concepts/greedy-algorithms/heuristics-and-spanning-trees#the-knights-tour',
    codeUrl: `${JAVA_REPO}/greedy`,
  },
  {
    id: 'task-assignment-greedy',
    name: 'Task Assignment (Greedy)',
    paradigm: 'Greedy',
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(n)',
    props: [],
    notes: 'Fast heuristic, but does not guarantee the global minimum cost.',
    lessonUrl: '/concepts/greedy-algorithms/heuristics-and-spanning-trees#assigning-tasks-to-agents',
    codeUrl: `${JAVA_REPO}/greedy`,
  },
  {
    id: 'graph-coloring-greedy',
    name: 'Graph Coloring (Greedy)',
    paradigm: 'Greedy',
    best: 'O(n + m)',
    average: 'O(n + m)',
    worst: 'O(n²)',
    space: 'O(n)',
    props: [],
    notes: 'n nodes and m edges; O(n²) with a matrix. A valid coloring, though not always with the fewest colors.',
    lessonUrl: '/concepts/greedy-algorithms/heuristics-and-spanning-trees#graph-coloring',
    codeUrl: `${JAVA_REPO}/greedy`,
  },
  {
    id: 'prim-kruskal',
    name: 'Prim & Kruskal (MST)',
    paradigm: 'Greedy',
    best: 'O(m log n)',
    average: 'O(m log n)',
    worst: 'O(m log n)',
    space: 'O(n + m)',
    props: ['Exact'],
    notes: 'n nodes and m edges. Prim with a priority queue, or Kruskal with union-find; Prim with a matrix is O(n²).',
    lessonUrl: '/concepts/greedy-algorithms/heuristics-and-spanning-trees#minimum-spanning-trees-prim-and-kruskal',
    codeUrl: `${JAVA_REPO}/greedy`,
  },
  {
    id: 'dijkstra',
    name: 'Dijkstra (Shortest Paths)',
    paradigm: 'Greedy',
    best: 'O(m log n)',
    average: 'O(m log n)',
    worst: 'O(m log n)',
    space: 'O(n + m)',
    props: ['Exact'],
    notes: 'From one node, without negative weights; n nodes and m edges. O(n²) with an array.',
    lessonUrl: '/concepts/greedy-algorithms/shortest-paths',
    codeUrl: `${JAVA_REPO}/greedy`,
  },

  // ── Dynamic Programming ───────────────────────────────────────────────────
  {
    id: 'fib-dp',
    name: 'Fibonacci (DP Table)',
    paradigm: 'Dynamic Programming',
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(n)',
    props: [],
    notes: 'Eliminates redundant calls; space can be reduced to O(1).',
    lessonUrl: '/concepts/dynamic-programming/dynamic-programming-method#fibonacci-with-a-table',
    codeUrl: `${JAVA_REPO}/dynamic`,
  },
  {
    id: 'combinations-dp',
    name: "Binomial Coefficients (Pascal's Triangle)",
    paradigm: 'Dynamic Programming',
    best: 'O(n · k)',
    average: 'O(n · k)',
    worst: 'O(n · k)',
    space: 'O(n · k)',
    props: [],
    notes: 'Avoids exponential recursion by filling Pascal’s triangle bottom-up.',
    lessonUrl: '/concepts/dynamic-programming/classic-problems#combinations',
    codeUrl: `${JAVA_REPO}/dynamic`,
  },
  {
    id: 'knapsack-dp',
    name: '0/1 Knapsack (DP)',
    paradigm: 'Dynamic Programming',
    best: 'O(n · W)',
    average: 'O(n · W)',
    worst: 'O(n · W)',
    space: 'O(n · W)',
    props: ['Exact'],
    notes: 'Pseudo-polynomial optimal solution; space can be reduced to O(W).',
    lessonUrl: '/concepts/dynamic-programming/classic-problems#the-01-knapsack-problem',
    codeUrl: `${JAVA_REPO}/dynamic`,
  },
  {
    id: 'coin-change-dp',
    name: 'Coin Change (DP)',
    paradigm: 'Dynamic Programming',
    best: 'O(n · A)',
    average: 'O(n · A)',
    worst: 'O(n · A)',
    space: 'O(n · A)',
    props: ['Exact'],
    notes: 'Correct for any coin system, unlike greedy. Memory can be reduced to O(A).',
    lessonUrl: '/concepts/dynamic-programming/classic-problems#the-problem-of-the-change',
    codeUrl: `${JAVA_REPO}/dynamic`,
  },
  {
    id: 'river-travel-dp',
    name: 'Cheaper Travel on the River',
    paradigm: 'Dynamic Programming',
    best: 'O(n³)',
    average: 'O(n³)',
    worst: 'O(n³)',
    space: 'O(n²)',
    props: ['Exact'],
    notes: 'All-pairs minimum cost along a DAG of river piers.',
    lessonUrl: '/concepts/dynamic-programming/sequences-and-strings#cheaper-travel-on-the-river',
    codeUrl: `${JAVA_REPO}/dynamic`,
  },
  {
    id: 'lcs-dp',
    name: 'Longest Common Subsequence (LCS)',
    paradigm: 'Dynamic Programming',
    best: 'O(n · m)',
    average: 'O(n · m)',
    worst: 'O(n · m)',
    space: 'O(n · m)',
    props: ['Exact'],
    notes: '2D table over prefixes of two strings of lengths n and m.',
    lessonUrl: '/concepts/dynamic-programming/sequences-and-strings#longest-common-subsequence-lcs',
    codeUrl: `${JAVA_REPO}/dynamic`,
  },
  {
    id: 'edit-distance-dp',
    name: 'Edit Distance (Levenshtein)',
    paradigm: 'Dynamic Programming',
    best: 'O(n · m)',
    average: 'O(n · m)',
    worst: 'O(n · m)',
    space: 'O(n · m)',
    props: ['Exact'],
    notes: 'Minimum insertions, deletions, and substitutions between two strings.',
    lessonUrl: '/concepts/dynamic-programming/sequences-and-strings#edit-distance',
    codeUrl: `${JAVA_REPO}/dynamic`,
  },
  {
    id: 'bellman-ford',
    name: 'Bellman-Ford (Shortest Paths)',
    paradigm: 'Dynamic Programming',
    best: 'O(m)',
    average: 'O(n · m)',
    worst: 'O(n · m)',
    space: 'O(n)',
    props: ['Exact'],
    notes: 'From one node, with negative weights; detects the negative cycles that can be reached from it.',
    lessonUrl: '/concepts/dynamic-programming/shortest-paths#bellman-ford-with-at-most-k-edges',
    codeUrl: `${JAVA_REPO}/dynamic`,
  },
  {
    id: 'floyd-warshall',
    name: 'Floyd-Warshall (All Pairs)',
    paradigm: 'Dynamic Programming',
    best: 'O(n³)',
    average: 'O(n³)',
    worst: 'O(n³)',
    space: 'O(n²)',
    props: ['Exact'],
    notes: 'Shortest paths between all the pairs of nodes, if there are no negative cycles.',
    lessonUrl: '/concepts/dynamic-programming/shortest-paths#floyd-warshall-all-the-pairs',
    codeUrl: `${JAVA_REPO}/dynamic`,
  },
  {
    id: 'matrix-chain',
    name: 'Matrix Chain Multiplication',
    paradigm: 'Dynamic Programming',
    best: 'O(n³)',
    average: 'O(n³)',
    worst: 'O(n³)',
    space: 'O(n²)',
    props: ['Exact'],
    notes: 'Subproblems: intervals, by lengths. n is the number of matrices.',
    lessonUrl: '/concepts/dynamic-programming/intervals-subsets-and-trees#intervals-multiplying-matrices',
    codeUrl: `${JAVA_REPO}/dynamic`,
  },
  {
    id: 'held-karp',
    name: 'Traveling Salesman (Held–Karp)',
    paradigm: 'Dynamic Programming',
    best: 'O(2^n · n²)',
    average: 'O(2^n · n²)',
    worst: 'O(2^n · n²)',
    space: 'O(2^n · n)',
    props: ['Exact'],
    notes: 'Subproblems: which cities have been visited, and where we are. Up to about 20 cities.',
    lessonUrl: '/concepts/dynamic-programming/intervals-subsets-and-trees#subsets-the-traveling-salesman',
    codeUrl: `${JAVA_REPO}/dynamic`,
  },

  // ── Backtracking ──────────────────────────────────────────────────────────
  {
    id: 'permutations-bt',
    name: 'Permutations Generation',
    paradigm: 'Backtracking',
    best: 'O(n!)',
    average: 'O(n!)',
    worst: 'O(n!)',
    space: 'O(n)',
    props: [],
    notes: 'Explores all n! orderings using a state vector and visited flags.',
    lessonUrl: '/concepts/backtracking/classic-problems#permutations',
    codeUrl: `${JAVA_REPO}/backtracking`,
  },
  {
    id: 'subset-sum',
    name: 'Subset Sum (Backtracking)',
    paradigm: 'Backtracking',
    best: 'O(n)',
    average: 'O(2^n)',
    worst: 'O(2^n)',
    space: 'O(n)',
    props: [],
    notes: 'Prunes branches when current sum exceeds target or remaining sum is insufficient.',
    lessonUrl: '/concepts/backtracking/classic-problems#subset-sum',
    codeUrl: `${JAVA_REPO}/backtracking`,
  },
  {
    id: 'n-queens',
    name: 'N-Queens (Backtracking)',
    paradigm: 'Backtracking',
    best: 'O(n!)',
    average: 'O(n!)',
    worst: 'O(n!)',
    space: 'O(n)',
    props: [],
    notes: 'Prunes invalid row/diagonal placements in O(1) per step.',
    lessonUrl: '/concepts/backtracking/classic-problems#n-queens',
    codeUrl: `${JAVA_REPO}/backtracking`,
  },
  {
    id: 'knights-tour-bt',
    name: "Knight's Tour (Backtracking)",
    paradigm: 'Backtracking',
    best: 'O(8^(n²))',
    average: 'O(8^(n²))',
    worst: 'O(8^(n²))',
    space: 'O(n²)',
    props: [],
    notes: 'Finds one or all tours; Warnsdorff ordering dramatically speeds up first solution.',
    lessonUrl: '/concepts/backtracking/tours-assignments-and-sudoku#knights-tour',
    codeUrl: `${JAVA_REPO}/backtracking`,
  },
  {
    id: 'graph-coloring-bt',
    name: 'Graph Coloring (Backtracking)',
    paradigm: 'Backtracking',
    best: 'O(n)',
    average: 'O(n · c^n)',
    worst: 'O(n · c^n)',
    space: 'O(n)',
    props: ['Exact'],
    notes: 'n nodes and c colors. Finds a coloring with c colors, or proves that there is none.',
    lessonUrl: '/concepts/backtracking/tours-assignments-and-sudoku#graph-coloring',
    codeUrl: `${JAVA_REPO}/backtracking`,
  },
  {
    id: 'task-assignment-bt',
    name: 'Task Assignment (Backtracking)',
    paradigm: 'Backtracking',
    best: 'O(n!)',
    average: 'O(n!)',
    worst: 'O(n!)',
    space: 'O(n)',
    props: ['Exact'],
    notes: 'Exact, with pruning. For large cases, the Hungarian algorithm (not in the course) does it in O(n³).',
    lessonUrl: '/concepts/backtracking/tours-assignments-and-sudoku#task-assignment',
    codeUrl: `${JAVA_REPO}/backtracking`,
  },
  {
    id: 'sudoku-bt',
    name: 'Sudoku Solver (Backtracking)',
    paradigm: 'Backtracking',
    best: 'O(9^k)',
    average: 'O(9^k)',
    worst: 'O(9^k)',
    space: 'O(k)',
    props: [],
    notes: 'k empty cells; row/column/box constraints prune almost all invalid branches.',
    lessonUrl: '/concepts/backtracking/tours-assignments-and-sudoku#sudoku',
    codeUrl: `${JAVA_REPO}/backtracking`,
  },
  {
    id: 'minimax',
    name: 'Minimax',
    paradigm: 'Backtracking',
    best: 'O(b^d)',
    average: 'O(b^d)',
    worst: 'O(b^d)',
    space: 'O(d)',
    props: ['Exact'],
    notes: 'b moves per position, d moves ahead. The best result against a perfect rival.',
    lessonUrl: '/concepts/backtracking/games-and-minimax',
    codeUrl: `${JAVA_REPO}/backtracking`,
  },
  {
    id: 'alpha-beta',
    name: 'Alpha-Beta Pruning',
    paradigm: 'Backtracking',
    best: 'O(b^(d/2))',
    average: 'O(b^d)',
    worst: 'O(b^d)',
    space: 'O(d)',
    props: ['Exact'],
    notes: 'The same result as minimax. The best case needs the best moves first; without a model of the order, the average repeats the worst case.',
    lessonUrl: '/concepts/backtracking/games-and-minimax#alpha-beta-pruning',
    codeUrl: `${JAVA_REPO}/backtracking`,
  },

  // ── Branch and Bound ──────────────────────────────────────────────────────
  {
    id: 'task-assignment-bnb',
    name: 'Task Assignment (B&B)',
    paradigm: 'Branch & Bound',
    best: 'O(n²)',
    average: 'O(n!)',
    worst: 'O(n!)',
    space: 'O(n!)',
    props: ['Exact'],
    notes: 'Best-first; bound: cost so far + minimum of each free column. For large cases, the Hungarian algorithm does it in O(n³).',
    lessonUrl: '/concepts/branch-and-bound/classic-problems#task-assignment',
    codeUrl: `${JAVA_REPO}/branchandbound`,
  },
  {
    id: 'knapsack-bnb',
    name: '0/1 Knapsack (B&B)',
    paradigm: 'Branch & Bound',
    best: 'O(n log n)',
    average: 'O(2^n)',
    worst: 'O(2^n)',
    space: 'O(2^n)',
    props: ['Exact'],
    notes: 'Uses fractional-knapsack upper bound to prune non-promising subtrees.',
    lessonUrl: '/concepts/branch-and-bound/classic-problems#01-knapsack',
    codeUrl: `${JAVA_REPO}/branchandbound`,
  },
  {
    id: 'sliding-puzzles-bnb',
    name: '8/15-Puzzle (B&B / A*)',
    paradigm: 'Branch & Bound',
    best: 'O(d)',
    average: 'O(b^d)',
    worst: 'O(b^d)',
    space: 'O(b^d)',
    props: ['Exact'],
    notes: 'Manhattan distance: it never overestimates, and it is consistent, so no state has to be opened twice. d moves, b options in each one.',
    lessonUrl: '/concepts/branch-and-bound/classic-problems#sliding-puzzles',
    codeUrl: `${JAVA_REPO}/branchandbound`,
  },
  {
    id: 'tsp-bnb',
    name: 'Traveling Salesman (B&B)',
    paradigm: 'Branch & Bound',
    best: 'O(n²)',
    average: 'O(n!)',
    worst: 'O(n!)',
    space: 'O(n!)',
    props: ['Exact'],
    notes: 'Priority-queue search guided by lower-bound cost estimates.',
    lessonUrl: '/concepts/branch-and-bound/classic-problems#the-traveling-salesman',
    codeUrl: `${JAVA_REPO}/branchandbound`,
  },

  // ── Parallel Algorithms ───────────────────────────────────────────────────
  {
    id: 'parallel-sum',
    name: 'Parallel Array Sum (Fork/Join)',
    paradigm: 'Parallel',
    best: 'O(n / p + log n)',
    average: 'O(n / p + log n)',
    worst: 'O(n / p + log n)',
    space: 'O(log n)',
    props: [],
    notes: 'Work W(n) = O(n), Span D(n) = O(log n) using sequential threshold.',
    lessonUrl: '/concepts/parallel-algorithms/fork-join-framework#example-2-summing-the-elements-of-an-array',
    codeUrl: `${JAVA_REPO}/parallel`,
  },
  {
    id: 'parallel-quicksort',
    name: 'Parallel Quicksort (Fork/Join)',
    paradigm: 'Parallel',
    best: 'O((n log n) / p + n)',
    average: 'O((n log n) / p + n)',
    worst: 'O(n²)',
    space: 'O(log n)',
    props: ['In-place'],
    notes: 'Forks subarray sorting above threshold; span limited by sequential partition.',
    lessonUrl: '/concepts/parallel-algorithms/fork-join-framework#example-5-parallel-quicksort',
    codeUrl: `${JAVA_REPO}/parallel`,
  },

  // ── Chapters 14 to 17 ─────────────────────────────────────────────────────
  {
    id: 'external-sort',
    name: 'External Sorting',
    paradigm: 'Large Data',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(M)',
    props: ['Exact'],
    notes: 'Memory for M elements. Each element is read and written twice: creating the runs, and merging them.',
    lessonUrl: '/concepts/large-data-and-online-decisions/data-that-does-not-fit#sorting-a-file-that-does-not-fit',
    codeUrl: `${JAVA_REPO}/largedata`,
  },
  {
    id: 'reservoir',
    name: 'Reservoir Sampling',
    paradigm: 'Large Data',
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(k)',
    props: [],
    notes: 'A fair sample of k elements, seeing each one once.',
    lessonUrl: '/concepts/large-data-and-online-decisions/data-that-passes-once#a-fair-sample',
    codeUrl: `${JAVA_REPO}/largedata`,
  },
  {
    id: 'misra-gries',
    name: 'Frequent Elements (Misra–Gries)',
    paradigm: 'Large Data',
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(k)',
    props: [],
    notes: 'Candidates to appear more than n/k times. Each subtraction is paid for by the previous additions.',
    lessonUrl: '/concepts/large-data-and-online-decisions/data-that-passes-once#the-most-frequent-ones',
    codeUrl: `${JAVA_REPO}/largedata`,
  },
  {
    id: 'bloom',
    name: 'Bloom Filter (add or ask)',
    paradigm: 'Large Data',
    best: 'O(1)',
    average: 'O(k)',
    worst: 'O(k)',
    space: 'O(n)',
    props: [],
    notes: 'k hash functions. A “no” is certain; a “yes” is wrong about 1% of the time with 10 bits per element.',
    lessonUrl: '/concepts/large-data-and-online-decisions/data-that-passes-once#bloom-filters-remembering-without-storing',
    codeUrl: `${JAVA_REPO}/largedata`,
  },
  {
    id: 'lru',
    name: 'LRU Cache (each request)',
    paradigm: 'Large Data',
    best: 'O(1)',
    average: 'O(1)',
    worst: 'O(n)',
    space: 'O(n)',
    props: [],
    notes: 'A hash table and a linked list. The worst case is that of the hash table.',
    lessonUrl: '/concepts/large-data-and-online-decisions/deciding-without-the-future#an-lru-cache-in-constant-time',
    codeUrl: `${JAVA_REPO}/largedata`,
  },
  {
    id: 'avl',
    name: 'AVL Tree (search, add, remove)',
    paradigm: 'Advanced Structures',
    best: 'O(1)',
    average: 'O(log n)',
    worst: 'O(log n)',
    space: 'O(n)',
    props: [],
    notes: 'Height of at most about 1.44 log₂ n, kept with rotations. The best case is finding the value at the root.',
    lessonUrl: '/concepts/advanced-data-structures/balanced-trees',
    codeUrl: `${JAVA_REPO}/datastructures/trees`,
  },
  {
    id: 'b-tree',
    name: 'B-Tree (search, add, remove)',
    paradigm: 'Advanced Structures',
    best: 'O(1)',
    average: 'O(log n)',
    worst: 'O(log n)',
    space: 'O(n)',
    props: [],
    notes: 'On a disk, what matters is the number of pages: about log n in base M, with M keys per node.',
    lessonUrl: '/concepts/advanced-data-structures/b-trees-and-indexes',
    codeUrl: `${JAVA_REPO}/datastructures/trees`,
  },
  {
    id: 'fenwick',
    name: 'Fenwick Tree (change or sum)',
    paradigm: 'Advanced Structures',
    best: 'O(1)',
    average: 'O(log n)',
    worst: 'O(log n)',
    space: 'O(n)',
    props: [],
    notes: 'Sums of ranges of data that changes.',
    lessonUrl: '/concepts/advanced-data-structures/fenwick-and-segment-trees#the-fenwick-tree',
    codeUrl: `${JAVA_REPO}/datastructures/trees`,
  },
  {
    id: 'segment-tree',
    name: 'Segment Tree (change or ask)',
    paradigm: 'Advanced Structures',
    best: 'O(log n)',
    average: 'O(log n)',
    worst: 'O(log n)',
    space: 'O(n)',
    props: [],
    notes: 'Any operation that can be grouped: minimum, maximum, sum… Preparing it costs O(n).',
    lessonUrl: '/concepts/advanced-data-structures/fenwick-and-segment-trees#the-segment-tree',
    codeUrl: `${JAVA_REPO}/datastructures/trees`,
  },
  {
    id: 'trie',
    name: 'Trie (search or add)',
    paradigm: 'Advanced Structures',
    best: 'O(1)',
    average: 'O(L)',
    worst: 'O(L)',
    space: 'O(n · L)',
    props: [],
    notes: 'L is the length of the word, and n, how many words there are. The best case is failing at the first letter.',
    lessonUrl: '/concepts/advanced-data-structures/tries',
    codeUrl: `${JAVA_REPO}/datastructures/trees`,
  },
  {
    id: 'scc',
    name: 'Strongly Connected Components',
    paradigm: 'Graphs, Text & Geometry',
    best: 'O(n + m)',
    average: 'O(n + m)',
    worst: 'O(n + m)',
    space: 'O(n + m)',
    props: ['Exact'],
    notes: 'Kosaraju: two depth-first searches, for n nodes and m edges.',
    lessonUrl: '/concepts/graphs-text-and-geometry/strongly-connected-components',
    codeUrl: `${JAVA_REPO}/datastructures/graphs`,
  },
  {
    id: 'max-flow',
    name: 'Maximum Flow (Edmonds–Karp)',
    paradigm: 'Graphs, Text & Geometry',
    best: 'O(n + m)',
    average: 'O(n · m²)',
    worst: 'O(n · m²)',
    space: 'O(n + m)',
    props: ['Exact'],
    notes: 'With adjacency lists. Augmenting paths with the fewest edges. The minimum cut proves the result.',
    lessonUrl: '/concepts/graphs-text-and-geometry/maximum-flow',
    codeUrl: `${JAVA_REPO}/datastructures/graphs`,
  },
  {
    id: 'matching',
    name: 'Bipartite Matching',
    paradigm: 'Graphs, Text & Geometry',
    best: 'O(n + m)',
    average: 'O(n · m)',
    worst: 'O(n · m)',
    space: 'O(n + m)',
    props: ['Exact'],
    notes: 'n people and m pairs of person and task. Asks whoever has the task to look for another one.',
    lessonUrl: '/concepts/graphs-text-and-geometry/maximum-flow#matching-who-does-what',
    codeUrl: `${JAVA_REPO}/datastructures/graphs`,
  },
  {
    id: 'kmp',
    name: 'Knuth–Morris–Pratt',
    paradigm: 'Graphs, Text & Geometry',
    best: 'O(n + m)',
    average: 'O(n + m)',
    worst: 'O(n + m)',
    space: 'O(m)',
    props: ['Exact'],
    notes: 'Pattern of length m in a text of length n, which is never read again.',
    lessonUrl: '/concepts/graphs-text-and-geometry/searching-in-text#knuthmorrispratt',
    codeUrl: `${JAVA_REPO}/strings`,
  },
  {
    id: 'rabin-karp',
    name: 'Rabin–Karp',
    paradigm: 'Graphs, Text & Geometry',
    best: 'O(n + m)',
    average: 'O(n + m)',
    worst: 'O(n · m)',
    space: 'O(1)',
    props: ['Exact'],
    notes: 'A hash that is updated. Very good for many patterns of the same length.',
    lessonUrl: '/concepts/graphs-text-and-geometry/searching-in-text#rabinkarp-comparing-numbers',
    codeUrl: `${JAVA_REPO}/strings`,
  },
  {
    id: 'convex-hull',
    name: 'Convex Hull (Andrew)',
    paradigm: 'Graphs, Text & Geometry',
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    space: 'O(n)',
    props: ['Exact'],
    notes: 'Sort the points, and keep a stack of corners.',
    lessonUrl: '/concepts/graphs-text-and-geometry/points-in-the-plane#the-convex-hull',
    codeUrl: `${JAVA_REPO}/geometry`,
  },
  {
    id: 'closest-pair',
    name: 'Closest Pair of Points',
    paradigm: 'Graphs, Text & Geometry',
    best: 'O(n log n)',
    average: 'O(n log² n)',
    worst: 'O(n log² n)',
    space: 'O(n)',
    props: ['Exact'],
    notes: 'The simple version, which sorts the strip. Merging instead of sorting, O(n log n).',
    lessonUrl: '/concepts/graphs-text-and-geometry/points-in-the-plane#the-closest-pair',
    codeUrl: `${JAVA_REPO}/geometry`,
  },
  {
    id: 'shuffle',
    name: 'Fisher–Yates Shuffle',
    paradigm: 'Randomness & Approximation',
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    space: 'O(1)',
    props: ['In-place'],
    notes: 'All the orders have the same probability.',
    lessonUrl: '/concepts/randomness-and-approximation/randomized-algorithms#shuffling-well',
    codeUrl: `${JAVA_REPO}/randomized`,
  },
  {
    id: 'miller-rabin',
    name: 'Miller–Rabin',
    paradigm: 'Randomness & Approximation',
    best: 'O(log n)',
    average: 'O(k log n)',
    worst: 'O(k log n)',
    space: 'O(1)',
    props: [],
    notes: 'Multiplications for k rounds. “Not prime” is certain; “prime”, wrong with a probability of at most 1/4^k.',
    lessonUrl: '/concepts/randomness-and-approximation/randomized-algorithms#millerrabin',
    codeUrl: `${JAVA_REPO}/randomized`,
  },
  {
    id: 'load-balancing',
    name: 'Sharing Work (greedy)',
    paradigm: 'Randomness & Approximation',
    best: 'O(n log m)',
    average: 'O(n log m)',
    worst: 'O(n log m)',
    space: 'O(m)',
    props: [],
    notes: 'n tasks and m machines, with a heap. At most twice the best; 4/3 if the tasks are sorted.',
    lessonUrl: '/concepts/randomness-and-approximation/approximation-algorithms#sharing-the-work',
    codeUrl: `${JAVA_REPO}/approximation`,
  },
  {
    id: 'tour-from-tree',
    name: 'Traveling Salesman (from the tree)',
    paradigm: 'Randomness & Approximation',
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    space: 'O(n)',
    props: [],
    notes: 'At most twice the best, if going straight is never longer than making a detour.',
    lessonUrl: '/concepts/randomness-and-approximation/approximation-algorithms#the-traveling-salesman-with-a-tree',
    codeUrl: `${JAVA_REPO}/approximation`,
  },
  {
    id: 'two-opt',
    name: '2-opt (each round)',
    paradigm: 'Randomness & Approximation',
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n³)',
    space: 'O(1)',
    props: ['In-place'],
    notes: 'Looks at every pair of edges, and reverses a section when it improves. No guarantee, but usually good.',
    lessonUrl: '/concepts/randomness-and-approximation/local-search#2-opt-removing-the-crossings-of-a-route',
    codeUrl: `${JAVA_REPO}/approximation`,
  },
];

const PARADIGMS = [
  'All',
  'Brute Force',
  'Searching',
  'Sorting',
  'Divide & Conquer',
  'Greedy',
  'Dynamic Programming',
  'Backtracking',
  'Branch & Bound',
  'Parallel',
  'Large Data',
  'Advanced Structures',
  'Graphs, Text & Geometry',
  'Randomness & Approximation',
];

const PROPERTY_FILTERS = ['All', 'Stable', 'In-place', 'Exact'];

function complexityTier(expr) {
  const s = expr.toLowerCase();
  if (s.includes('2^n') || s.includes('n!') || s.includes('^k') || s.includes('^v') || s.includes('8^(') || s.includes('b^')) {
    return styles.tierExp;
  }
  if (s.includes('n²') || s.includes('n³') || s.includes('^2') || s.includes('n · m') || s.includes('n · w') || s.includes('n · a') || s.includes('n · k') || s.includes('m²') || s.includes('^1.')) {
    return styles.tierSlow;
  }
  if (s.includes('log n') && !s.includes('n log n') && !s.includes('m log n')) return styles.tierFast;
  if (s === 'o(l)' || s === 'o(k)' || s === 'o(d)') return styles.tierFast;
  if (s === 'o(1)' || s.includes('log b') || s.includes('o(d)') || s.includes('n + k') || s.includes('d(n + k)')) {
    return styles.tierFast;
  }
  return styles.tierMedium;
}

function complexityRank(expr) {
  const s = expr.toLowerCase();
  if (s === 'o(1)') return 1;
  if (s === 'o(l)') return 4;
  if (s.includes('m²')) return 10.7;
  if (s.includes('n log m')) return 5.8;
  if (s.includes('n log²')) return 6.5;
  if (s.includes('b^(d')) return 12.5;
  if (s === 'o(d)' || s.includes('log b') || (s.includes('log n') && !s.includes('n log n') && !s.includes('m log n') && !s.includes('/ p'))) return 2;
  if (s.includes('n / p')) return 3;
  if (s === 'o(n)' || s === 'o(k)' || s === 'o(m)') return 4;
  if (s.includes('n + k') || s.includes('n + m') || s === 'o(a)') return 5;
  if (s.includes('d · n')) return 5.5;
  if (s.includes('n log n') || s.includes('m log n')) return 6;
  if (s.includes('^1.3')) return 7;
  if (s.includes('^1.585')) return 8;
  if (s.includes('n²')) return 9;
  if (s.includes('n · m') || s.includes('n · w') || s.includes('n · a') || s.includes('n · k')) return 10;
  if (s.includes('n³')) return 10.5;
  if (s.includes('2^n · n')) return 12;
  if (s.includes('2^n')) return 11;
  if (s.includes('^d') || s.includes('c^n') || s.includes('^k')) return 13;
  if (s.includes('8^(')) return 14;
  if (s.includes('n!')) return 15;
  return 99;
}

export default function CheatSheetPage() {
  const [query, setQuery] = useState('');
  const [paradigm, setParadigm] = useState('All');
  const [propFilter, setPropFilter] = useState('All');
  const [sortBy, setSortBy] = useState({key: null, dir: 'asc'});
  const [selectedIds, setSelectedIds] = useState([]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = ALGORITHMS.filter((alg) => {
      if (paradigm !== 'All' && alg.paradigm !== paradigm) return false;
      if (propFilter !== 'All' && !alg.props.includes(propFilter)) return false;
      if (!q) return true;
      return (
        alg.name.toLowerCase().includes(q) ||
        alg.paradigm.toLowerCase().includes(q) ||
        alg.notes.toLowerCase().includes(q) ||
        alg.props.some((p) => p.toLowerCase().includes(q))
      );
    });

    if (!sortBy.key) return list;

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortBy.key === 'name') {
        cmp = a.name.localeCompare(b.name);
      } else {
        cmp = complexityRank(a[sortBy.key]) - complexityRank(b[sortBy.key]);
        if (cmp === 0) cmp = a.name.localeCompare(b.name);
      }
      return sortBy.dir === 'asc' ? cmp : -cmp;
    });
  }, [query, paradigm, propFilter, sortBy]);

  const selectedAlgorithms = useMemo(
    () => ALGORITHMS.filter((alg) => selectedIds.includes(alg.id)),
    [selectedIds],
  );

  function toggleSelect(id) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      trackEvent('cheat_sheet_compare', {algorithm: id}, '/cheat-sheet');
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }

  function cycleSort(key) {
    setSortBy((prev) => {
      if (prev.key !== key) return {key, dir: 'asc'};
      if (prev.dir === 'asc') return {key, dir: 'desc'};
      return {key: null, dir: 'asc'};
    });
  }

  function sortIndicator(key) {
    if (sortBy.key !== key) return '↕';
    return sortBy.dir === 'asc' ? '↑' : '↓';
  }

  function ariaSort(key) {
    if (sortBy.key !== key) return 'none';
    return sortBy.dir === 'asc' ? 'ascending' : 'descending';
  }

  return (
    <Layout
      title="Big-O Cheat Sheet"
      description="Interactive complexity comparison table for the algorithms covered in the course">
      <main className={styles.container}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Quick Reference</p>
          <h1 className={styles.title}>Big-O Complexity Cheat Sheet</h1>
          <p className={styles.subtitle}>
            Filter by paradigm or property, sort by complexity, and select up to 3 algorithms to
            compare their time and space complexities side by side. <em>Stable</em>: keeps the order
            of equal elements. <em>In-place</em>: needs almost no extra memory. <em>Exact</em>:
            in a problem that looks for the best solution, it always finds it. It does not mean that no
            faster algorithm exists: brute force is also exact. Best, average and worst
            describe the versions of the lessons; when nothing is known about the average, the table
            repeats the worst case.
          </p>
        </header>

        <section className={styles.controls} aria-label="Filters">
          <div className={styles.searchRow}>
            <input
              type="search"
              className={styles.searchInput}
              placeholder="Search algorithms, e.g. Quicksort, stable, DP..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search algorithms"
            />
            <span className={styles.resultCount} aria-live="polite">
              Showing <strong>{filtered.length}</strong> of {ALGORITHMS.length} algorithms
            </span>
          </div>

          <div className={styles.filters} role="group" aria-label="Filter by paradigm">
            {PARADIGMS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setParadigm(p);
                  trackEvent('cheat_sheet_filter', {paradigm: p}, '/cheat-sheet');
                }}
                className={clsx(styles.filterBtn, paradigm === p && styles.filterBtnActive)}
                aria-pressed={paradigm === p}>
                {p}
              </button>
            ))}
          </div>

          <div className={styles.propertyRow} role="group" aria-label="Filter by property">
            <span className={styles.propertyLabel}>Properties:</span>
            {PROPERTY_FILTERS.map((prop) => (
              <button
                key={prop}
                type="button"
                onClick={() => {
                  setPropFilter(prop);
                  trackEvent('cheat_sheet_filter', {property: prop}, '/cheat-sheet');
                }}
                className={clsx(styles.filterBtn, propFilter === prop && styles.filterBtnActive)}
                aria-pressed={propFilter === prop}>
                {prop}
              </button>
            ))}
          </div>
        </section>

        {selectedAlgorithms.length > 0 && (
          <section className={styles.comparePanel} aria-label="Side-by-side comparison">
            <div className={styles.compareHeader}>
              <h2 className={styles.compareTitle}>
                Comparing {selectedAlgorithms.length} {selectedAlgorithms.length === 1 ? 'algorithm' : 'algorithms'} (max 3)
              </h2>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className={styles.clearCompareBtn}>
                Clear selection
              </button>
            </div>
            <div className={styles.compareGrid}>
              {selectedAlgorithms.map((alg) => (
                <article key={alg.id} className={styles.compareCard}>
                  <div className={styles.compareCardHeader}>
                    <h3 className={styles.compareCardTitle}>{alg.name}</h3>
                    <button
                      type="button"
                      onClick={() => toggleSelect(alg.id)}
                      className={styles.removeBtn}
                      aria-label={`Remove ${alg.name} from comparison`}>
                      ×
                    </button>
                  </div>
                  <dl className={styles.compareMeta}>
                    <dt>Paradigm</dt>
                    <dd>{alg.paradigm}</dd>
                    <dt>Best</dt>
                    <dd><span className={clsx(styles.badge, complexityTier(alg.best))}>{alg.best}</span></dd>
                    <dt>Average</dt>
                    <dd><span className={clsx(styles.badge, complexityTier(alg.average))}>{alg.average}</span></dd>
                    <dt>Worst</dt>
                    <dd><span className={clsx(styles.badge, complexityTier(alg.worst))}>{alg.worst}</span></dd>
                    <dt>Space</dt>
                    <dd><span className={clsx(styles.badge, complexityTier(alg.space))}>{alg.space}</span></dd>
                  </dl>
                </article>
              ))}
            </div>
          </section>
        )}

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Compare</th>
                <th scope="col" aria-sort={ariaSort('name')}>
                  <button type="button" className={styles.sortBtn} onClick={() => cycleSort('name')}>
                    Algorithm <span aria-hidden="true">{sortIndicator('name')}</span>
                  </button>
                </th>
                <th scope="col">Paradigm</th>
                <th scope="col" aria-sort={ariaSort('best')}>
                  <button type="button" className={styles.sortBtn} onClick={() => cycleSort('best')}>
                    Best <span aria-hidden="true">{sortIndicator('best')}</span>
                  </button>
                </th>
                <th scope="col" aria-sort={ariaSort('average')}>
                  <button type="button" className={styles.sortBtn} onClick={() => cycleSort('average')}>
                    Average <span aria-hidden="true">{sortIndicator('average')}</span>
                  </button>
                </th>
                <th scope="col" aria-sort={ariaSort('worst')}>
                  <button type="button" className={styles.sortBtn} onClick={() => cycleSort('worst')}>
                    Worst <span aria-hidden="true">{sortIndicator('worst')}</span>
                  </button>
                </th>
                <th scope="col" aria-sort={ariaSort('space')}>
                  <button type="button" className={styles.sortBtn} onClick={() => cycleSort('space')}>
                    Space <span aria-hidden="true">{sortIndicator('space')}</span>
                  </button>
                </th>
                <th scope="col">Resources</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className={styles.emptyState}>
                    No algorithms match your current search or filter.
                  </td>
                </tr>
              ) : (
                filtered.map((alg) => {
                  const isSelected = selectedIds.includes(alg.id);
                  return (
                    <tr key={alg.id} className={isSelected ? styles.rowSelected : undefined}>
                      <td>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(alg.id)}
                          aria-label={`Compare ${alg.name}`}
                        />
                      </td>
                      <td>
                        <span className={styles.algName}>{alg.name}</span>
                        <span className={styles.algNotes}>{alg.notes}</span>
                        {alg.props.length > 0 && (
                          <div className={styles.propTags}>
                            {alg.props.map((p) => (
                              <span key={p} className={styles.propTag}>{p}</span>
                            ))}
                          </div>
                        )}
                      </td>
                      <td>
                        <span className={styles.paradigmTag}>{alg.paradigm}</span>
                      </td>
                      <td>
                        <span className={clsx(styles.badge, complexityTier(alg.best))}>{alg.best}</span>
                      </td>
                      <td>
                        <span className={clsx(styles.badge, complexityTier(alg.average))}>{alg.average}</span>
                      </td>
                      <td>
                        <span className={clsx(styles.badge, complexityTier(alg.worst))}>{alg.worst}</span>
                      </td>
                      <td>
                        <span className={clsx(styles.badge, complexityTier(alg.space))}>{alg.space}</span>
                      </td>
                      <td>
                        <div className={styles.linksCell}>
                          <Link to={alg.lessonUrl}>Lesson →</Link>
                          <a href={alg.codeUrl} target="_blank" rel="noopener noreferrer">
                            Java code ↗
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </main>
    </Layout>
  );
}
