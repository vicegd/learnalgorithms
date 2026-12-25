/** Written questions: choosing a technique, hard problems and common misunderstandings. */
import {choices} from './helpers.js';

const T = {
  brute: 'Brute force', dc: 'Divide and conquer', greedy: 'Greedy', dp: 'Dynamic programming', back: 'Backtracking', bnb: 'Branch and bound',
};
const GUIDE = '/concepts/synthesis/choosing-a-technique';

// answer · statement · the signal · why not some of the others
const PROBLEMS = [
  ['dc', 'Looking for a word in a dictionary with a million words in alphabetical order.', 'Each comparison discards half of what is left: it is binary search.', {greedy: 'There is no solution to build step by step.', brute: 'It works, but it would use nothing of the fact that the words are in order.'}],
  ['dc', 'Sorting a huge array when several processors are available.', 'The two halves are independent, so they can be sorted at the same time and then merged.', {dp: 'The two halves share nothing: there are no repeated subproblems to store.'}],
  ['dc', 'Computing 3 to the power of a million, with few multiplications.', 'x^(n) is the square of x^(n/2): there is a single subproblem of half the size.', {brute: 'It needs almost a million multiplications, instead of about 25.'}],
  ['greedy', 'A cable company wants to connect all the houses of a village using as little cable as possible.', 'It is a minimum spanning tree, and taking the cheapest edge that does not close a cycle is always optimal.', {bnb: 'It would give the optimum, but there is a much faster way that is also exact.', dp: 'There is a local choice that never has to be corrected.'}],
  ['greedy', 'A teacher has many short questions waiting, and knows how long each answer takes. The total waiting time must be as small as possible.', 'Doing the shortest ones first is always optimal: any exchange makes it worse.', {bnb: 'There is no need to explore orders: one criterion is provably optimal.', brute: 'With 20 questions there are more than 10^(18) orders.'}],
  ['greedy', 'The shortest route between two cities on a map with distances, all of them positive.', 'It is Dijkstra: the closest pending node never has to be corrected.', {back: 'It would try complete routes one by one, which is exponential.'}],
  ['greedy', 'Accepting as many meetings as possible in one room, if all of them count the same.', 'Taking the one that ends first is always optimal.', {dp: 'It would be needed if each meeting had a different value. Here they all count the same.'}],
  ['dp', 'A machine gives change with coins of 1, 7 and 10, and must use as few as possible.', 'Greedy fails (14 = 10 + 1 + 1 + 1 + 1, and 7 + 7 is better), and the smaller amounts repeat again and again.', {greedy: 'Try with 14: it gives 10 + 1 + 1 + 1 + 1, and two coins of 7 are enough.', dc: 'The subproblems repeat: solving them again and again would be exponential.'}],
  ['dp', 'A text editor wants to show the smallest number of changes between two versions of a paragraph.', 'It is the edit distance: each pair of beginnings is a subproblem, there are few of them, and they repeat.', {greedy: 'The first letters that match are not always part of the best solution.', dc: 'The subproblems overlap, so it would solve the same ones many times.'}],
  ['dp', 'A thief can carry 10 kg, and has to choose among 100 objects with whole weights, which cannot be broken.', 'It is the 0/1 knapsack with a small capacity: the table has only 100 × 10 cells.', {greedy: 'It is optimal only if the objects can be broken.', brute: 'There are 2^(100) subsets.', bnb: 'It would work, but with such a small capacity the table is simpler and always fast.'}],
  ['dp', 'How many different ways are there to climb 50 steps, going up one or two at a time?', 'The ways for n steps are those for n − 1 plus those for n − 2, as in Fibonacci: the subproblems repeat.', {dc: 'The recursion is correct, but it would repeat the same subproblems more than 10^(10) times.', back: 'It would list them one by one, and there are more than 20,000 million.'}],
  ['back', 'Writing **all** the solutions of a Sudoku that may have several.', 'We want all of them, and a wrong digit is detected early, so whole branches are discarded.', {bnb: 'There is nothing to optimize: any valid solution is as good as another.', brute: 'It would fill the whole board before checking.'}],
  ['back', 'Finding every way of placing 8 queens on a board so that none attacks another.', 'The solution is built row by row, and we go back as soon as a queen is attacked.', {bnb: 'There is no cost to minimize, so there is no bound to calculate.', greedy: 'Placing each queen in the first free column gets stuck, and greedy never goes back.'}],
  ['back', 'Making a timetable that respects many restrictions. Any valid one will do.', 'It is a problem of restrictions: decide step by step, and go back when one is broken.', {greedy: 'Without going back, an early decision may make the rest impossible.', dp: 'The states do not repeat enough to be worth storing.'}],
  ['bnb', 'The shortest tour that visits 30 cities and returns to the start. It must be exactly the best one.', 'It is an optimization problem with no known fast algorithm, and there are good bounds to prune.', {greedy: 'Going always to the closest city is fast, but it does not guarantee the best tour.', brute: 'There are more than 10^(30) tours.', back: 'Without a bound, it would explore far too many partial tours.'}],
  ['bnb', 'Solving a 15-puzzle with the fewest possible moves.', 'The distance of each piece to its place gives a good optimistic bound, and the most promising states go first.', {back: 'In depth, it may get lost in very long sequences of moves.', greedy: 'Moving always to what looks closest may get stuck, and does not guarantee the minimum.'}],
  ['bnb', 'Assigning 20 workers to 20 tasks at the lowest cost, when some pairs of workers cannot be on duty at the same time.', 'The restrictions break the fast algorithm for the simple assignment. We need the best solution, and there are bounds.', {brute: 'There are 20! assignments, more than 2 × 10^(18).', greedy: 'Giving each worker the cheapest free task is not always optimal.'}],
  ['brute', 'Checking, once, which three of these 40 numbers add up to 100.', 'There are fewer than 10,000 groups of three. Three loops solve it at once, and they are easy to get right.', {dp: 'It would work, but it is much more than what 9,880 checks need.', bnb: 'It is a small search, with nothing to optimize.'}],
  ['brute', 'Writing a slow but reliable program to test a clever one on small random inputs.', 'What matters here is that it is obviously correct. The speed does not matter.', {dc: 'If it is as complicated as the clever one, it may have the same errors.'}],
];

