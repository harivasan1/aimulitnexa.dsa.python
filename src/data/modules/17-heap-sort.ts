import { DSAModule } from '../../types/dsa';

export const heapSortModule: DSAModule = {
  id: 'heap-sort',
  order: 17,
  title: 'Heap Sort',
  categoryId: 'sorting',
  categoryName: 'Sorting',
  difficulty: 'Medium',
  estimatedMinutes: 25,
  summary: 'Build a binary max-heap in place and repeatedly extract the maximum to guarantee O(n log n) time and O(1) extra space.',
  concept:
    'Heap Sort treats the array as an implicit complete binary tree where parent i has children 2*i + 1 and 2*i + 2. First, it heapifies the array bottom-up into a max-heap so the largest element sits at index 0. Then it repeatedly swaps index 0 with the end of the active heap, shrinks the heap by 1, and sifts the new root down.',
  realWorldApplication:
    'Embedded/real-time systems requiring guaranteed O(n log n) worst-case sorting with O(1) extra memory, and as the fallback phase of C++ Introsort.',
  howItWorksSteps: [
    'Copy input list into a and let n = len(a).',
    'Write sift_down(size, root) to restore the max-heap property downward.',
    'Build the max-heap bottom-up by calling sift_down(n, i) for i from n // 2 - 1 down to 0.',
    'For end from n - 1 down to 1: swap a[0] and a[end], then call sift_down(end, 0).',
    'Return the sorted array a.',
  ],
  pseudocode: `FUNCTION heap_sort(arr):
  a = copy(arr)
  n = length(a)
  FOR i FROM floor(n / 2) - 1 DOWN TO 0:
    sift_down(a, n, i)
  FOR end FROM n - 1 DOWN TO 1:
    SWAP a[0], a[end]
    sift_down(a, end, 0)
  RETURN a

FUNCTION sift_down(a, size, i):
  WHILE TRUE:
    largest = i
    left = 2 * i + 1
    right = 2 * i + 2
    IF left < size AND a[left] > a[largest]: largest = left
    IF right < size AND a[right] > a[largest]: largest = right
    IF largest == i: BREAK
    SWAP a[i], a[largest]
    i = largest`,
  pythonImplementation: `def heap_sort(arr: list[int]) -> list[int]:
    a = list(arr)
    n = len(a)

    def sift_down(size: int, root: int) -> None:
        while True:
            largest = root
            left = 2 * root + 1
            right = 2 * root + 2

            if left < size and a[left] > a[largest]:
                largest = left
            if right < size and a[right] > a[largest]:
                largest = right

            if largest == root:
                break
            a[root], a[largest] = a[largest], a[root]
            root = largest

    # Phase 1: build max-heap in O(n) time
    for i in range(n // 2 - 1, -1, -1):
        sift_down(n, i)

    # Phase 2: extract max element to the sorted suffix one by one
    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]
        sift_down(end, 0)

    return a`,
  timeComplexity: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    explanation:
      'Building the max-heap runs in O(n). Each of the n - 1 extractions calls sift_down on a tree of height at most log₂(n), yielding guaranteed O(n log n).',
  },
  spaceComplexity: {
    auxiliary: 'O(1) in-place / O(n) returning copy',
    explanation:
      'Using an iterative sift_down loop avoids recursion stack frames altogether.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '[12, 11, 13, 5, 6, 7]', expected: '[5, 6, 7, 11, 12, 13]', note: 'Standard heapify + extract.' },
    { kind: 'Empty', input: '[]', expected: '[]', note: 'Empty array handled safely.' },
    { kind: 'Boundary', input: '[42]', expected: '[42]', note: 'Single element.' },
    { kind: 'Duplicate', input: '[5, 3, 5, 1, 3, 5]', expected: '[1, 3, 3, 5, 5, 5]', note: 'Duplicates sorted accurately (unstable).' },
    { kind: 'Boundary', input: '[-10, 0, -2, 8, 3]', expected: '[-10, -2, 0, 3, 8]', note: 'Negatives and zero.' },
  ],
  optimizedAlternative: {
    title: 'Introsort / Timsort',
    description:
      'Heap Sort guarantees worst-case bounds but has weaker CPU cache locality than Quick Sort because jumping to children 2*i + 1 spans distant indices. Introsort runs Quick Sort first and falls back to Heap Sort only on deep recursion.',
    complexity: 'O(n log n) worst with better cache speed',
  },
  practiceLinks: [
    { label: 'LeetCode 912: Sort an Array', url: 'https://leetcode.com/problems/sort-an-array/' },
    { label: 'Python docs: heapq module', url: 'https://docs.python.org/3/library/heapq.html' },
  ],
  visualizerId: 'heap-sort',
  problem: {
    title: 'In-Place Max-Heap Sort',
    scenario:
      'Sort an integer array into ascending order by implementing Heap Sort from scratch using an array-backed binary max-heap and iterative sift-down (do not use sort(), sorted(), or heapq).',
    difficulty: 'Medium',
    inputFormat: 'arr: list[int]',
    outputFormat: 'list[int] — elements sorted ascending.',
    constraints: ['0 <= len(arr) <= 50000', '-10^9 <= arr[i] <= 10^9'],
    examples: [
      {
        input: 'arr = [12, 11, 13, 5, 6, 7]',
        output: '[5, 6, 7, 11, 12, 13]',
        explanation: 'Built into a max-heap, then extracted from largest to smallest.',
      },
      {
        input: 'arr = [4, 10, 3, 5, 1]',
        output: '[1, 3, 4, 5, 10]',
        explanation: 'Sorted ascending in O(n log n).',
      },
    ],
    entryFunction: 'heap_sort',
    starterCode: `def heap_sort(arr):
    """Return a sorted copy of arr using an in-place binary max-heap."""
    # Implement sift_down, build-heap, and extract-max phases here
    pass
`,
    referenceSolution: `def heap_sort(arr):
    a = list(arr)
    n = len(a)

    def sift_down(size, root):
        while True:
            largest = root
            left = 2 * root + 1
            right = 2 * root + 2
            if left < size and a[left] > a[largest]:
                largest = left
            if right < size and a[right] > a[largest]:
                largest = right
            if largest == root:
                break
            a[root], a[largest] = a[largest], a[root]
            root = largest

    for i in range(n // 2 - 1, -1, -1):
        sift_down(n, i)

    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]
        sift_down(end, 0)

    return a
`,
    hints: [
      'For zero-indexed heaps, children of node i live at 2*i + 1 and 2*i + 2.',
      'Start heap construction at index n // 2 - 1 because leaves already satisfy the heap property.',
      'Pass the shrinking boundary end to sift_down so sorted suffix elements are never disturbed.',
    ],
    visibleTests: [
      { inputDisplay: '[12, 11, 13, 5, 6, 7]', argsJson: '[[12,11,13,5,6,7]]', expectedJson: '[5,6,7,11,12,13]' },
      { inputDisplay: '[]', argsJson: '[[]]', expectedJson: '[]' },
      { inputDisplay: '[42]', argsJson: '[[42]]', expectedJson: '[42]' },
      { inputDisplay: '[5, 3, 5, 1, 3, 5]', argsJson: '[[5,3,5,1,3,5]]', expectedJson: '[1,3,3,5,5,5]' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[-10,0,-2,8,3]]', expectedJson: '[-10,-2,0,3,8]' },
      { inputDisplay: 'hidden', argsJson: '[[10,9,8,7,6,5,4,3,2,1]]', expectedJson: '[1,2,3,4,5,6,7,8,9,10]' },
      { inputDisplay: 'hidden', argsJson: '[[1,2,3,4,5]]', expectedJson: '[1,2,3,4,5]' },
      { inputDisplay: 'hidden', argsJson: '[[0,0,-1,1,0]]', expectedJson: '[-1,0,0,0,1]' },
    ],
    relatedTopics: ['Sorting', 'Heaps', 'Binary Trees'],
  },
};
