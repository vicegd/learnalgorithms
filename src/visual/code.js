/**
 * The pseudocode of each algorithm of /visualizer, and what it costs. Its rules are
 * in /pseudocode, and tests/visualizer.test.mjs checks them. A line that
 * ends with @name is highlighted in the frames whose `line` is that name. The
 * same test checks that no name is missing.
 */
const code = (text) => text.trim().split('\n').map((l) => { const [, body, tag] = l.match(/^(.*?)(?:\s*@(\w+))?$/); return {text: body, tag}; });

const N2 = 'O(n²)'; const NLOGN = 'O(n log n)'; const GRAPH = 'O(n + m)';

export const CODE = {
  bubble: {best: 'O(n)', average: N2, worst: N2, memory: 'O(1)', stable: true, code: code(`
bubbleSort(a)
  repeat i from 1 to n − 1
    repeat j from i to n − 1, backwards
      if a[j − 1] > a[j]             @cmp
        a[j − 1] ↔ a[j]              @swap
    if nothing was exchanged         @pass
      stop`)},
  insertion: {best: 'O(n)', average: N2, worst: N2, memory: 'O(1)', stable: true, code: code(`
insertionSort(a)
  repeat i from 1 to n − 1
    key ← a[i]                       @take
    j ← i − 1
    repeat while j ≥ 0 and a[j] > key @cmp
      a[j + 1] ← a[j]                @move
      j ← j − 1
    a[j + 1] ← key                   @pass`)},
  selection: {best: N2, average: N2, worst: N2, memory: 'O(1)', stable: false, code: code(`
selectionSort(a)
  repeat i from 0 to n − 2           @pass
    min ← i
    repeat j from i + 1 to n − 1
      if a[j] < a[min]               @cmp
        min ← j
    a[i] ↔ a[min]                    @swap`)},
  shell: {best: NLOGN, average: 'depends on the gaps', worst: N2, memory: 'O(1)', stable: false, code: code(`
shellSort(a)
  gap ← n / 2
  repeat while gap > 0               @gap
    repeat i from gap to n − 1
      key ← a[i]
      j ← i − gap
      repeat while j ≥ 0 and a[j] > key @cmp
        a[j + gap] ← a[j]            @move
        j ← j − gap
      a[j + gap] ← key
    gap ← gap / 2                  @pass`)},
  heap: {best: NLOGN, average: NLOGN, worst: NLOGN, memory: 'O(1)', stable: false, code: code(`
heapSort(a)
  repeat each i in parents, backwards @built
    sink(i, n)
  repeat last from 1 to n − 1, backwards
    a[0] ↔ a[last]                   @out
    sink(0, last)                    @pass

sink(parent, size)
  repeat while parent has some below
    child ← the larger of the two    @child
    if a[parent] ≥ a[child]          @cmp
      return
    a[parent] ↔ a[child]             @swap
    parent ← child`)},
  merge: {best: NLOGN, average: NLOGN, worst: NLOGN, memory: 'O(n)', stable: true, code: code(`
mergeSort(left, right)
  if left ≥ right
    return
  center ← (left + right) / 2
  mergeSort(left, center)
  mergeSort(center + 1, right)
  repeat while both halves have some @merge
    take the smaller of the first    @take
  copy the elements that remain      @rest`)},
  quick: {best: NLOGN, average: NLOGN, worst: N2, memory: 'O(log n)', stable: false, code: code(`
quickSort(left, right)               @call
  order first, center and last       @median
  if there are at most 3             @small
    return
  hide the pivot at the end          @hide
  i ← left
  j ← right − 1
  repeat while i < j
    repeat while a[i] ≤ pivot        @i
      i ← i + 1
    repeat while a[j] ≥ pivot        @j
      j ← j − 1
    if i < j
      a[i] ↔ a[j]                    @swap
  a[i] ↔ the pivot                   @place
  quickSort(left, i − 1)
  quickSort(i + 1, right)`)},

  bfs: {worst: GRAPH, memory: 'O(n)', code: code(`
bfs(start)
  mark start, and put it in the queue @init
  repeat while the queue is not empty
    u ← first one of the queue       @take
    repeat each v in the neighbors of u
      if v is not marked             @old
        mark v
        distance[v] ← distance[u] + 1
        add v to the queue           @new
  return the distances               @end`)},
  dfs: {worst: GRAPH, memory: 'O(n)', code: code(`
visit(u)
  mark u                             @visit
  repeat each v in the neighbors of u @back
    if v is not marked               @old
      visit(v)`)},
  topological: {worst: GRAPH, memory: 'O(n)', code: code(`
repeat each v in the graph
  waiting[v] ← edges that arrive     @count
queue ← nodes with waiting = 0       @ready
repeat while queue is not empty
  u ← first one of queue             @take
  add u to the order
  repeat each v in the neighbors of u
    waiting[v] ← waiting[v] − 1      @less
    if waiting[v] = 0
      add v to queue                 @free`)},
  scc: {worst: GRAPH, memory: 'O(n + m)', code: code(`
repeat each u in the graph           @one
  if u is not marked
    first(u)
repeat each u in list, backwards     @two
  if u has no component
    collect(u, a new component)      @done

first(u)
  mark u                             @visit
  repeat each v in the neighbors of u
    if v is not marked               @seen
      first(v)
  add u to list                      @finish

collect(u, c)
  component[u] ← c                   @mark
  repeat each v in those going to u
    if v has no component            @other
      collect(v, c)`)},
  dijkstra: {worst: 'O(m log n)', memory: 'O(n + m)', note: 'with a priority queue', code: code(`
distance[v] ← ∞ in every v
distance[start] ← 0                  @init
repeat while a node can be reached
  u ← closest node, not final yet    @take
  u is final
  repeat each v in the neighbors of u
    new ← distance[u] + weight[u][v]
    if new < distance[v]             @no
      distance[v] ← new              @yes`)},
  prim: {worst: 'O(m log n)', memory: 'O(n + m)', note: 'with a priority queue', code: code(`
tree ← {start}                       @init
repeat while an edge leaves the tree
  e ← the cheapest one that leaves
  add e, and its new node            @add`)},
  kruskal: {worst: 'O(m log n)', memory: 'O(n)', note: 'with disjoint sets', code: code(`
sort the edges by weight             @sort
each node is a tree
repeat each (u, v) in the edges
  if they are in different trees
    accept it, and join them         @yes
  otherwise
    reject it                        @no
  if there are n − 1 edges           @end
    stop`)},

  knapsack: {worst: 'O(n · W)', memory: 'O(n · W)', code: code(`
T[0][j] ← 0 in every j               @init
repeat i from 1 to n
  w ← weight of object i
  v ← value of object i
  repeat j from 0 to W
    if w > j
      T[i][j] ← T[i−1][j]            @no
    otherwise
      T[i][j] ← max(T[i−1][j],
                    T[i−1][j−w] + v) @max

i ← n                                @back
j ← W
repeat while i > 0
  if T[i][j] = T[i−1][j]             @same
    leave object i
  otherwise                          @taken
    take object i
    j ← j − weight of object i
  i ← i − 1`)},
  change: {worst: 'O(n · A)', memory: 'O(n · A)', code: code(`
T[0][j] ← j in every j               @init
repeat i from 1 to last coin
  c ← value of coin i
  repeat j from 0 to A
    if c > j
      T[i][j] ← T[i−1][j]            @no
    otherwise
      T[i][j] ← min(T[i−1][j],
                    1 + T[i][j−c])   @min

i ← last coin                        @back
j ← A
repeat while j > 0
  if T[i][j] = T[i−1][j]             @same
    i ← i − 1
  otherwise                          @taken
    use coin i
    j ← j − value of coin i`)},
  lcs: {worst: 'O(n · m)', memory: 'O(n · m)', code: code(`
T[i][0] ← 0 in every i               @init
T[0][j] ← 0 in every j
repeat i from 1 to n
  repeat j from 1 to m
    if a[i − 1] = b[j − 1]
      T[i][j] ← T[i−1][j−1] + 1      @eq
    otherwise
      T[i][j] ← max(T[i−1][j],
                    T[i][j−1])       @max

i ← n                                @back
j ← m
repeat while i > 0 and j > 0
  if a[i − 1] = b[j − 1]             @taken
    take the letter, go in diagonal
  otherwise                          @same
    go to the larger neighbor`)},
  edit: {worst: 'O(n · m)', memory: 'O(n · m)', code: code(`
T[i][0] ← i in every i               @init
T[0][j] ← j in every j
repeat i from 1 to n
  repeat j from 1 to m
    d ← 1
    if a[i − 1] = b[j − 1]
      d ← 0
    T[i][j] ← min(T[i−1][j−1] + d,
                  T[i−1][j] + 1,
                  T[i][j−1] + 1)     @min

i ← n                                @back
j ← m
repeat while i > 0 or j > 0
  go to the neighbor that gave it    @step`)},

  queens: {worst: 'O(n!)', memory: 'O(n)', code: code(`
place(j)
  if j = n                           @end
    return true
  repeat i from 0 to n − 1
    if a queen attacks (i, j)        @no
      skip
    put a queen in (i, j)            @put
    if place(j + 1)
      return true
    take the queen away              @back
  return false`)},

  naive: {best: 'O(m)', average: 'O(n + m)', worst: 'O(n · m)', memory: 'O(1)', code: code(`
repeat shift from 0 to n − m         @init
  j ← 0
  repeat while j < m and
               t[shift + j] = p[j]   @cmp
    j ← j + 1
  if j = m
    show shift                       @found
  move one position                  @move`)},
  kmp: {worst: 'O(n + m)', memory: 'O(m)', code: code(`
calculate the borders of p           @init
k ← 0
repeat i from 0 to n − 1
  repeat while k > 0 and t[i] ≠ p[k]
    k ← border[k − 1]                @move
  if t[i] = p[k]                     @cmp
    k ← k + 1
  if k = m                           @found
    show i − m + 1
    k ← border[m − 1]`)},

  btree: {worst: 'O(log n)', memory: 'O(n)', note: 'to add one key', code: code(`
add(key)
  node ← root
  repeat while node is not a leaf
    node ← the child for key         @down
  if key is there                    @there
    return
  put key in the leaf, in order      @put
  repeat while node has too many keys
    split it in two halves
    its middle key goes to the parent @split
    node ← parent`)},

  sequential: {best: 'O(1)', average: 'O(n)', worst: 'O(n)', memory: 'O(1)', code: code(`
search(a, value)
  i ← 0                              @init
  repeat while i < n and a[i] ≠ value @cmp
    i ← i + 1
  if i = n
    return not found                 @no
  return i                           @yes`)},
  binary: {best: 'O(1)', average: 'O(log n)', worst: 'O(log n)', memory: 'O(1)', note: 'only if it is sorted', code: code(`
search(a, value)
  left ← 0                           @init
  right ← n − 1
  repeat while left ≤ right
    k ← (left + right) / 2         @middle
    if a[k] = value                  @yes
      return k
    if value > a[k]
      left ← k + 1                   @right
    otherwise
      right ← k − 1                  @left
  return not found                   @no`)},
  pairs: {worst: 'O(n)', memory: 'O(1)', note: 'only if it is sorted', code: code(`
pairWithSum(a, target)
  low ← 0                            @init
  high ← n − 1
  repeat while low < high
    total ← a[low] + a[high]         @cmp
    if total = target
      return low, high               @yes
    if total < target
      low ← low + 1                  @low
    otherwise
      high ← high − 1                @high
  return not found                   @no`)},
  window: {worst: 'O(n)', memory: 'O(1)', code: code(`
bestWindow(a, k)
  total ← sum of the first k         @init
  best ← total
  repeat i from k to n − 1
    total ← total + a[i] − a[i − k]  @move
    if total > best                  @best
      best ← total
  return best                        @end`)},
  subarray: {worst: 'O(n)', memory: 'O(1)', code: code(`
maxSubarray(a)
  here ← a[0]                        @init
  best ← a[0]
  repeat i from 1 to n − 1
    here ← max(a[i], here + a[i])    @step
    best ← max(best, here)
  return best                        @end`)},
  counting: {worst: 'O(n + k)', memory: 'O(k)', note: 'k: how many values are possible', code: code(`
countingSort(a, k)
  count ← k zeros                    @init
  repeat each x in a
    count[x] ← count[x] + 1          @count
  position ← 0
  repeat x from 0 to k − 1           @none
    repeat count[x] times
      a[position] ← x                @write
      position ← position + 1`)},

  hash: {best: 'O(1)', average: 'O(1)', worst: 'O(n)', memory: 'O(n)', note: 'to add or look for one element', code: code(`
table ← 7 lists of nothing           @init
size ← 0

place(x)
  return remainder of x / length

add(x)
  list ← table[place(x)]             @place
  if x is in list                    @there
    return
  if size = length
    double the table, plus one
    put every element again          @grow
  put x in table[place(x)]           @put
  size ← size + 1

contains(x)
  list ← table[place(x)]             @look
  return x is in list                @answer`)},
  bst: {best: 'O(1)', average: 'O(log n)', worst: 'O(n)', memory: 'O(n)', note: 'to look for one element', code: code(`
root ← empty                         @init

add(x)
  node ← root
  repeat while node is not empty
    if x = node                      @there
      return
    node ← its left or right child   @down
  put x in that place                @put

contains(x)
  node ← root
  repeat while node is not empty
    if x = node                      @yes
      return true
    node ← its left or right child   @look
  return false                       @no`)},
  avl: {worst: 'O(log n)', memory: 'O(n)', note: 'to add one element', code: code(`
add(x)
  go down, as in a search tree       @init
  if x is there                      @there
    return
  put x in its place                 @put
  repeat each node in path, backwards
    compare its two heights          @check
    if they differ in more than 1
      if the middle is the tall part
        rotate the child first       @double
      rotate node                    @rotate`)},
  sets: {worst: 'O(log n)', memory: 'O(n)', note: 'almost O(1) on average, in many operations', code: code(`
parent[i] ← i in every i             @init
size[i] ← 1 in every i

find(a)
  repeat while parent[a] ≠ a
    parent[a] ← parent[parent[a]]    @halve
    a ← parent[a]                    @up
  return a

union(a, b)
  ra ← find(a)                       @union
  rb ← find(b)
  if ra = rb                         @same
    return
  if size[ra] < size[rb]
    ra ↔ rb
  parent[rb] ← ra                    @hang
  size[ra] ← size[ra] + size[rb]`)},

  calls: {worst: 'O(φⁿ)', memory: 'O(n)', note: 'φ ≈ 1.618', code: code(`
ways(n)
  if n ≤ 1                           @base
    return 1
  a ← ways(n − 1)                    @call
  b ← ways(n − 2)
  return a + b                       @sum`)},
  memo: {worst: 'O(n)', memory: 'O(n)', code: code(`
ways(n)
  if n ≤ 1                           @base
    return 1
  if memory has n
    return memory[n]                 @known
  a ← ways(n − 1)                    @call
  b ← ways(n − 2)
  memory[n] ← a + b                  @sum
  return memory[n]`)},
  hanoi: {worst: 'O(2ⁿ)', memory: 'O(n)', code: code(`
move(n, source, work, target)
  if n = 1
    move the disc to target          @one
  otherwise
    move(n − 1, source, target, work) @call
    move the disc to target          @big
    move(n − 1, work, source, target)`)},

  bellman: {worst: 'O(n · m)', memory: 'O(n)', code: code(`
distance[v] ← ∞ in every v           @init
distance[start] ← 0
repeat n times
  repeat each (u, v, w) in the edges
    if distance[u] + w < distance[v] @no
      distance[v] ← distance[u] + w  @yes
  if nothing has changed             @stop
    return the distances
there is a negative cycle            @cycle`)},
  floyd: {worst: 'O(n³)', memory: 'O(n²)', code: code(`
d ← the matrix with the edges        @init
repeat k from 0 to n − 1             @k
  repeat i from 0 to n − 1
    repeat j from 0 to n − 1
      new ← d[i][k] + d[k][j]
      if new < d[i][j]               @no
        d[i][j] ← new                @yes`)},
  activities: {worst: NLOGN, memory: 'O(n)', code: code(`
sort the requests by their end       @sort
free ← −∞
repeat each (start, end) in requests
  if start ≥ free                    @no
    accept it
    free ← end                       @yes`)},
  huffman: {worst: NLOGN, memory: 'O(n)', note: 'n different letters', code: code(`
count the letters                    @count
queue ← one tree for each letter
repeat while there are 2 or more trees
  a, b ← the two least frequent      @take
  join them in a new tree
  put it in queue, with a + b        @join
one side is 0, the other side, 1     @one
code ← the path from the root        @codes`)},

  subsets: {worst: 'O(2ⁿ)', memory: 'O(n)', code: code(`
subsets(level, total)                @start
  if total = target
    show the subset                  @found
    return
  if level = n
    return
  if total + v[level] ≤ target       @much
    subsets(level + 1,
            total + v[level])        @take
  if total + remaining[level + 1]
     ≥ target                        @little
    subsets(level + 1, total)        @leave`)},
  alphabeta: {best: 'O(√(bᵈ))', average: 'depends on the order', worst: 'O(bᵈ)', memory: 'O(d)', note: 'b moves, d levels', code: code(`
alpha ← −∞                           @init
beta ← ∞

value(node)
  repeat each child in node          @rival
    x ← value(child)
    if it is my turn
      alpha ← max(alpha, x)          @best
    otherwise
      beta ← min(beta, x)            @leaf
    if alpha ≥ beta                  @cut
      stop
  return alpha or beta, by the turn`)},
  assignment: {worst: 'O(n!)', memory: 'O(n!)', note: 'in practice, far fewer nodes', code: code(`
limit ← the cheaper diagonal         @limit
live ← the root
repeat while live is not empty
  node ← the best bound in live      @expand
  if its bound ≥ limit               @stop
    stop
  repeat each child in node
    if child is complete
      limit ← min(limit, its cost)   @solution
    otherwise if its bound < limit   @prune
      put it in live                 @child`)},

  prefix: {worst: 'O(n)', memory: 'O(n)', note: 'and then, O(1) for each question', code: code(`
prefix[0] ← 0                        @init
repeat i from 0 to n − 1
  prefix[i + 1] ← prefix[i] + a[i]   @add

sum(from, to)                        @ask
  return prefix[to + 1]
         − prefix[from]              @answer`)},
  letters: {worst: 'O(n)', memory: 'O(n)', code: code(`
longestRun(text)
  start ← 0                          @init
  best ← 0
  repeat end from 0 to n − 1
    c ← text[end]
    if c is already in the window    @repeated
      start ← just after that c
    remember this position of c      @enter
    best ← max(best, end − start + 1) @best
  return best                        @end`)},
  quickselect: {best: 'O(n)', average: 'O(n)', worst: N2, memory: 'O(1)', code: code(`
select(left, right, k)               @init
  if left = right                    @one
    return a[left]
  pivot ← the one in the center      @pivot
  repeat each x in the other elements
    if x ≤ pivot
      x goes before it               @small
    otherwise
      x stays after it               @large
  p ← final position of pivot        @place
  if p = k                           @found
    return pivot
  if p > k
    return select(left, p − 1, k)    @left
  return select(p + 1, right, k)     @right`)},
  radix: {worst: 'O(d · n)', memory: 'O(n)', note: 'd digits', stable: true, code: code(`
radixSort(a)
  queues ← ten, with nothing         @init
  repeat each d in digits, backwards
    repeat each x in a
      put x in the queue of its digit d @put
    a ← all the queues, in order     @collect`)},

  brackets: {worst: 'O(n)', memory: 'O(n)', code: code(`
isBalanced(text)
  stack ← empty                      @init
  repeat each c in text
    if c opens
      push c                         @push
    otherwise
      if stack is empty              @empty
        return false
      take the top out of stack      @pop
      if it does not match c         @different
        return false
  return stack is empty              @end`)},
  priority: {worst: 'O(log n)', memory: 'O(n)', note: 'to add or remove one element', code: code(`
the root is a[0], the smallest       @init

add(x)
  put x at the end                   @add
  repeat while x < its parent        @stay
    x ↔ its parent                   @up

removeSmallest()
  take a[0] out                      @remove
  put the last one in a[0], as x     @root
  repeat while x > its smaller child @fits
    x ↔ its smaller child            @down`)},
  trie: {worst: 'O(L)', memory: 'O(all the letters)', note: 'a word of L letters', code: code(`
root ← a node with no children       @init

add(word)
  node ← root
  repeat each letter in word
    if node has no child for letter
      make that child                @new
    node ← that child                @walk
  mark node as the end of word       @mark

startingWith(prefix)
  follow the letters of prefix       @follow
  if there is no way                 @none
    return empty
  return the words below that node   @collect`)},
  fenwick: {worst: 'O(log n)', memory: 'O(n)', note: 'for each sum or change', code: code(`
last(i) is the last 1 of i, in binary @init

prefix(i)
  total ← 0
  repeat while i > 0
    total ← total + tree[i]
    i ← i − last(i)                  @sum
  return total                       @total

add(i, amount)                       @change
  repeat while i ≤ n
    tree[i] ← tree[i] + amount
    i ← i + last(i)                  @add`)},
  segment: {worst: 'O(log n)', memory: 'O(n)', note: 'for each question; O(n) to build it', code: code(`
the values are tree[n..2n − 1]       @init
repeat i from 1 to n − 1, backwards
  tree[i] ← min of its two children  @build

minimum(from, to)                    @ask
  left ← from + n
  right ← to + n + 1
  best ← ∞
  repeat while left < right
    if left is odd
      best ← min(best, tree[left])
      left ← left + 1                @left
    if right is odd
      right ← right − 1
      best ← min(best, tree[right])  @right
    left ← left / 2
    right ← right / 2              @up
  return best                        @end`)},
  bloom: {worst: 'O(1)', memory: 'O(bits)', note: 'the words are not stored', code: code(`
bits ← zeros                         @init

add(word)
  repeat each h in the hash functions
    bits[h(word)] ← 1                @add

mayContain(word)
  repeat each h in the hash functions
    if bits[h(word)] = 0             @no
      return false
  return true                        @yes`)},
  lru: {worst: 'O(1)', memory: 'O(places)', note: 'with a hash table and a linked list', code: code(`
cache ← empty                        @init

get(x)
  if x is in cache
    move x to the end                @hit
    return x
  if cache is full
    remove the first one             @out
  bring x, and put it at the end     @put
  return x`)},

  fraction: {worst: NLOGN, memory: 'O(n)', code: code(`
sort by value / weight, with decimals @sort
weight ← 0
repeat each object in the list
  if weight = capacity               @full
    stop
  if object fits
    take it all                      @all
  otherwise
    take the part that fits          @part`)},
  chain: {worst: 'O(n³)', memory: 'O(n²)', code: code(`
cost[i][i] ← 0 in every i            @init
repeat length from 2 to n
  repeat i from 0 to n − length
    j ← i + length − 1
    cost[i][j] ← ∞
    repeat k from i to j − 1
      c ← cost[i][k] + cost[k + 1][j]
          + d[i] · d[k + 1] · d[j + 1] @try
      if c < cost[i][j]
        cost[i][j] ← c               @better`)},
  permutations: {worst: 'O(n!)', memory: 'O(n)', code: code(`
permute(level)                       @start
  if level = n
    show the permutation             @found
    return
  repeat each x in the unused elements
    put x in position level          @choose
    permute(level + 1)
    take x away                      @undo`)},
  coloring: {worst: 'O(mⁿ)', memory: 'O(n)', note: 'm colors; it stops at the first solution', code: code(`
color(v)                             @init
  if v = n                           @end
    return true
  repeat each c in the colors
    if a neighbor of v has c         @no
      skip
    paint v with c                   @paint
    if color(v + 1)
      return true
    take the color away              @erase
  return false                       @none`)},
  sudoku: {worst: 'O(dᶜ)', memory: 'O(c)', note: 'd digits, c empty cells', code: code(`
solve()                              @load
  if there are no free cells
    return true
  repeat v from 1 to 4
    if its row, column or box has v  @no
      skip
    write v in the first free cell   @write
    if solve()
      return true
    erase it                         @erase
  return false                       @back`)},

  flow: {worst: 'O(n · m²)', memory: 'O(n + m)', code: code(`
total ← 0                            @init
repeat while there is a path with room @end
  take the one with the fewest edges @path
  amount ← the room of its worst edge
  send amount along the path
  total ← total + amount             @send`)},
  hull: {worst: NLOGN, memory: 'O(n)', code: code(`
sort the points from left to right   @sort

half(points)                         @half
  stack ← empty
  repeat each p in points
    repeat while p does not turn left @ok
      take the last one out          @pop
    push p                           @push`)},
};
/** Frames that belong to no line: the beginning and the end. */
export const NO_LINE = new Set([undefined, 'end']);