export const technique = {
  id: 'technique', topic: 'choosing', title: 'Which technique would you try first?', lesson: GUIDE,
  bankSize: PROBLEMS.length,
  make(rng) {
    const [answer, text, signal, why] = rng.pick(PROBLEMS);
    const rest = rng.shuffle(Object.keys(T).filter((k) => k !== answer)).sort((a, b) => (why[b] ? 1 : 0) - (why[a] ? 1 : 0));
    return {
      text: `Which technique would you try first?\n${text}`,
      ...choices(rng, T[answer], rest.map((k) => ({text: T[k], why: why[k] || ''}))),
      explanation: signal,
    };
  },
};

const HARD = '/concepts/synthesis/hard-problems';
const STATEMENTS = [
  // [statement, true?, explanation, topic lesson]
  ['Every problem in P is also in NP.', true, 'If it can be solved fast, a solution can also be checked fast: solve it and compare.'],
  ['NP means “not polynomial”.', false, 'NP says that a solution can be **checked** in polynomial time. Many problems in NP, such as finding a path in a graph, are also easy to solve.'],
  ['It has been proved that no polynomial algorithm exists for the traveling salesman.', false, 'Nobody has found one, and almost everybody believes that there is none, but it has not been proved.'],
  ['If somebody finds a polynomial algorithm for one NP-complete problem, all the problems in NP have one.', true, 'All of them can be translated into it in polynomial time.'],
  ['To show that my problem X is NP-hard, I translate X into a known NP-hard problem.', false, 'It is the other way round: translate the known one **into X**. Then a fast algorithm for X would solve the known one.'],
  ['An NP-hard problem can have instances that are solved very fast.', true, 'NP-hard speaks of the worst case. Small or special instances are solved every day.'],
  ['An NP-hard problem is always in NP.', false, 'NP-hard is only a minimum of difficulty. If it is also in NP, it is called NP-complete.'],
  ['The dynamic programming algorithm for the 0/1 knapsack, O(n · W), proves that P = NP.', false, 'It is pseudo-polynomial: W is a value of the input, and with one more digit the table is 10 times larger.'],
];

