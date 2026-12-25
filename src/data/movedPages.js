/**
 * Lessons that have moved to another chapter: old address → new address.
 *
 * Docusaurus creates a redirect page for each old address (docusaurus.config.js),
 * and the progress and "Later" marks saved in the browser with the old address
 * count for the new one (src/utils/studyProgress.js and src/utils/later.js).
 */
export const MOVED_PAGES = {
  '/concepts/before-you-start': '/concepts/first-steps',
  '/concepts/before-you-start/reading-code': '/concepts/first-steps/reading-code',
  '/concepts/before-you-start/recursion': '/concepts/first-steps/recursion',
  '/concepts/before-you-start/arrays-and-linked-lists': '/concepts/first-steps/arrays-and-linked-lists',
  '/concepts/before-you-start/stacks-and-queues': '/concepts/first-steps/stacks-and-queues',
  '/concepts/before-you-start/hash-tables': '/concepts/first-steps/hash-tables',
  '/concepts/before-you-start/exercises': '/concepts/first-steps/exercises',
  '/concepts/before-you-start/summary': '/concepts/first-steps/summary',
  '/concepts/before-you-start/references': '/concepts/first-steps/references',
  '/concepts/before-you-start/trees': '/concepts/trees-and-graphs/trees',
  '/concepts/before-you-start/heaps': '/concepts/trees-and-graphs/heaps',
  '/concepts/before-you-start/graphs': '/concepts/trees-and-graphs/graphs',
  '/concepts/before-you-start/disjoint-sets': '/concepts/trees-and-graphs/disjoint-sets',
  '/concepts/before-you-start/choosing-a-structure': '/concepts/trees-and-graphs/choosing-a-structure',
  '/concepts/principles-of-algorithmics/measuring-efficiency': '/concepts/analysis-of-algorithms/measuring-efficiency',
  '/concepts/principles-of-algorithmics/complexity-analysis': '/concepts/analysis-of-algorithms/complexity-analysis',
  '/concepts/principles-of-algorithmics/asymptotic-notation': '/concepts/analysis-of-algorithms/asymptotic-notation',
  '/concepts/principles-of-algorithmics/growth-rates': '/concepts/analysis-of-algorithms/growth-rates',
  '/concepts/principles-of-algorithmics/complexity-of-loops': '/concepts/analysis-of-algorithms/complexity-of-loops',
  '/concepts/principles-of-algorithmics/searching-case-studies': '/concepts/analysis-of-algorithms/searching-case-studies',
};

/** The current address of a page, whatever the one it was saved with. */
export function currentPage(page) {
  return Object.hasOwn(MOVED_PAGES, page) ? MOVED_PAGES[page] : page;
}

/**
 * Sections that have moved to another lesson, when a long lesson was split: old lesson →
 * new lesson and the sections that are there now. A redirect page cannot see the section
 * of a link (#section), so src/movedSections.js does it in the browser.
 */
export const MOVED_SECTIONS = {
  '/concepts/principles-of-algorithmics/algorithmic-thinking': {
    to: '/concepts/principles-of-algorithmics/problems-and-good-solutions',
    sections: [
      'algorithms-and-computer-science',
      'simple-and-not-so-simple-problems',
      'two-goals-when-designing-a-solution',
      'cost-and-efficiency',
      'how-can-we-solve-complex-problems',
      'algorithm-design-is-difficult',
      'algorithms-in-real-life',
      'algorithms-in-technical-interviews',
      'why-we-study-this-discipline',
    ],
  },
  '/concepts/greedy-algorithms/classic-problems': {
    to: '/concepts/greedy-algorithms/heuristics-and-spanning-trees',
    sections: [
      'the-knights-tour',
      'assigning-tasks-to-agents',
      'graph-coloring',
      'a-greedy-algorithm',
      'applications',
      'minimum-spanning-trees-prim-and-kruskal',
      'prims-algorithm',
      'kruskals-algorithm',
      'greedy-algorithms-that-are-always-optimal',
    ],
  },
  '/concepts/dynamic-programming/classic-problems': {
    to: '/concepts/dynamic-programming/sequences-and-strings',
    sections: [
      'cheaper-travel-on-the-river',
      'an-example',
      'dynamic-programming-on-strings',
      'longest-common-subsequence-lcs',
      'edit-distance',
    ],
  },
  '/concepts/backtracking/classic-problems': {
    to: '/concepts/backtracking/tours-assignments-and-sudoku',
    sections: [
      'knights-tour',
      'how-big-is-the-tree',
      'ordering-the-candidates-warnsdorffs-rule',
      'graph-coloring',
      'task-assignment',
      'magic-squares',
      'sudoku',
    ],
  },
};

/** The current lesson of a section, whatever the one it was saved with. */
export function currentSectionPage(page, section) {
  const now = currentPage(page);
  const moved = Object.hasOwn(MOVED_SECTIONS, now) ? MOVED_SECTIONS[now] : null;
  return moved && moved.sections.includes(section) ? moved.to : now;
}
