/**
 * Study paths: ways of going through the course with a goal. Each step is a
 * page of the course (without /concepts/), or {to, label} for a tool. The test
 * tests/study-paths.test.mjs checks that all of them exist and that no lesson
 * goes before one of its prerequisites that is in the same path.
 */
export const STUDY_PATHS = [
  {
    id: 'from-scratch', title: 'From scratch', icon: '🌱',
    goal: 'You can write small programs, but you have never studied algorithms or data structures.',
    steps: [
      'first-steps/reading-code', 'first-steps/arrays-and-linked-lists', 'first-steps/stacks-and-queues', 'first-steps/hash-tables', 'first-steps/recursion',
      'trees-and-graphs/trees', 'trees-and-graphs/heaps', 'trees-and-graphs/graphs', 'trees-and-graphs/choosing-a-structure',
      {to: '/practice?topic=basics', label: 'Practice: recursion and data structures'},
      'principles-of-algorithmics/algorithmic-thinking', 'principles-of-algorithmics/problems-and-good-solutions', 'principles-of-algorithmics/case-study-pairwise',
      'analysis-of-algorithms/complexity-analysis', 'analysis-of-algorithms/asymptotic-notation', 'analysis-of-algorithms/growth-rates',
    ],
  },
  {
    id: 'complexity', title: 'Calculating complexities', icon: '📈',
    goal: 'You want to look at a piece of code, with loops or with recursion, and know how much it costs.',
    steps: [
      'mathematical-background/sums-and-logarithms', {to: '/practice?topic=maths', label: 'Practice: sums, logarithms and counting'}, 'analysis-of-algorithms/complexity-analysis', 'analysis-of-algorithms/asymptotic-notation', 'analysis-of-algorithms/growth-rates',
      'analysis-of-algorithms/complexity-of-loops', 'analysis-of-algorithms/searching-case-studies', 'analysis-of-algorithms/amortized-analysis', 'analysis-of-algorithms/exercises',
      {to: '/practice?topic=analysis', label: 'Practice: analysis and complexity'},
      'first-steps/recursion', 'divide-and-conquer/divide-and-conquer-scheme', 'divide-and-conquer/analysis', 'divide-and-conquer/maximum-subarray',
      {to: '/practice?topic=dc', label: 'Practice: recurrences'},
    ],
  },
  {
    id: 'techniques', title: 'Design techniques', icon: '🧭',
    goal: 'You know how to analyze an algorithm, and you want to learn how to design one.',
    steps: [
      'brute-force/brute-force-and-exhaustive-search', 'divide-and-conquer/divide-and-conquer-scheme', 'divide-and-conquer/analysis', 'divide-and-conquer/classic-problems',
      'greedy-algorithms/greedy-method', 'greedy-algorithms/classic-problems', 'greedy-algorithms/heuristics-and-spanning-trees', 'dynamic-programming/dynamic-programming-method', 'dynamic-programming/classic-problems', 'dynamic-programming/sequences-and-strings', 'dynamic-programming/intervals-subsets-and-trees',
      'backtracking/backtracking-scheme', 'backtracking/classic-problems', 'backtracking/tours-assignments-and-sudoku', 'backtracking/games-and-minimax', 'branch-and-bound/branch-and-bound-scheme', 'branch-and-bound/classic-problems',
      'synthesis/choosing-a-technique', 'synthesis/hard-problems',
      {to: '/practice?topic=dc,greedy,dp,backtracking,bnb,choosing', label: 'Practice: all the techniques'},
    ],
  },
  {
    id: 'graphs', title: 'Graphs, from beginning to end', icon: '🕸️',
    goal: 'You want everything on graphs together, although in the course each algorithm is in the chapter of its technique.',
    steps: [
      'first-steps/stacks-and-queues', 'trees-and-graphs/heaps', 'trees-and-graphs/graphs', 'trees-and-graphs/topological-order', 'trees-and-graphs/disjoint-sets',
      {to: '/concepts/greedy-algorithms/heuristics-and-spanning-trees#minimum-spanning-trees-prim-and-kruskal', label: 'Minimum spanning trees: Prim and Kruskal'},
      'greedy-algorithms/shortest-paths', 'dynamic-programming/shortest-paths',
      'graphs-text-and-geometry/strongly-connected-components', 'graphs-text-and-geometry/maximum-flow',
      {to: '/concepts/backtracking/tours-assignments-and-sudoku#graph-coloring', label: 'Graph coloring'},
      {to: '/concepts/branch-and-bound/classic-problems#the-traveling-salesman', label: 'The traveling salesman'},
      {to: '/concepts/trees-and-graphs/choosing-a-structure#which-graph-algorithm-do-i-need', label: 'Which graph algorithm do I need?'},
    ],
  },
  {
    id: 'interviews', title: 'Technical interviews', icon: '💼',
    goal: 'You have already studied algorithms, and you want to refresh what interviews usually ask. It is a review: you will also need to practice with a clock.',
    steps: [
      'analysis-of-algorithms/complexity-of-loops', 'first-steps/hash-tables', 'brute-force/avoiding-repeated-work', 'analysis-of-algorithms/searching-case-studies',
      'trees-and-graphs/trees', 'trees-and-graphs/heaps', 'trees-and-graphs/graphs', 'trees-and-graphs/topological-order', 'trees-and-graphs/disjoint-sets', 'sorting/comparing-sorting-algorithms',
      'divide-and-conquer/maximum-subarray', 'greedy-algorithms/greedy-method', 'greedy-algorithms/shortest-paths', 'dynamic-programming/dynamic-programming-method', 'dynamic-programming/classic-problems', 'dynamic-programming/sequences-and-strings', 'dynamic-programming/intervals-subsets-and-trees', 'backtracking/backtracking-scheme', 'backtracking/classic-problems',
      'advanced-data-structures/tries', 'large-data-and-online-decisions/deciding-without-the-future',
      {to: '/practice', label: 'Practice: all the topics'},
    ],
  },
  {
    id: 'professional', title: 'Algorithms at work', icon: '🏗️',
    goal: 'You already program for a living, and you want to understand what is behind databases, caches, search boxes and large amounts of data.',
    steps: [
      'first-steps/hash-tables', 'trees-and-graphs/trees', 'trees-and-graphs/heaps', 'analysis-of-algorithms/asymptotic-notation', 'analysis-of-algorithms/amortized-analysis',
      'advanced-data-structures/b-trees-and-indexes', 'advanced-data-structures/tries', 'graphs-text-and-geometry/searching-in-text', 'greedy-algorithms/huffman-story',
      'large-data-and-online-decisions/data-that-does-not-fit', 'large-data-and-online-decisions/data-that-passes-once', 'large-data-and-online-decisions/deciding-without-the-future',
      'trees-and-graphs/topological-order', 'graphs-text-and-geometry/strongly-connected-components',
      'randomness-and-approximation/randomized-algorithms', 'synthesis/hard-problems', 'randomness-and-approximation/approximation-algorithms', 'randomness-and-approximation/local-search',
      {to: '/practice?topic=large,advanced,further,random', label: 'Practice: going further'},
    ],
  },
  {
    id: 'exam', title: 'The week before an exam', icon: '📝',
    goal: 'You have already studied the lessons. Now it is time to check what you know, and to review only what you do not.',
    steps: [
      {to: '/practice?mode=exam', label: 'An exam of 10 questions, to find your weak points'},
      'analysis-of-algorithms/summary', 'sorting/summary', 'brute-force/summary', 'divide-and-conquer/summary', 'greedy-algorithms/summary',
      'dynamic-programming/summary', 'backtracking/summary', 'branch-and-bound/summary', 'synthesis/summary', 'parallel-algorithms/summary',
      {to: '/flashcards', label: 'Flashcards: the ones due today'},
      'divide-and-conquer/exercises', 'greedy-algorithms/exercises', 'dynamic-programming/exercises',
      {to: '/practice?mode=exam', label: 'Another exam, of 20 questions'},
    ],
  },
];

export const stepUrl = (step) => (typeof step === 'string' ? `/concepts/${step}` : step.to);
