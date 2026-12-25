import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import {usePluginData} from '@docusaurus/useGlobalData';
import Layout from '@theme/Layout';
import styles from './index.module.css';
import Icon from '@site/src/components/Icon';
import {isLessonUrl,normalizePermalink, useStudyProgress} from '@site/src/utils/studyProgress';

const CHAPTERS = [
  {
    accentClass: styles.accentTeal,
    icon: <Icon name="layers" size={30} />,
    eyebrow: 'Part 0 · Chapter 1',
    title: 'First Steps',
    topics: [
      { label: "Reading code", to: '/concepts/first-steps/reading-code' },
      { label: "Recursion", to: '/concepts/first-steps/recursion' },
      { label: "Arrays and lists", to: '/concepts/first-steps/arrays-and-linked-lists' },
      { label: "Stacks and queues", to: '/concepts/first-steps/stacks-and-queues' },
      { label: "Hash tables", to: '/concepts/first-steps/hash-tables' },
      { label: "Summary", to: '/concepts/first-steps/summary' },
      { label: "Exercises", to: '/concepts/first-steps/exercises' },
      { label: "References", to: '/concepts/first-steps/references' },
    ],
    cta: '5 lessons and exercises',
    to: '/concepts/first-steps',
  },
  {
    accentClass: styles.accentTeal,
    icon: <Icon name="tree" size={30} />,
    eyebrow: 'Part 0 · Chapter 2',
    title: 'Trees and Graphs',
    topics: [
      { label: "Trees", to: '/concepts/trees-and-graphs/trees' },
      { label: "Heaps", to: '/concepts/trees-and-graphs/heaps' },
      { label: "Graphs", to: '/concepts/trees-and-graphs/graphs' },
      { label: "Topological order", to: '/concepts/trees-and-graphs/topological-order' },
      { label: "Union-find", to: '/concepts/trees-and-graphs/disjoint-sets' },
      { label: "Choosing a structure", to: '/concepts/trees-and-graphs/choosing-a-structure' },
      { label: "Which graph algorithm?", to: '/concepts/trees-and-graphs/choosing-a-structure#which-graph-algorithm-do-i-need' },
      { label: "Summary", to: '/concepts/trees-and-graphs/summary' },
      { label: "Exercises", to: '/concepts/trees-and-graphs/exercises' },
      { label: "References", to: '/concepts/trees-and-graphs/references' },
    ],
    cta: '6 lessons and exercises',
    to: '/concepts/trees-and-graphs',
  },
  {
    accentClass: styles.accentPurple,
    icon: <Icon name="bulb" size={30} />,
    eyebrow: 'Part I · Chapter 3',
    title: 'Principles of Algorithmics',
    topics: [
      { label: "Algorithmic thinking", to: '/concepts/principles-of-algorithmics/algorithmic-thinking' },
      { label: "Good solutions", to: '/concepts/principles-of-algorithmics/problems-and-good-solutions' },
      { label: "Pairwise product", to: '/concepts/principles-of-algorithmics/case-study-pairwise' },
      { label: "Data structures in Java", to: '/concepts/principles-of-algorithmics/data-structures' },
      { label: "Summary", to: '/concepts/principles-of-algorithmics/summary' },
      { label: "Exercises", to: '/concepts/principles-of-algorithmics/exercises' },
      { label: "Proofs", to: '/concepts/principles-of-algorithmics/proofs' },
      { label: "References", to: '/concepts/principles-of-algorithmics/references' },
    ],
    cta: '3 lessons and exercises',
    to: '/concepts/principles-of-algorithmics',
  },
  {
    accentClass: styles.accentPurple,
    icon: <Icon name="gauge" size={30} />,
    eyebrow: 'Part I · Chapter 4',
    title: 'Analysis of Algorithms',
    topics: [
      { label: "Measuring efficiency", to: '/concepts/analysis-of-algorithms/measuring-efficiency' },
      { label: "Complexity analysis", to: '/concepts/analysis-of-algorithms/complexity-analysis' },
      { label: "Big O", to: '/concepts/analysis-of-algorithms/asymptotic-notation' },
      { label: "Growth rates", to: '/concepts/analysis-of-algorithms/growth-rates' },
      { label: "Loops", to: '/concepts/analysis-of-algorithms/complexity-of-loops' },
      { label: "Searching", to: '/concepts/analysis-of-algorithms/searching-case-studies' },
      { label: "Amortized cost", to: '/concepts/analysis-of-algorithms/amortized-analysis' },
      { label: "Summary", to: '/concepts/analysis-of-algorithms/summary' },
      { label: "Exercises", to: '/concepts/analysis-of-algorithms/exercises' },
      { label: "Proofs", to: '/concepts/analysis-of-algorithms/proofs' },
      { label: "References", to: '/concepts/analysis-of-algorithms/references' },
    ],
    cta: '7 lessons and exercises',
    to: '/concepts/analysis-of-algorithms',
  },
  {
    accentClass: styles.accentBlue,
    icon: <Icon name="bars" size={30} />,
    eyebrow: 'Part II · Chapter 5',
    title: 'Sorting',
    topics: [
      { label: "The sorting problem", to: '/concepts/sorting/the-sorting-problem' },
      { label: "Bubble", to: '/concepts/sorting/bubble-sort' },
      { label: "Insertion", to: '/concepts/sorting/insertion-sort' },
      { label: "Selection", to: '/concepts/sorting/selection-sort' },
      { label: "Quicksort", to: '/concepts/sorting/quicksort' },
      { label: "Mergesort", to: '/concepts/sorting/efficient-sorting#mergesort-sorting-by-merging' },
      { label: "Heapsort", to: '/concepts/sorting/shellsort-and-heapsort' },
      { label: "Radix sort", to: '/concepts/sorting/sorting-without-comparisons' },
      { label: "Choosing an algorithm", to: '/concepts/sorting/comparing-sorting-algorithms' },
      { label: "Summary", to: '/concepts/sorting/summary' },
      { label: "Exercises", to: '/concepts/sorting/exercises' },
      { label: "Proofs", to: '/concepts/sorting/proofs' },
      { label: "References", to: '/concepts/sorting/references' },
    ],
    cta: '9 lessons and exercises',
    to: '/concepts/sorting',
  },
  {
    accentClass: styles.accentGreen,
    icon: <Icon name="hammer" size={30} />,
    eyebrow: 'Part III · Chapter 6',
    title: 'Brute Force',
    topics: [
      { label: "Brute force", to: '/concepts/brute-force/brute-force-and-exhaustive-search' },
      { label: "String matching", to: '/concepts/brute-force/brute-force-and-exhaustive-search#example-naive-string-matching' },
      { label: "Subsets", to: '/concepts/brute-force/brute-force-and-exhaustive-search#example-exhaustive-search-over-subsets' },
      { label: "When to use it", to: '/concepts/brute-force/brute-force-and-exhaustive-search#when-brute-force-is-the-right-choice' },
      { label: "Prefix sums", to: '/concepts/brute-force/avoiding-repeated-work#prefix-sums-prepare-the-data-once' },
      { label: "Two pointers", to: '/concepts/brute-force/avoiding-repeated-work#two-pointers-discard-without-looking' },
      { label: "Sliding windows", to: '/concepts/brute-force/avoiding-repeated-work#sliding-windows-update-do-not-recalculate' },
      { label: "Summary", to: '/concepts/brute-force/summary' },
      { label: "Exercises", to: '/concepts/brute-force/exercises' },
      { label: "References", to: '/concepts/brute-force/references' },
    ],
    cta: '2 lessons and exercises',
    to: '/concepts/brute-force',
  },
  {
    accentClass: styles.accentGreen,
    icon: <Icon name="split" size={30} />,
    eyebrow: 'Part III · Chapter 7',
    title: 'Divide and Conquer',
    topics: [
      { label: "The scheme", to: '/concepts/divide-and-conquer/divide-and-conquer-scheme' },
      { label: "Recurrences", to: '/concepts/divide-and-conquer/analysis' },
      { label: "Binary search", to: '/concepts/divide-and-conquer/numbers-and-searches#sequential-and-binary-search' },
      { label: "Fibonacci", to: '/concepts/divide-and-conquer/numbers-and-searches#the-fibonacci-numbers' },
      { label: "Mergesort", to: '/concepts/divide-and-conquer/classic-problems#mergesort' },
      { label: "Hanoi", to: '/concepts/divide-and-conquer/classic-problems#the-towers-of-hanoi' },
      { label: "Karatsuba", to: '/concepts/divide-and-conquer/classic-problems#multiplication-of-large-integers' },
      { label: "Trominoes", to: '/concepts/divide-and-conquer/classic-problems#the-tromino-puzzle' },
      { label: "Median", to: '/concepts/divide-and-conquer/majority-mode-and-median#the-median' },
      { label: "Maximum subarray", to: '/concepts/divide-and-conquer/maximum-subarray' },
      { label: "Summary", to: '/concepts/divide-and-conquer/summary' },
      { label: "Exercises", to: '/concepts/divide-and-conquer/exercises' },
      { label: "Proofs", to: '/concepts/divide-and-conquer/proofs' },
      { label: "References", to: '/concepts/divide-and-conquer/references' },
    ],
    cta: '6 lessons and exercises',
    to: '/concepts/divide-and-conquer',
  },
  {
    accentClass: styles.accentGreen,
    icon: <Icon name="coin" size={30} />,
    eyebrow: 'Part III · Chapter 8',
    title: 'Greedy Algorithms',
    topics: [
      { label: "The greedy method", to: '/concepts/greedy-algorithms/greedy-method' },
      { label: "Change", to: '/concepts/greedy-algorithms/greedy-method#the-problem-of-the-change' },
      { label: "Knapsack", to: '/concepts/greedy-algorithms/classic-problems#the-knapsack-problem' },
      { label: "Plumber", to: '/concepts/greedy-algorithms/classic-problems#the-diligent-plumber' },
      { label: "Meeting room", to: '/concepts/greedy-algorithms/classic-problems#the-meeting-room' },
      { label: "Coloring", to: '/concepts/greedy-algorithms/heuristics-and-spanning-trees#graph-coloring' },
      { label: "Prim and Kruskal", to: '/concepts/greedy-algorithms/heuristics-and-spanning-trees#minimum-spanning-trees-prim-and-kruskal' },
      { label: "Dijkstra", to: '/concepts/greedy-algorithms/shortest-paths' },
      { label: "Summary", to: '/concepts/greedy-algorithms/summary' },
      { label: "Exercises", to: '/concepts/greedy-algorithms/exercises' },
      { label: "Proofs", to: '/concepts/greedy-algorithms/proofs' },
      { label: "References", to: '/concepts/greedy-algorithms/references' },
    ],
    cta: '4 lessons and exercises',
    to: '/concepts/greedy-algorithms',
  },
  {
    accentClass: styles.accentGreen,
    icon: <Icon name="grid" size={30} />,
    eyebrow: 'Part III · Chapter 9',
    title: 'Dynamic Programming',
    topics: [
      { label: "The method", to: '/concepts/dynamic-programming/dynamic-programming-method' },
      { label: "Binomials", to: '/concepts/dynamic-programming/classic-problems#combinations' },
      { label: "Knapsack", to: '/concepts/dynamic-programming/classic-problems#the-01-knapsack-problem' },
      { label: "Change", to: '/concepts/dynamic-programming/classic-problems#the-problem-of-the-change' },
      { label: "River", to: '/concepts/dynamic-programming/sequences-and-strings#cheaper-travel-on-the-river' },
      { label: "LCS and edit distance", to: '/concepts/dynamic-programming/sequences-and-strings#dynamic-programming-on-strings' },
      { label: "Shortest paths", to: '/concepts/dynamic-programming/shortest-paths' },
      { label: "Intervals and subsets", to: '/concepts/dynamic-programming/intervals-subsets-and-trees' },
      { label: "Summary", to: '/concepts/dynamic-programming/summary' },
      { label: "Exercises", to: '/concepts/dynamic-programming/exercises' },
      { label: "Proofs", to: '/concepts/dynamic-programming/proofs' },
      { label: "References", to: '/concepts/dynamic-programming/references' },
    ],
    cta: '4 lessons and exercises',
    to: '/concepts/dynamic-programming',
  },
  {
    accentClass: styles.accentGreen,
    icon: <Icon name="tree" size={30} />,
    eyebrow: 'Part III · Chapter 10',
    title: 'Backtracking',
    topics: [
      { label: "The scheme", to: '/concepts/backtracking/backtracking-scheme' },
      { label: "Pruning", to: '/concepts/backtracking/backtracking-scheme#pruning-the-key-to-efficiency' },
      { label: "Permutations", to: '/concepts/backtracking/classic-problems#permutations' },
      { label: "Subset sum", to: '/concepts/backtracking/classic-problems#subset-sum' },
      { label: "N-queens", to: '/concepts/backtracking/classic-problems#n-queens' },
      { label: "Coloring", to: '/concepts/backtracking/tours-assignments-and-sudoku#graph-coloring' },
      { label: "Sudoku", to: '/concepts/backtracking/tours-assignments-and-sudoku#sudoku' },
      { label: "Games", to: '/concepts/backtracking/games-and-minimax' },
      { label: "Summary", to: '/concepts/backtracking/summary' },
      { label: "Exercises", to: '/concepts/backtracking/exercises' },
      { label: "Proofs", to: '/concepts/backtracking/proofs' },
      { label: "References", to: '/concepts/backtracking/references' },
    ],
    cta: '3 lessons and exercises',
    to: '/concepts/backtracking',
  },
  {
    accentClass: styles.accentGreen,
    icon: <Icon name="target" size={30} />,
    eyebrow: 'Part III · Chapter 11',
    title: 'Branch and Bound',
    topics: [
      { label: "The scheme", to: '/concepts/branch-and-bound/branch-and-bound-scheme' },
      { label: "Bounds", to: '/concepts/branch-and-bound/branch-and-bound-scheme#bounding-the-pruning-function' },
      { label: "A*", to: '/concepts/branch-and-bound/branch-and-bound-scheme#branch-and-bound-and-a' },
      { label: "Assignment", to: '/concepts/branch-and-bound/classic-problems#task-assignment' },
      { label: "Knapsack", to: '/concepts/branch-and-bound/classic-problems#01-knapsack' },
      { label: "Puzzles", to: '/concepts/branch-and-bound/classic-problems#sliding-puzzles' },
      { label: "TSP", to: '/concepts/branch-and-bound/classic-problems#the-traveling-salesman' },
      { label: "Summary", to: '/concepts/branch-and-bound/summary' },
      { label: "Exercises", to: '/concepts/branch-and-bound/exercises' },
      { label: "Proofs", to: '/concepts/branch-and-bound/proofs' },
      { label: "References", to: '/concepts/branch-and-bound/references' },
    ],
    cta: '2 lessons and exercises',
    to: '/concepts/branch-and-bound',
  },
  {
    accentClass: styles.accentGreen,
    icon: <Icon name="signpost" size={30} />,
    eyebrow: 'Part III · Chapter 12',
    title: 'Choosing a Technique',
    topics: [
      { label: "One problem, six techniques", to: '/concepts/synthesis/choosing-a-technique#one-problem-six-techniques-the-01-knapsack' },
      { label: "Change", to: '/concepts/synthesis/choosing-a-technique#the-change-problem-when-greedy-is-enough' },
      { label: "Fibonacci", to: '/concepts/synthesis/choosing-a-technique#fibonacci-from-exponential-to-logarithmic' },
      { label: "A guide for choosing", to: '/concepts/synthesis/choosing-a-technique#a-guide-for-choosing' },
      { label: "P and NP", to: '/concepts/synthesis/hard-problems' },
      { label: "Summary", to: '/concepts/synthesis/summary' },
      { label: "Exercises", to: '/concepts/synthesis/exercises' },
      { label: "References", to: '/concepts/synthesis/references' },
    ],
    cta: '2 lessons and exercises',
    to: '/concepts/synthesis',
  },
  {
    accentClass: styles.accentOrange,
    icon: <Icon name="cpu" size={30} />,
    eyebrow: 'Part IV · Chapter 13',
    title: 'Parallel Algorithms',
    topics: [
      { label: "Concurrency and parallelism", to: '/concepts/parallel-algorithms/parallel-algorithms' },
      { label: "Fork/Join", to: '/concepts/parallel-algorithms/fork-join-framework' },
      { label: "Thresholds", to: '/concepts/parallel-algorithms/fork-join-framework#choosing-the-threshold' },
      { label: "Speedup", to: '/concepts/parallel-algorithms/parallel-performance#speedup-and-efficiency' },
      { label: "Amdahl's law", to: '/concepts/parallel-algorithms/parallel-performance#amdahls-law' },
      { label: "Summary", to: '/concepts/parallel-algorithms/summary' },
      { label: "Exercises", to: '/concepts/parallel-algorithms/exercises' },
      { label: "Proofs", to: '/concepts/parallel-algorithms/proofs' },
      { label: "References", to: '/concepts/parallel-algorithms/references' },
    ],
    cta: '3 lessons and exercises',
    to: '/concepts/parallel-algorithms',
  },
  {
    accentClass: styles.accentOrange,
    icon: <Icon name="layers" size={30} />,
    eyebrow: 'Part IV · Chapter 14',
    title: 'Large Data and Online Decisions',
    topics: [
      { label: "Beyond the memory", to: '/concepts/large-data-and-online-decisions/data-that-does-not-fit' },
      { label: "External sorting", to: '/concepts/large-data-and-online-decisions/data-that-does-not-fit#sorting-a-file-that-does-not-fit' },
      { label: "MapReduce", to: '/concepts/large-data-and-online-decisions/data-that-does-not-fit#many-computers-mapreduce' },
      { label: "Streams", to: '/concepts/large-data-and-online-decisions/data-that-passes-once' },
      { label: "Bloom filters", to: '/concepts/large-data-and-online-decisions/data-that-passes-once#bloom-filters-remembering-without-storing' },
      { label: "Online algorithms", to: '/concepts/large-data-and-online-decisions/deciding-without-the-future' },
      { label: "LRU cache", to: '/concepts/large-data-and-online-decisions/deciding-without-the-future#an-lru-cache-in-constant-time' },
      { label: "Summary", to: '/concepts/large-data-and-online-decisions/summary' },
      { label: "Exercises", to: '/concepts/large-data-and-online-decisions/exercises' },
      { label: "References", to: '/concepts/large-data-and-online-decisions/references' },
    ],
    cta: '3 lessons and exercises',
    to: '/concepts/large-data-and-online-decisions',
  },
  {
    accentClass: styles.accentBlue,
    icon: <Icon name="tree" size={30} />,
    eyebrow: 'Part V · Chapter 15',
    title: 'Advanced Data Structures',
    topics: [
      { label: "AVL trees", to: '/concepts/advanced-data-structures/balanced-trees' },
      { label: "B-trees", to: '/concepts/advanced-data-structures/b-trees-and-indexes' },
      { label: "Database indexes", to: '/concepts/advanced-data-structures/b-trees-and-indexes#what-an-index-does' },
      { label: "Fenwick trees", to: '/concepts/advanced-data-structures/fenwick-and-segment-trees#the-fenwick-tree' },
      { label: "Segment trees", to: '/concepts/advanced-data-structures/fenwick-and-segment-trees#the-segment-tree' },
      { label: "Tries", to: '/concepts/advanced-data-structures/tries' },
      { label: "Summary", to: '/concepts/advanced-data-structures/summary' },
      { label: "Exercises", to: '/concepts/advanced-data-structures/exercises' },
      { label: "References", to: '/concepts/advanced-data-structures/references' },
    ],
    cta: '4 lessons and exercises',
    to: '/concepts/advanced-data-structures',
  },
  {
    accentClass: styles.accentBlue,
    icon: <Icon name="split" size={30} />,
    eyebrow: 'Part V · Chapter 16',
    title: 'Graphs, Text and Geometry',
    topics: [
      { label: "Strong components", to: '/concepts/graphs-text-and-geometry/strongly-connected-components' },
      { label: "Maximum flow", to: '/concepts/graphs-text-and-geometry/maximum-flow' },
      { label: "Matching", to: '/concepts/graphs-text-and-geometry/maximum-flow#matching-who-does-what' },
      { label: "Knuth–Morris–Pratt", to: '/concepts/graphs-text-and-geometry/searching-in-text#knuthmorrispratt' },
      { label: "Rabin–Karp", to: '/concepts/graphs-text-and-geometry/searching-in-text#rabinkarp-comparing-numbers' },
      { label: "Convex hull", to: '/concepts/graphs-text-and-geometry/points-in-the-plane#the-convex-hull' },
      { label: "Closest pair", to: '/concepts/graphs-text-and-geometry/points-in-the-plane#the-closest-pair' },
      { label: "Summary", to: '/concepts/graphs-text-and-geometry/summary' },
      { label: "Exercises", to: '/concepts/graphs-text-and-geometry/exercises' },
      { label: "References", to: '/concepts/graphs-text-and-geometry/references' },
    ],
    cta: '4 lessons and exercises',
    to: '/concepts/graphs-text-and-geometry',
  },
  {
    accentClass: styles.accentBlue,
    icon: <Icon name="puzzle" size={30} />,
    eyebrow: 'Part V · Chapter 17',
    title: 'Randomness and Approximation',
    topics: [
      { label: "Las Vegas and Monte Carlo", to: '/concepts/randomness-and-approximation/randomized-algorithms' },
      { label: "Shuffling", to: '/concepts/randomness-and-approximation/randomized-algorithms#shuffling-well' },
      { label: "Prime numbers", to: '/concepts/randomness-and-approximation/randomized-algorithms#is-this-number-prime' },
      { label: "Approximation", to: '/concepts/randomness-and-approximation/approximation-algorithms' },
      { label: "Local search", to: '/concepts/randomness-and-approximation/local-search' },
      { label: "Simulated annealing", to: '/concepts/randomness-and-approximation/local-search#getting-out-of-the-valley' },
      { label: "Summary", to: '/concepts/randomness-and-approximation/summary' },
      { label: "Exercises", to: '/concepts/randomness-and-approximation/exercises' },
      { label: "References", to: '/concepts/randomness-and-approximation/references' },
    ],
    cta: '3 lessons and exercises',
    to: '/concepts/randomness-and-approximation',
  },
  {
    accentClass: styles.accentRose,
    icon: <Icon name="sigma" size={30} />,
    eyebrow: 'Appendix A',
    title: 'Mathematical Background',
    topics: [
      { label: "Numbers and functions", to: '/concepts/mathematical-background/numbers-and-functions' },
      { label: "Logic and sets", to: '/concepts/mathematical-background/logic-and-sets' },
      { label: "Counting and probability", to: '/concepts/mathematical-background/counting-and-probability' },
      { label: "Sums", to: '/concepts/mathematical-background/sums-and-logarithms#arithmetic-series' },
      { label: "Logarithms", to: '/concepts/mathematical-background/sums-and-logarithms#logarithms' },
      { label: "Stirling", to: '/concepts/mathematical-background/sums-and-logarithms#factorials-and-stirlings-formula' },
      { label: "Induction", to: '/concepts/mathematical-background/induction-and-recurrences#mathematical-induction' },
      { label: "Invariants", to: '/concepts/mathematical-background/induction-and-recurrences#loop-invariants' },
      { label: "Recurrences", to: '/concepts/mathematical-background/induction-and-recurrences#recurrences' },
      { label: "Summary", to: '/concepts/mathematical-background/summary' },
      { label: "Exercises", to: '/concepts/mathematical-background/exercises' },
      { label: "References", to: '/concepts/mathematical-background/references' },
    ],
    cta: '5 lessons and exercises',
    to: '/concepts/mathematical-background',
  },
];

