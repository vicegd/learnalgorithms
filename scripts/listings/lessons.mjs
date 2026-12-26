/**
 * Which code of the lessons belongs to each algorithm of the visualizer, and which
 * of its lines to each line of src/visual/code.js.
 *
 * [ids of <CodeTabs>, {name: piece}]. A piece is a part of the line, written as in
 * Python: `flat` (in ../generate-listings.mjs) removes what changes from one language to
 * another. If the languages differ more, {java, python, javascript}. `piece#2` is
 * the second line that has it. A name with Right at the end is for the frames with
 * `code`, when left and right are in different lines. Several pieces, with |, are tried in order.
 */
export const LESSONS = {
  bubble: [['bubble-sort-sentinel'], {cmp: 'if elements[j - 1] > elements[j]', swap: 'swap(elements, j - 1, j)', pass: 'while has_change and'}],
  insertion: [['insertion-sort'], {take: 'key = elements[i]', cmp: 'while j >= 0', move: 'elements[j + 1] = elements[j]', pass: 'elements[j + 1] = key'}],
  selection: [['selection-sort'], {pass: 'for ', cmp: 'find_pos_min', swap: 'swap('}],
  shell: [['shellsort'], {gap: 'while gap > 0|gap > 0', cmp: 'while j >= 0', move: 'elements[j + gap] = elements[j]', pass: 'gap //= 2|gap /= 2|gap = |gap > 0'}],
  heap: [['heapsort'], {built: 'go_down(elements, i, n)', out: 'swap(elements, 0, n)', pass: 'go_down(elements, 0, n)', child: 'elements[child + 1] > elements[child]', cmp: 'elements[parent] >= elements[child]', swap: 'swap(elements, parent, child)'}],
  merge: [['mergesort-dc', 'mergesort-combine'], {merge: 'while i < len(x) and|while i < x.length and|while i < sizex and', take: 'x[i] <= y[j]', rest: 'while i < len(x)#2|while i < x.length#2|while i < sizex#2'}],
  quick: [['quicksort', 'quicksort-median-of-three'], {call: 'if left >= right', median: 'median_of_three(elements', small: 'right - left >= 3', hide: 'swap(elements, center, right)', i: 'elements[i] <= pivot', j: 'elements[j] >= pivot', swap: 'swap(elements, i, j)', place: 'swap(elements, i, right)'}],
  bfs: [['bfs-distances'], {init: 'distance[start] = 0', take: 'u = pending', old: 'if distance[v] == -1', new: {java: 'pending.add(v)', python: 'pending.append(v)', javascript: 'pending.push(v)'}, end: 'return distance'}],
  dfs: [['dfs-order'], {visit: 'visited[u] = true', back: 'graph[u]', old: 'not visited[v]'}],
  topological: [['topological-order'], {count: 'waiting_for[v] += 1|waiting_for[v]++', ready: 'waiting_for[u] == 0', take: 'u = ready|v of graph[order', less: 'waiting_for[v] -= 1|waiting_for[v]--', free: {java: 'ready.add(v)', python: 'ready.append(v)', javascript: 'push(v)'}}],
  scc: [['strong-components'], {one: 'finish(graph, u, visited', two: 'in reversed(finished)|i = n - 1|finished.length - 1', done: 'if component[u] == -1', visit: 'visited[u] = true', seen: 'finish(graph, v, visited', finish: {java: 'finished.add(u)', python: 'finished.append(u)', javascript: 'finished.push(u)'}, mark: 'component[u] = number', other: 'component[v] == -1'}],
  dijkstra: [['dijkstra'], {init: 'distance[start] = 0', take: 'heappop|pending.poll|done[u] = true', no: '< distance[v]', yes: 'distance[v] = '}],
  prim: [['greedy-prim'], {init: 'dist[0] = 0', add: 'in_tree[u] = true'}],
  queens: [['n-queens-one'], {end: 'if j == n', no: 'not a[i] and|a[i]', put: 'sol[j] = i', back: 'sol[j] = -1'}],
  naive: [['string-matching-naive'], {init: 'for ', cmp: 'while j < m', found: 'if j == m', move: 'for '}],
  kmp: [['kmp'], {init: 'border = borders(pattern)', move: 'matched = border[matched - 1]#2', cmp: 'letter == pattern[matched]|text.charAt(i) == |text[i] ==', found: 'i - matched + 1'}],
  btree: [['b-tree'], {down: 'add(node.children|addto(node.children', there: 'node.keys[i] == key#2|node.keys.get(i) == key#2', put: 'node.keys.insert(i|node.keys.add(i|node.keys.splice(i', split: 'parent.keys.'}],
  sequential: [['sequential-search'], {init: 'i = 0', cmp: 'while i < n', no: 'return false', yes: 'return true'}],
  binary: [['binary-search'], {init: 'right = len(lst) - 1|right = ', middle: 'k = left', yes: 'return true', right: 'left = k + 1', left: 'right = k - 1', no: 'return false'}],
  pairs: [['two-pointers'], {init: 'low, high = 0|low = 0', cmp: 'a[low] + a[high]', yes: 'return [low, high]|{low, high}', low: 'low += 1|low++', high: 'high -= 1|high--', no: 'return none|return null'}],
  window: [['sliding-window-fixed'], {init: 'best = total|best = sum', move: 'a[i - k]', best: 'max(best, total)|max(best, sum)', end: 'return best'}],
  subarray: [['max-subarray-linear'], {init: 'best = a[0]', step: 'max(a[i]', end: 'return best'}],
  counting: [['counting-sort'], {init: 'count = ', count: 'count[x] += 1|count[x]++', none: 'range(k)|x < k', write: '= x'}],
  hash: [['hash-set-chaining'], {init: 'size = 0|table', place: 'def add|boolean add|add(value) {', there: 'if contains(value)', grow: 'grow()', put: 'size += 1|size++', look: 'def contains|boolean contains|contains(value) {', answer: 'return value in|return table'}],
  bst: [['binary-search-tree'], {init: 'root = none|root', there: {java: 'return node', python: 'return node#2', javascript: 'return node'}, down: 'node.left = add', downRight: 'node.right = add', put: 'return node(value)|return new node(value)', yes: 'return true', look: 'node = node.left if|node = value < ', no: 'return false'}],
  avl: [['avl-tree'], {init: 'root = none|root', there: 'elif value > node.value|value > node.value', put: 'return avl_node(value)|return new avl_node(value)', check: 'difference = ', double: 'node.right = rotate_right(node.right)', doubleRight: 'node.left = rotate_left(node.left)', rotate: 'return rotate_left(node)', rotateRight: 'return rotate_right(node)'}],
  sets: [['union-find'], {init: 'size = |size', halve: 'parent[parent[a]]', up: 'a = parent[a]', union: 'find(a)#2|= find(a)', same: 'if root_a == root_b', hang: 'parent[root_b] = root_a'}],
  calls: [['climb-stairs'], {base: 'return 1', call: 'ways(n - 1)', sum: 'ways(n - 1)'}],
  hanoi: [['hanoi'], {one: 'move_disc(source, target)', call: 'move(n_discs - 1, source', big: 'move_disc(source, target)#2'}],
  bellman: [['bellman-ford'], {init: 'distance[start] = 0', no: '< distance[v]', yes: 'distance[v] = ', stop: 'if not changed', cycle: 'return none|return null'}],
  floyd: [['floyd-warshall'], {init: 'n = ', k: 'for k in|k = 0', no: 'd[i][k] < inf', yes: 'd[i][j] = '}],
  activities: [['activity-selection'], {sort: 'arrays.sort(|sorted(', no: 'if activity[0] >=', yes: 'free_from = activity[1]'}],
  subsets: [['subset-sum'], {start: 'def subsets|void subsets|subsets(level, sum)', found: 'print_subset(level)', much: '<= c', take: 'subsets(level + 1, total + v[level])|subsets(level + 1, sum + v[level])', little: 'remaining[level + 1] >=', leave: 'subsets(level + 1, total)#2|subsets(level + 1, sum)#2'}],
};
