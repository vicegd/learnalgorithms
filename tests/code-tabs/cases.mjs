// How each <CodeTabs id="..."> block of the site is tested (tests/code-tabs.test.mjs).
//
//   support  code that other cases use (utility classes, interfaces)
//   part     a fragment that is tested inside another case
//   sort     a sorting algorithm: `blocks` are joined inside a class that
//            implements SortingAlgorithm, `extra` adds the methods that the
//            lesson does not show, and the three versions must sort the same
//            inputs to the same result
//   stress   the stress test of the sorting chapter: it must stay silent with a
//            correct algorithm and report a failure with a wrong one
//
// Every id used in the site must appear here, and every id here must exist.

const MERGE = {
  java: `
private void merge(int[] elements, int[] aux, int left, int center, int right) {
    for (int k = left; k <= right; k++) aux[k] = elements[k];
    int i = left, j = center + 1;
    for (int k = left; k <= right; k++) {
        if (i > center) elements[k] = aux[j++];
        else if (j > right) elements[k] = aux[i++];
        else if (aux[j] < aux[i]) elements[k] = aux[j++];
        else elements[k] = aux[i++];
    }
}

public void sort(int[] elements) {
    mergeSort(elements, new int[elements.length], 0, elements.length - 1);
}`,
  python: `
def _merge(self, elements, aux, left, center, right):
    for k in range(left, right + 1):
        aux[k] = elements[k]
    i, j = left, center + 1
    for k in range(left, right + 1):
        if i > center:
            elements[k] = aux[j]; j += 1
        elif j > right:
            elements[k] = aux[i]; i += 1
        elif aux[j] < aux[i]:
            elements[k] = aux[j]; j += 1
        else:
            elements[k] = aux[i]; i += 1

def sort(self, elements):
    self._merge_sort(elements, [0] * len(elements), 0, len(elements) - 1)`,
  javascript: `
merge(elements, aux, left, center, right) {
  for (let k = left; k <= right; k++) aux[k] = elements[k];
  let i = left, j = center + 1;
  for (let k = left; k <= right; k++) {
    if (i > center) elements[k] = aux[j++];
    else if (j > right) elements[k] = aux[i++];
    else if (aux[j] < aux[i]) elements[k] = aux[j++];
    else elements[k] = aux[i++];
  }
}

sort(elements) {
  this.mergeSort(elements, new Array(elements.length).fill(0), 0, elements.length - 1);
}`,
};

const QUICKSORT_ITERATIVE = {
  java: `
private int partition(int[] elements, int left, int right) {
    int center = medianOfThree(elements, left, right);
    int pivot = elements[center];
    Util.swap(elements, center, right);
    int i = left, j = right - 1;
    do {
        while (elements[i] <= pivot && i < right) i++;
        while (elements[j] >= pivot && j > left) j--;
        if (i < j) Util.swap(elements, i, j);
    } while (i < j);
    Util.swap(elements, i, right);
    return i;
}

private void sortSmall(int[] elements, int left, int right) {
    if (left < right) medianOfThree(elements, left, right);
}

public void sort(int[] elements) {
    quickSortIterative(elements, 0, elements.length - 1);
}`,
  python: `
def _partition(self, elements, left, right):
    center = self._median_of_three(elements, left, right)
    pivot = elements[center]
    util.swap(elements, center, right)
    i, j = left, right - 1
    while True:
        while elements[i] <= pivot and i < right:
            i += 1
        while elements[j] >= pivot and j > left:
            j -= 1
        if i >= j:
            break
        util.swap(elements, i, j)
    util.swap(elements, i, right)
    return i

def _sort_small(self, elements, left, right):
    if left < right:
        self._median_of_three(elements, left, right)

def sort(self, elements):
    self._quick_sort_iterative(elements, 0, len(elements) - 1)`,
  javascript: `
partition(elements, left, right) {
  const center = this.medianOfThree(elements, left, right);
  const pivot = elements[center];
  Util.swap(elements, center, right);
  let i = left, j = right - 1;
  do {
    while (elements[i] <= pivot && i < right) i++;
    while (elements[j] >= pivot && j > left) j--;
    if (i < j) Util.swap(elements, i, j);
  } while (i < j);
  Util.swap(elements, i, right);
  return i;
}

sortSmall(elements, left, right) {
  if (left < right) this.medianOfThree(elements, left, right);
}

sort(elements) {
  this.quickSortIterative(elements, 0, elements.length - 1);
}`,
};

export const CASES = {
  'sorting-util': {kind: 'support'},
  'sorting-algorithm-interface': {kind: 'support'},
  'sorting-stress-test': {kind: 'stress'},
  'bubble-sort': {kind: 'sort', blocks: ['bubble-sort']},
  'bubble-sort-sentinel': {kind: 'sort', blocks: ['bubble-sort-sentinel']},
  'bubble-sort-bidirectional': {kind: 'sort', blocks: ['bubble-sort-bidirectional']},
  'insertion-sort': {kind: 'sort', blocks: ['insertion-sort']},
  'binary-insertion-sort': {kind: 'sort', blocks: ['binary-insertion-sort']},
  'selection-sort': {kind: 'sort', blocks: ['selection-sort']},
  'quicksort-median-of-three': {kind: 'part'},
  quicksort: {kind: 'sort', blocks: ['quicksort-median-of-three', 'quicksort']},
  'mergesort-recursion': {kind: 'sort', blocks: ['mergesort-recursion'], extra: MERGE},
  'quicksort-iterative': {
    kind: 'sort',
    blocks: ['quicksort-median-of-three', 'quicksort-iterative'],
    extra: QUICKSORT_ITERATIVE,
  },
};
