/**
 * The pseudocode of each algorithm of /visualizer, and what it costs. A line that
 * ends with @name is highlighted in the frames whose `line` is that name. The
 * test tests/visualizer.test.mjs checks that no name is missing.
 */
const code = (text) => text.trim().split('\n').map((l) => { const [, body, tag] = l.match(/^(.*?)(?:\s*@(\w+))?$/); return {text: body, tag}; });

const N2 = 'O(n²)'; const NLOGN = 'O(n log n)'; const GRAPH = 'O(n + m)';

export const CODE = {
  bubble: {best: 'O(n)', average: N2, worst: N2, memory: 'O(1)', stable: true, code: code(`
bubbleSort(a):
  for i ← 1 to n − 1:
    for j ← n − 1 down to i:
      if a[j − 1] > a[j]:            @cmp
        exchange a[j − 1] and a[j]   @swap
    if nothing was exchanged: stop   @pass`)},
  insertion: {best: 'O(n)', average: N2, worst: N2, memory: 'O(1)', stable: true, code: code(`
insertionSort(a):
  for i ← 1 to n − 1:
    key ← a[i];  j ← i − 1           @take
    while j ≥ 0 and a[j] > key:      @cmp
      a[j + 1] ← a[j];  j ← j − 1    @move
    a[j + 1] ← key                   @pass`)},
  selection: {best: N2, average: N2, worst: N2, memory: 'O(1)', stable: false, code: code(`
selectionSort(a):
  for i ← 0 to n − 2:                @pass
    min ← i
    for j ← i + 1 to n − 1:
      if a[j] < a[min]: min ← j      @cmp
    exchange a[i] and a[min]         @swap`)},
  shell: {best: NLOGN, average: 'depends on the gaps', worst: N2, memory: 'O(1)', stable: false, code: code(`
shellSort(a):
  gap ← n / 2
  while gap > 0:                     @gap
    for i ← gap to n − 1:
      key ← a[i];  j ← i − gap
      while j ≥ 0 and a[j] > key:    @cmp
        a[j + gap] ← a[j]            @move
        j ← j − gap
      a[j + gap] ← key
    gap ← gap / 2                    @pass`)},
  heap: {best: NLOGN, average: NLOGN, worst: NLOGN, memory: 'O(1)', stable: false, code: code(`
heapSort(a):
  for i ← n / 2 − 1 down to 0:       @built
    sink(i, n)
  for last ← n − 1 down to 1:
    exchange a[0] and a[last]        @out
    sink(0, last)                    @pass

sink(parent, size):
  while parent has a child:
    child ← the larger child         @child
    if a[parent] ≥ a[child]: return  @cmp
    exchange a[parent] and a[child]  @swap
    parent ← child`)},
  merge: {best: NLOGN, average: NLOGN, worst: NLOGN, memory: 'O(n)', stable: true, code: code(`
mergeSort(left, right):
  if left ≥ right: return
  center ← (left + right) / 2
  mergeSort(left, center)
  mergeSort(center + 1, right)
  while both halves have elements:   @merge
    take the smaller of the first    @take
  copy the elements that are left    @rest`)},
  quick: {best: NLOGN, average: NLOGN, worst: N2, memory: 'O(log n)', stable: false, code: code(`
quickSort(left, right):              @call
  order first, center and last       @median
  if there are 3 or fewer: return    @small
  hide the pivot at the end          @hide
  i ← left;  j ← right − 1
  repeat:
    while a[i] ≤ pivot: i ← i + 1    @i
    while a[j] ≥ pivot: j ← j − 1    @j
    if i < j: exchange a[i] and a[j] @swap
  until i and j cross
  exchange a[i] and the pivot        @place
  quickSort(left, i − 1)
  quickSort(i + 1, right)`)},

  bfs: {worst: GRAPH, memory: 'O(n)', code: code(`
bfs(start):
  mark start;  queue ← [start]       @init
  while the queue is not empty:
    u ← first one of the queue       @take
    for each neighbor v of u:
      if v is not marked:            @old
        mark v
        distance(v) ← distance(u) + 1
        add v to the queue           @new
  return the distances               @end`)},
  dfs: {worst: GRAPH, memory: 'O(n)', code: code(`
visit(u):
  mark u                             @visit
  for each neighbor v of u:          @back
    if v is not marked:              @old
      visit(v)`)},
  topological: {worst: GRAPH, memory: 'O(n)', code: code(`
for each v:
  waiting(v) ← edges that arrive     @count
queue ← nodes with waiting = 0       @ready
while the queue is not empty:
  u ← first one of the queue         @take
  add u to the order
  for each edge u → v:
    waiting(v) ← waiting(v) − 1      @less
    if waiting(v) = 0:
      add v to the queue             @free`)},
  scc: {worst: GRAPH, memory: 'O(n + m)', code: code(`
for each u not visited: first(u)     @one
for each u, from the last to finish: @two
  if u has no component:
    collect(u, a new component)      @done

first(u):
  mark u                             @visit
  for each edge u → v:
    if v is not marked: first(v)     @seen
  u finishes                         @finish

collect(u, c):
  component(u) ← c                   @mark
  for each edge v → u:
    if v has none: collect(v, c)     @other`)},
  dijkstra: {worst: 'O(m log n)', memory: 'O(n + m)', note: 'with a priority queue', code: code(`
distance(v) ← ∞ for each v
distance(start) ← 0                  @init
repeat:
  u ← closest node, not final yet    @take
  u is final
  for each edge u → v of weight w:
    if distance(u) + w < distance(v): @no
      distance(v) ← distance(u) + w  @yes
until no other node can be reached`)},
  prim: {worst: 'O(m log n)', memory: 'O(n + m)', note: 'with a priority queue', code: code(`
tree ← {start}                       @init
while an edge leaves the tree:
  e ← the cheapest one that leaves
  add e, and its new node            @add`)},
  kruskal: {worst: 'O(m log n)', memory: 'O(n)', note: 'with disjoint sets', code: code(`
sort the edges by weight             @sort
each node is a tree
for each edge (u, v):
  if they are in different trees:
    accept it, and join them         @yes
  else: reject it                    @no
until there are n − 1 edges          @end`)},

  knapsack: {worst: 'O(n · W)', memory: 'O(n · W)', code: code(`
T[0][j] ← 0 for each j               @init
for each object i, capacity j:
  if w[i] > j:
    T[i][j] ← T[i−1][j]              @no
  else:
    T[i][j] ← max(T[i−1][j],
          T[i−1][j−w[i]] + v[i])     @max

i ← n;  j ← W                        @back
while i > 0:
  if T[i][j] = T[i−1][j]: leave i    @same
  else: take i;  j ← j − w[i]        @taken
  i ← i − 1`)},
  change: {worst: 'O(n · A)', memory: 'O(n · A)', code: code(`
T[0][j] ← j for each j               @init
for each coin c[i], amount j:
  if c[i] > j:
    T[i][j] ← T[i−1][j]              @no
  else:
    T[i][j] ← min(T[i−1][j],
              1 + T[i][j−c[i]])      @min

i ← last coin;  j ← A                @back
while j > 0:
  if T[i][j] = T[i−1][j]: i ← i − 1  @same
  else: use c[i];  j ← j − c[i]      @taken`)},
  lcs: {worst: 'O(n · m)', memory: 'O(n · m)', code: code(`
T[i][0] ← 0;  T[0][j] ← 0            @init
for each letter a[i], letter b[j]:
  if a[i] = b[j]:
    T[i][j] ← T[i−1][j−1] + 1        @eq
  else:
    T[i][j] ← max(T[i−1][j],
                  T[i][j−1])         @max

walk back from the last cell         @back
  equal letters: take it, diagonal   @taken
  different: to the larger neighbor  @same`)},
  edit: {worst: 'O(n · m)', memory: 'O(n · m)', code: code(`
T[i][0] ← i;  T[0][j] ← j            @init
for each letter a[i], letter b[j]:
  d ← 0 if a[i] = b[j], else 1
  T[i][j] ← min(T[i−1][j−1] + d,
                T[i−1][j] + 1,
                T[i][j−1] + 1)       @min

walk back from the last cell         @back
  to the neighbor that gave it       @step`)},

  queens: {worst: 'O(n!)', memory: 'O(n)', code: code(`
place(j):
  if j = n: it is a solution         @end
  for each row i:
    if a queen attacks (i, j): next  @no
    put a queen in (i, j)            @put
    if place(j + 1): return true
    take the queen away              @back
  return false`)},

  naive: {best: 'O(m)', average: 'O(n + m)', worst: 'O(n · m)', memory: 'O(1)', code: code(`
for shift ← 0 to n − m:              @init
  j ← 0
  while j < m and
        t[shift + j] = p[j]:         @cmp
    j ← j + 1
  if j = m: found at shift           @found
  move one position                  @move`)},
  kmp: {worst: 'O(n + m)', memory: 'O(m)', code: code(`
calculate the borders of p           @init
k ← 0
for each letter t[i]:
  while k > 0 and t[i] ≠ p[k]:
    k ← border[k − 1]                @move
  if t[i] = p[k]: k ← k + 1          @cmp
  if k = m:
    found;  k ← border[m − 1]        @found`)},

  btree: {worst: 'O(log n)', memory: 'O(n)', note: 'to add one key', code: code(`
add(key):
  node ← root
  while node is not a leaf:
    node ← the child for key         @down
  if key is there: stop              @there
  put key in the leaf, in order      @put
  while node has too many keys:
    split it in two halves
    its middle key goes to the parent @split
    node ← parent`)},
};
/** Frames that belong to no line: the beginning and the end. */
export const NO_LINE = new Set([undefined, 'end']);
