/** The examples of /pseudocode. They are here because MDX removes the indentation of the text inside a component. */
export const EXAMPLES = {
  sort: `insertionSort(a):                  // sorts a[0..n − 1]
  for i ← 1 to n − 1:
    key ← a[i]
    j ← i − 1
    while j ≥ 0 and a[j] > key:
      a[j + 1] ← a[j]              // make room
      j ← j − 1
    a[j + 1] ← key`,
  assign: `total ← 0                     // total takes the value 0
total ← total + a[i]
if total = target: return i   // = compares: ≠ < ≤ > ≥ too
exchange a[i] and a[j]`,
  blocks: `if x < node:
  look on the left
else if x > node:
  look on the right
else: return true`,
  repeat: `for i ← 0 to n − 1:           // both ends are included
  print a[i]
for i ← n − 1 down to 0:
  print a[i]
for each neighbor v of u:     // in any order, unless it is said
  visit v
repeat k times:               // when the counter is not needed
  roll the dice
while queue is not empty:     // zero times or more
  take the first one
repeat:                       // once or more
  try again
until it works`,
  functions: `gcd(a, b):
  if b = 0: return a
  return gcd(b, a mod b)`,
  sentences: `prim(graph, start):
  tree ← {start}
  while an edge leaves the tree:
    e ← the cheapest one that leaves   // O(log n), with a heap
    add e, and its new node, to the tree`,
};
