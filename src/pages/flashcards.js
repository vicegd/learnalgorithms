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
    lessonUrl: '/concepts/principles-of-algorithmics/asymptotic-notation',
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
    front: 'What distinguishes P, NP, NP-Hard, and NP-Complete?',
    answer:
      'P: solvable in polynomial time. NP: verifiable in polynomial time. NP-Hard: at least as hard as every problem in NP (via polynomial reduction). NP-Complete: in both NP and NP-Hard.',
    lessonUrl: '/concepts/synthesis/choosing-a-technique',
  },
];

// Data structures and other basics (chapter 0)
const BASICS_CARDS = [
  {
    id: 'basics-reference',
    paradigm: 'Data Structures',
    front: 'After b = a, where a is an array, what happens to a if you change b[0]?',
    answer:
      'It changes too: both variables refer to the same array. Assigning copies the reference, not the data; an independent array needs an explicit copy.',
    lessonUrl: '/concepts/before-you-start/reading-code',
  },
  {
    id: 'basics-recursion',
    paradigm: 'Data Structures',
    front: 'What two parts does every recursive function need?',
    answer:
      'A base case, solved directly, and a recursive case, which calls the function with a smaller problem and completes its answer. Every call must get closer to the base case.',
    lessonUrl: '/concepts/before-you-start/recursion',
  },
  {
    id: 'basics-call-stack',
    paradigm: 'Data Structures',
    front: 'How much memory does a recursive function need for its pending calls?',
    answer:
      'It depends on the depth of the recursion, not on the total number of calls: finished calls leave the call stack. If the base case is never reached, the stack overflows.',
    lessonUrl: '/concepts/before-you-start/recursion',
  },
  {
    id: 'basics-array-access',
    paradigm: 'Data Structures',
    front: 'Why does an array reach any position in constant time?',
    answer:
      'Its elements are consecutive and have the same size, so the address of position i is calculated (start + i · size) instead of searched for.',
    lessonUrl: '/concepts/before-you-start/arrays-and-linked-lists',
  },
  {
    id: 'basics-array-vs-list',
    paradigm: 'Data Structures',
    front: 'When is a linked list faster than an array?',
    answer:
      'When inserting or removing at the beginning, or at a node you already have: it only changes references, while an array has to move elements. To read by position the array wins.',
    lessonUrl: '/concepts/before-you-start/arrays-and-linked-lists',
  },
  {
    id: 'basics-amortized',
    paradigm: 'Data Structures',
    front: 'Why is adding at the end of a dynamic array constant on average, if it sometimes copies everything?',
    answer:
      'Because the size doubles each time it is full: the copies become rarer and rarer, and in total there is about one copy per element. This is called amortized constant cost.',
    lessonUrl: '/concepts/before-you-start/arrays-and-linked-lists',
  },
  {
    id: 'basics-stack-vs-queue',
    paradigm: 'Data Structures',
    front: 'Which element leaves first in a stack? And in a queue?',
    answer:
      'In a stack, the last to enter (LIFO). In a queue, the first to enter (FIFO).',
    lessonUrl: '/concepts/before-you-start/stacks-and-queues',
  },
  {
    id: 'basics-circular-array',
    paradigm: 'Data Structures',
    front: 'How does a queue on an array avoid moving its elements?',
    answer:
      'With a circular array: removing only advances the position of the front, and the free positions at the start are reused with the remainder, (head + size) mod length.',
    lessonUrl: '/concepts/before-you-start/stacks-and-queues',
  },
  {
    id: 'basics-brackets',
    paradigm: 'Data Structures',
    front: 'Which structure checks that brackets are balanced, and why?',
    answer:
      'A stack: each closing bracket must match the most recent one still open, which is the one at the top. At the end the stack must be empty.',
    lessonUrl: '/concepts/before-you-start/stacks-and-queues',
  },
  {
    id: 'basics-hash',
    paradigm: 'Data Structures',
    front: 'How does a hash table find an element without searching for it?',
    answer:
      'A hash function turns the element into a number, and its remainder by the size of the table gives the position. Search, add and remove are constant on average, and linear in the worst case.',
    lessonUrl: '/concepts/before-you-start/hash-tables',
  },
  {
    id: 'basics-collision',
    paradigm: 'Data Structures',
    front: 'What is a collision in a hash table, and how does chaining solve it?',
    answer:
      'Two different elements that get the same position. With chaining, each position keeps a short list with all its elements; the table grows when it fills up, so that the lists stay short.',
    lessonUrl: '/concepts/before-you-start/hash-tables',
  },
  {
    id: 'basics-bst',
    paradigm: 'Data Structures',
    front: 'What rule does a binary search tree follow, and which traversal gives its elements sorted?',
    answer:
      'All the elements on the left of a node are smaller than it, and all the ones on the right are larger. The inorder traversal (left, root, right) gives them sorted.',
    lessonUrl: '/concepts/before-you-start/trees',
  },
  {
    id: 'basics-balance',
    paradigm: 'Data Structures',
    front: 'Why must a search tree be balanced?',
    answer:
      'Its operations cost as many steps as its height: logarithmic if it is balanced, but linear if it degenerates, for example when sorted data is inserted without rebalancing.',
    lessonUrl: '/concepts/before-you-start/trees',
  },
  {
    id: 'basics-tree-vs-hash',
    paradigm: 'Data Structures',
    front: 'When is a balanced search tree better than a hash table?',
    answer:
      'When the order matters: the smallest element, the ones between two values, the next one after a given value, or all of them sorted.',
    lessonUrl: '/concepts/before-you-start/trees',
  },
  {
    id: 'basics-heap',
    paradigm: 'Data Structures',
    front: 'What two rules does a min-heap follow?',
    answer:
      'Order: each node is smaller than or equal to its children, so the smallest is at the root. Shape: all the levels are full except perhaps the last one, which is filled from left to right.',
    lessonUrl: '/concepts/before-you-start/heaps',
  },
  {
    id: 'basics-heap-array',
    paradigm: 'Data Structures',
    front: 'A heap is stored in an array starting at 0. Where are the children and the parent of position i?',
    answer:
      'The children are at 2i + 1 and 2i + 2, and the parent at (i − 1) / 2, with integer division.',
    lessonUrl: '/concepts/before-you-start/heaps',
  },
  {
    id: 'basics-bfs-dfs',
    paradigm: 'Data Structures',
    front: 'What is the difference between breadth-first and depth-first search?',
    answer:
      'Breadth-first (BFS) uses a queue and visits level by level, so it finds the paths with the fewest edges. Depth-first (DFS) uses recursion or a stack and follows each path as far as it can before going back.',
    lessonUrl: '/concepts/before-you-start/graphs',
  },
  {
    id: 'basics-graph-storage',
    paradigm: 'Data Structures',
    front: 'Adjacency matrix or adjacency lists?',
    answer:
      'Lists for most graphs: their memory is proportional to n + m. The matrix takes n^2 cells, but answers in constant time whether two nodes are joined; it suits small or very dense graphs.',
    lessonUrl: '/concepts/before-you-start/graphs',
  },
  {
    id: 'basics-union-find',
    paradigm: 'Data Structures',
    front: 'What does union-find do, and which two improvements make it almost constant?',
    answer:
      'It keeps groups that merge and says whether two elements are in the same one. Improvements: hang the smaller group from the larger one (union by size), and bring nodes closer to the root while searching (path compression).',
    lessonUrl: '/concepts/before-you-start/disjoint-sets',
  },
  {
    id: 'basics-choosing',
    paradigm: 'Data Structures',
    front: 'What is the first question when choosing a data structure?',
    answer:
      'Which operation the program repeats the most. Then choose the structure in which that operation is fast, or combine two if two operations matter.',
    lessonUrl: '/concepts/before-you-start/choosing-a-structure',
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
  return [...THEORY_CARDS, ...BASICS_CARDS, ...algoCards];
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
    // Start with the cards whose review is due, if there are any.
    if (Object.keys(loaded).some((id) => isDue(loaded, id))) setStatusFilter('due');
  }, []);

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
            <div className={styles.progressTrack} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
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
              aria-pressed={flipped}
              aria-label={flipped ? 'Card answer shown. Click to flip back.' : 'Card question shown. Click to reveal answer.'}>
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
