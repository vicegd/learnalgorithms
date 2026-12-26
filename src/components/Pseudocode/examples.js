/** The examples of /pseudocode. They are here because MDX removes the indentation of the text inside a component. */
export const EXAMPLES = {
  sort: `insertionSort(a):                  // sorts a[0..n − 1]
  repeat with i from 1 to n − 1:
    key ← a[i]
    j ← i − 1
    repeat while j ≥ 0 and a[j] > key:
      a[j + 1] ← a[j]              // make room
      j ← j − 1
    a[j + 1] ← key`,
  assign: `total ← 0                     // total takes the value 0
total ← total + a[i]
if total = target: return i   // = compares: ≠ < ≤ > ≥ too
a[i] ↔ a[j]                   // they exchange their values`,
  blocks: `if x < node:
  look on the left
otherwise if x > node:
  look on the right
otherwise: return true`,
  loops: `repeat 3 times:
  roll the die
repeat with i from 0 to n − 1:       // both ends are included
  print a[i]
repeat with i from n − 1 down to 0:  // backwards
  print a[i]
repeat with each neighbor v of u:    // in any order, unless it is said
  visit v
repeat while the queue is not empty: // zero times or more
  take the first one`,
  functions: `gcd(a, b):
  if b = 0: return a
  return gcd(b, remainder of a / b)`,
  divide: `middle ← (left + right) / 2, rounded down
pages ← results / 10, rounded up
if remainder of x / 2 = 0: print x   // x is even`,
  sentences: `prim(graph, start):
  tree ← {start}
  repeat while an edge leaves the tree:
    e ← the cheapest one that leaves   // O(log n), with a heap
    add e, and its new node, to the tree`,
};