const ALGORITHMS_SECTION = {
  accentClass: styles.accentGreen,
  icon: <Icon name="book" size={30} />,
  eyebrow: 'Algorithm Collection',
  title: 'Algorithm Sheets',
  description:
    'Rigorous, interactive breakdowns of each algorithm: from the naive approach and why it fails, through the full derivation, to annotated multi-language code and step-by-step table visualizations.',
  topics: ['Problem Statement', 'Complexity Analysis', 'Pseudocode', 'Interactive Trace', '...'],
  cta: 'Browse Algorithms',
  to: '/algorithms/',
};

function Intro({totalCompleted, totalLessons}) {
  const pct = totalLessons > 0 ? Math.round((totalCompleted / totalLessons) * 100) : 0;
  return (
    <header className={styles.intro}>
      <p className={styles.heroEyebrow}>learnalgorithms.dev</p>
      <h1 className={styles.introTitle}>Algorithms, from intuition to proof</h1>
      <p className={styles.introText}>
        A complete, free course on the design and analysis of algorithms: how to measure their cost,
        how to analyze it before running a single line, and the main strategies to design efficient
        solutions. Every example has been executed and every time has been measured. You do not need an account.
      </p>
      <div className={styles.heroButtons}>
        <Link className={clsx('button button--lg', styles.btnPrimary)} to="/concepts/">
          Go to the course →
        </Link>
      </div>
      <p className={styles.myStudyLink}>
        <Link to="/study-paths">Choose a study path</Link> · <Link to="/practice">Practice with questions</Link> · <Link to="/visualizer">See the algorithms step by step</Link>
      </p>
      {totalCompleted > 0 && (
        <p className={styles.myStudyLink}>
          📊 You have completed <strong>{totalCompleted}</strong> of {totalLessons} lessons ({pct}%).{' '}
          <Link to="/my-study">See your progress and what to study next →</Link>
        </p>
      )}
    </header>
  );
}