const TRAPS = [
  ['analysis', 'An O(n²) algorithm is always slower than an O(n log n) one.', false, 'For small n the constants matter: insertion sort beats Mergesort with a few elements, and libraries use it for them.', '/concepts/analysis-of-algorithms/asymptotic-notation'],
  ['analysis', 'If an algorithm is O(n), it is also O(n²).', true, 'O gives an upper bound. It is correct, although it says less than it could.', '/concepts/analysis-of-algorithms/asymptotic-notation'],
  ['analysis', 'Doubling the speed of the computer lets an O(2^(n)) algorithm solve problems twice as large.', false, 'It only allows **one** more element: 2^(n + 1) is twice 2^(n).', '/concepts/analysis-of-algorithms/growth-rates'],
  ['sorting', 'Insertion sort is linear if the array is already sorted.', true, 'Each element is compared once with the previous one, and nothing moves.', '/concepts/sorting/insertion-sort'],
  ['sorting', 'Selection sort is faster if the array is already sorted.', false, 'It looks for the minimum among all the remaining elements anyway: it always does n(n − 1)/2 comparisons.', '/concepts/sorting/selection-sort'],
  ['sorting', 'No sorting algorithm can be faster than n log n.', false, 'That limit is for the ones that sort by **comparing** elements. Counting sort and radix sort do not compare them.', '/concepts/sorting/sorting-without-comparisons'],
  ['sorting', 'Quicksort needs O(n²) time in the worst case.', true, 'It happens when the pivot is always one of the extremes. Choosing it well makes it very unlikely if the elements are different.', '/concepts/sorting/quicksort'],
  ['dc', 'If a problem is divided into two halves and combining them is linear, the algorithm is O(n log n).', true, 'a = 2, b = 2 and k = 1: every level costs n, and there are log n levels.', '/concepts/divide-and-conquer/analysis'],
  ['dc', 'Divide and conquer is a good choice when the subproblems repeat many times.', false, 'Then the same work is done again and again, as in the recursive Fibonacci. Dynamic programming stores the results.', '/concepts/dynamic-programming/dynamic-programming-method'],
  ['greedy', 'If a greedy algorithm gives the optimum on 1,000 random examples, it is optimal.', false, 'It is a good sign, but not a proof. A single counterexample is enough to show the opposite.', '/concepts/greedy-algorithms/greedy-method'],
  ['greedy', 'Dijkstra’s algorithm works if some edges have negative weights.', false, 'It fixes the closest node for good, and a negative edge could improve it later. For that there is Bellman-Ford.', '/concepts/greedy-algorithms/shortest-paths'],
  ['dp', 'Dynamic programming always needs a table with all the subproblems in memory.', false, 'Often a row, or a couple of variables, is enough, because each value only depends on the last ones.', '/concepts/dynamic-programming/dynamic-programming-method'],
  ['dp', 'The longest path without repeating nodes can be built from the longest paths to the nodes in between.', false, 'It does not have the principle of optimality: two longest pieces may share nodes and not be compatible.', '/concepts/dynamic-programming/dynamic-programming-method#the-principle-of-optimality'],
  ['backtracking', 'Backtracking can solve in polynomial time any problem that brute force solves in exponential time.', false, 'Pruning avoids many states, but in the worst case it is still exponential.', '/concepts/backtracking/backtracking-scheme'],
  ['bnb', 'In a minimization problem, the bound of a node must never be larger than the best solution below it.', true, 'It has to be optimistic. If it were larger, the branch with the optimum could be pruned.', '/concepts/branch-and-bound/branch-and-bound-scheme'],
  ['bnb', 'The tighter the bound, the more nodes are pruned.', true, 'It is closer to the real value, so it shows sooner that a branch cannot improve the best solution.', '/concepts/branch-and-bound/branch-and-bound-scheme'],
  ['basics', 'In a heap with the smallest element at the root, the array is sorted.', false, 'Each parent goes before its children, but two brothers may be in any order.', '/concepts/trees-and-graphs/heaps'],
  ['basics', 'Searching in a binary search tree always costs O(log n).', false, 'It costs its height. If the elements arrive in order, the tree becomes a list, and it is linear.', '/concepts/trees-and-graphs/trees'],
  ['basics', 'A depth-first search finds the path with the fewest edges.', false, 'It finds **a** path. The one with the fewest edges is found by breadth-first search.', '/concepts/trees-and-graphs/graphs'],
  ['brute', 'Two pointers can look for a pair with a given sum in any array.', false, 'The array has to be sorted. If not, the reasoning that discards one end is not valid.', '/concepts/brute-force/avoiding-repeated-work'],
  ['brute', 'If a computer is 1,000 times faster, an exhaustive search over subsets can handle about 10 more elements.', true, '2^(10) is about 1,000.', '/concepts/brute-force/brute-force-and-exhaustive-search'],
  ['parallel', 'With twice as many processors, a program always takes half the time.', false, 'The sequential part does not get faster, and creating and coordinating the tasks also costs time.', '/concepts/parallel-algorithms/parallel-performance'],
  ['parallel', 'Running an algorithm on 8 processors changes its complexity.', false, 'The time is divided at most by 8, which is a constant.', '/concepts/parallel-algorithms/parallel-performance'],
  ['analysis', 'If an operation has an amortized cost of O(1), no call to it can take longer than a constant time.', false, 'One call may be very expensive. The promise is about the **sum** of any long sequence.', '/concepts/analysis-of-algorithms/amortized-analysis'],
  ['backtracking', 'Alpha-beta pruning may give a worse result than minimax, because it does not look at the whole tree.', false, 'It gives exactly the same value. What it does not look at cannot change the result.', '/concepts/backtracking/games-and-minimax'],
  ['large', 'If a Bloom filter says that an element is not in the set, it is certain.', true, 'Adding an element sets all its bits to 1, so a 0 proves that it was never added. The mistakes are only possible in the “yes”.', '/concepts/large-data-and-online-decisions/data-that-passes-once#bloom-filters-remembering-without-storing'],
  ['large', 'Two programs that do the same number of operations always take about the same time.', false, 'The order in which they read the memory also matters. Going through a matrix by columns can be dozens of times slower.', '/concepts/large-data-and-online-decisions/data-that-does-not-fit'],
  ['large', 'Mergesort is better than Quicksort for a file that does not fit in memory, with a single merge of all the runs.', true, 'Merging only looks at the first element of each run, and reads in order.', '/concepts/large-data-and-online-decisions/data-that-does-not-fit#sorting-a-file-that-does-not-fit'],
  ['large', 'With an LRU cache there are always fewer failures than with any other strategy that does not know the future.', false, 'It is usually good, but for each strategy there are sequences in which another one wins.', '/concepts/large-data-and-online-decisions/deciding-without-the-future'],
  ['advanced', 'A rotation changes the order in which a search tree is read.', false, 'The in-order traversal is the same before and after. Only the heights change.', '/concepts/advanced-data-structures/balanced-trees#rotations'],
  ['advanced', 'An index on (city, age) helps to find the people of a given age in any city.', false, 'It is sorted by city first, so the people of that age are spread over the whole index.', '/concepts/advanced-data-structures/b-trees-and-indexes#it-is-a-sorted-list-with-its-limits'],
  ['advanced', 'All the leaves of a B-tree are at the same depth.', true, 'It only gets taller when the root splits, and then all of them go one level down at the same time.', '/concepts/advanced-data-structures/b-trees-and-indexes#growing-from-the-root'],
  ['advanced', 'Searching for a word in a trie takes longer when there are more words in it.', false, 'It takes one step per letter of the word, however many words there are.', '/concepts/advanced-data-structures/tries'],
  ['further', 'If we join each strongly connected component into a single node, the graph that is left may have cycles.', false, 'If there were a cycle among them, all its components would be only one.', '/concepts/graphs-text-and-geometry/strongly-connected-components'],
  ['further', 'The maximum flow of a network can never be greater than the capacity of any cut.', true, 'Everything that arrives has to cross the cut. And there is always a cut that is exactly equal: the minimum one.', '/concepts/graphs-text-and-geometry/maximum-flow#the-minimum-cut-the-proof-of-the-bottleneck'],
  ['further', 'With normal text, Knuth–Morris–Pratt is always faster than brute force.', false, 'Brute force almost always fails at the first letter, and does less work per letter. KMP wins with repetitive texts, and is a guarantee.', '/concepts/graphs-text-and-geometry/searching-in-text#which-one-do-i-use'],
  ['further', 'If two texts have the same hash, they are the same text.', false, 'It may be a collision. That is why Rabin–Karp checks the letters.', '/concepts/graphs-text-and-geometry/searching-in-text#rabinkarp-comparing-numbers'],
  ['random', 'A Las Vegas algorithm may give a wrong answer, with a small probability.', false, 'That is a Monte Carlo one. A Las Vegas algorithm is always right, and what depends on chance is its time.', '/concepts/randomness-and-approximation/randomized-algorithms'],
  ['random', 'If Miller–Rabin says that a number is not prime, it is certain.', true, 'It has found a witness, which proves it. The mistakes are only possible when it says “probably prime”.', '/concepts/randomness-and-approximation/randomized-algorithms#millerrabin'],
  ['random', 'An approximation algorithm of ratio 2 usually gives solutions that cost twice the best one.', false, '2 is the limit for the worst case. In practice it is often much closer.', '/concepts/randomness-and-approximation/approximation-algorithms'],
  ['random', 'Simulated annealing sometimes moves to a worse solution on purpose.', true, 'It is the only way of getting out of a local optimum.', '/concepts/randomness-and-approximation/local-search#getting-out-of-the-valley'],
];

const trueFalse = (statement, isTrue, explanation, lesson) => ({
  text: `True or false?\n${statement}`,
  kind: 'choice', options: [{text: 'True', why: ''}, {text: 'False', why: ''}], correct: isTrue ? 0 : 1, explanation, lesson,
});

export const hardProblems = {
  id: 'hard-problems', topic: 'choosing', title: 'P, NP and NP-hard', lesson: HARD, bankSize: STATEMENTS.length,
  make(rng) { const [s, t, e] = rng.pick(STATEMENTS); return trueFalse(s, t, e, HARD); },
};

/** One generator per topic, so that the filter by topic works. */
export const TRAP_GENERATORS = [...new Set(TRAPS.map((t) => t[0]))].map((topic) => {
  const own = TRAPS.filter((t) => t[0] === topic);
  return {
    id: `trap-${topic}`, topic, title: 'True or false', lesson: own[0][4], bankSize: own.length,
    make(rng) { const [, s, t, e, l] = rng.pick(own); return trueFalse(s, t, e, l); },
  };
});
