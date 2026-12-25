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