function SectionCard({ accentClass, icon, eyebrow, title, description, topics, cta, to, progress }) {
  const hasProgress = progress && progress.completed > 0 && progress.total > 0;
  const isMastered = hasProgress && progress.completed >= progress.total;
  const pct = hasProgress ? Math.round((progress.completed / progress.total) * 100) : 0;
  return (
    <article className={clsx(styles.card, accentClass)}>
      <div className={styles.cardTopRow}>
        {icon && <div className={styles.cardIcon}>{icon}</div>}
        {isMastered && (
          <span className={styles.cardMasteredBadge} title="All lessons in this chapter completed">
            🏆 Mastered
          </span>
        )}
      </div>
      <p className={styles.cardEyebrow}>{eyebrow}</p>
      <h2 className={styles.cardTitle}>
        {to ? <Link className={styles.cardTitleLink} to={to}>{title}</Link> : title}
      </h2>
      {description && <p className={styles.cardDescription}>{description}</p>}
      {topics && (
        <ul className={styles.cardTopics}>
          {topics.map((t) => {
            const label = typeof t === 'string' ? t : t.label;
            return (
              <li key={label} className={styles.cardTopicItem}>
                {typeof t === 'string' ? (
                  <span className={styles.cardTopic}>{label}</span>
                ) : (
                  <Link className={clsx(styles.cardTopic, styles.cardTopicLink)} to={t.to}>{label}</Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {hasProgress && (
        <div className={styles.cardProgress}>
          <div className={styles.cardProgressLabel}>
            <span>{progress.completed} / {progress.total} completed</span>
            <span>{pct}%</span>
          </div>
          <div className={styles.progressTrack} aria-hidden="true">
            <div className={styles.progressFill} style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}
      <div className={styles.cardFooter}>
        {to ? (
          <Link className={clsx(styles.cardLink, accentClass)} to={to}>
            {cta} <span aria-hidden="true">→</span>
          </Link>
        ) : (
          <span className={styles.cardComingSoon}>{cta}</span>
        )}
      </div>
    </article>
  );
}

function getChapterLessons(chapterTo, concepts) {
  const base = normalizePermalink(chapterTo);
  return concepts.filter((c) => normalizePermalink(c.url).startsWith(`${base}/`));
}

export default function Home() {
  const { siteConfig } = useDocusaurusContext();
  const siteData = usePluginData('docusaurus-plugin-site-data');
  const concepts = (siteData?.concepts || []).filter((c) => isLessonUrl(c.url));
  const { isCompleted } = useStudyProgress();
  const showAlgorithms = siteConfig.customFields?.showAlgorithms !== false;

  const totalLessons = concepts.length;
  const totalCompleted = concepts.filter((c) => isCompleted(c.url)).length;
  const chapterProgressList = CHAPTERS.map((s) => {
    const lessons = getChapterLessons(s.to, concepts);
    const completedCount = lessons.filter((c) => isCompleted(c.url)).length;
    return { chapter: s, completed: completedCount, total: lessons.length };
  });

  return (
    <Layout title="Algorithms, from intuition to proof" description="Free online course on the design and analysis of algorithms, by Vicente García Díaz (University of Oviedo): from recursion and data structures to complexity, sorting, greedy, dynamic programming, backtracking and P vs. NP, with code in Java, Python and JavaScript.">
      <main className={styles.main}>
        <Intro totalCompleted={totalCompleted} totalLessons={totalLessons} />
        <div className={styles.grid}>
          {chapterProgressList.map(({ chapter, completed, total }) => (
            <SectionCard
              key={chapter.title}
              {...chapter}
              progress={{ completed, total }}
            />
          ))}
        </div>
        {showAlgorithms && (
          <section className={styles.part}>
            <h2 className={styles.partTitle}>Algorithm Collection</h2>
            <div className={styles.grid}>
              <SectionCard {...ALGORITHMS_SECTION} />
            </div>
          </section>
        )}
      </main>
    </Layout>
  );
}
