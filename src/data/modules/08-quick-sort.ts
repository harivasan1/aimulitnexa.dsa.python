import { DSAModule } from '../../types/dsa';

export const quickSortModule: DSAModule = {
  id: 'quick-sort',
  order: 8,
  title: 'Quick Sort',
  categoryId: 'sorting',
  categoryName: 'Sorting',
  difficulty: 'Medium',
  estimatedMinutes: 25,
  summary: 'Partition elements around a pivot so smaller values move left and larger values move right.',
  concept:
    'Quick Sort picks a pivot element, rearranges (partitions) the subarray so everything less than or equal to the pivot sits to its left and everything greater sits to its right, then recursively sorts both partitions. Picking the middle element (or a random pivot) avoids worst-case quadratic splits on sorted input.',
  realWorldApplication:
    'High-speed in-memory array sorting with strong CPU cache locality, and its partitioning subroutine powers Quickselect for finding medians and k-th largest elements in O(n) average time.',
  howItWorksSteps: [
    'Copy input into a mutable list a.',
    'Choose a pivot (using the middle index avoids sorted-array degeneration) and swap it to hi.',
    'Maintain boundary index i = lo; scan j from lo to hi - 1.',
    'Whenever a[j] <= pivot, swap a[i] and a[j] and increment i.',
    'Swap the pivot into its final slot i.',
    'Sort [lo, i - 1] and [i + 1, hi] independently.',
  ],
  pseudocode: `FUNCTION quick_sort(arr):
  a = copy(arr)
  sort_range(a, 0, length(a) - 1)
  RETURN a

FUNCTION partition(a, lo, hi):
  mid = floor((lo + hi) / 2)
  pivot = a[mid]
  SWAP a[mid], a[hi]
  i = lo
  FOR j FROM lo TO hi - 1:
    IF a[j] <= pivot:
      SWAP a[i], a[j]
      i += 1
  SWAP a[i], a[hi]
  RETURN i`,
  pythonImplementation: `def quick_sort(arr: list[int]) -> list[int]:
    a = list(arr)

    def _partition(lo: int, hi: int) -> int:
        # Middle-element pivot prevents O(n^2) on already-sorted input
        mid = (lo + hi) // 2
        pivot = a[mid]
        a[mid], a[hi] = a[hi], a[mid]

        store = lo
        for j in range(lo, hi):
            if a[j] <= pivot:
                a[store], a[j] = a[j], a[store]
                store += 1

        a[store], a[hi] = a[hi], a[store]
        return store

    def _sort(lo: int, hi: int) -> None:
        if lo >= hi:
            return
        p = _partition(lo, hi)
        _sort(lo, p - 1)
        _sort(p + 1, hi)

    _sort(0, len(a) - 1)
    return a`,
  timeComplexity: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n²)',
    explanation:
      'Balanced partitions split the range in half each level (O(n log n)). Adversarial pivot choices produce unbalanced O(n) depth, giving O(n²).',
  },
  spaceComplexity: {
    auxiliary: 'O(log n) stack (in-place)',
    explanation:
      'Partitioning happens in place; recursion stack height averages O(log n) (or O(n) worst case without tail-call optimization).',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '[10, 7, 8, 9, 1, 5]', expected: '[1, 5, 7, 8, 9, 10]', note: 'Standard unsorted array.' },
    { kind: 'Empty', input: '[]', expected: '[]', note: 'lo=0 >= hi=-1 returns immediately.' },
    { kind: 'Boundary', input: '[1, 2, 3, 4, 5]', expected: '[1, 2, 3, 4, 5]', note: 'Middle pivot splits evenly.' },
    { kind: 'Duplicate', input: '[3, 3, 1, 3, 2]', expected: '[1, 2, 3, 3, 3]', note: 'Duplicates handled cleanly.' },
    { kind: 'Boundary', input: '[42]', expected: '[42]', note: 'Single element.' },
  ],
  optimizedAlternative: {
    title: 'Three-Way Partitioning (Dutch National Flag) & Introsort',
    description:
      'Arrays with massive duplicate values sort in O(n) with 3-way partitioning (< pivot, == pivot, > pivot). Introsort switches to Heapsort if recursion depth exceeds 2·log₂(n).',
    complexity: 'O(n log n) guaranteed with Introsort',
  },
  practiceLinks: [
    { label: 'LeetCode 912: Sort an Array', url: 'https://leetcode.com/problems/sort-an-array/' },
    { label: 'LeetCode 215: Kth Largest Element (Quickselect)', url: 'https://leetcode.com/problems/kth-largest-element-in-an-array/' },
  ],
  visualizerId: 'quick-sort',
  problem: {
    title: 'In-Place Pivot Sort',
    scenario:
      'Implement Quick Sort using a middle-element (or randomized) pivot partitioning scheme to sort integer arrays in ascending order.',
    difficulty: 'Medium',
    inputFormat: 'arr: list[int]',
    outputFormat: 'list[int] — sorted ascending copy of arr.',
    constraints: ['0 <= len(arr) <= 50000', '-10^9 <= arr[i] <= 10^9'],
    examples: [
      {
        input: 'arr = [10, 7, 8, 9, 1, 5]',
        output: '[1, 5, 7, 8, 9, 10]',
        explanation: 'Elements are partitioned around chosen pivots until fully sorted.',
      },
      {
        input: 'arr = [2, 0, 2, 1, 1, 0]',
        output: '[0, 0, 1, 1, 2, 2]',
        explanation: 'Handles repeated values accurately.',
      },
    ],
    entryFunction: 'quick_sort',
    starterCode: `def quick_sort(arr):
    """Return a sorted copy of arr using Quick Sort."""
    # Implement partitioning and sorting here
    pass
`,
    referenceSolution: `def quick_sort(arr):
    a = list(arr)
    if len(a) <= 1:
        return a
    stack = [(0, len(a) - 1)]
    while stack:
        lo, hi = stack.pop()
        if lo >= hi:
            continue
        mid = (lo + hi) // 2
        pivot = a[mid]
        a[mid], a[hi] = a[hi], a[mid]
        store = lo
        for j in range(lo, hi):
            if a[j] <= pivot:
                a[store], a[j] = a[j], a[store]
                store += 1
        a[store], a[hi] = a[hi], a[store]
        if store - 1 - lo > hi - (store + 1):
            stack.append((lo, store - 1))
            stack.append((store + 1, hi))
        else:
            stack.append((store + 1, hi))
            stack.append((lo, store - 1))
    return a
`,
    hints: [
      'Avoid picking the first/last element unconditionally as pivot so sorted inputs stay fast.',
      'Swap the chosen pivot to hi during Lomuto partitioning, then swap it into store at the end.',
      'Remember to exclude the settled pivot index from both subranges: [lo, p - 1] and [p + 1, hi].',
    ],
    visibleTests: [
      { inputDisplay: '[10, 7, 8, 9, 1, 5]', argsJson: '[[10,7,8,9,1,5]]', expectedJson: '[1,5,7,8,9,10]' },
      { inputDisplay: '[]', argsJson: '[[]]', expectedJson: '[]' },
      { inputDisplay: '[1, 2, 3, 4, 5]', argsJson: '[[1,2,3,4,5]]', expectedJson: '[1,2,3,4,5]' },
      { inputDisplay: '[2, 0, 2, 1, 1, 0]', argsJson: '[[2,0,2,1,1,0]]', expectedJson: '[0,0,1,1,2,2]' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[42]]', expectedJson: '[42]' },
      { inputDisplay: 'hidden', argsJson: '[[9,8,7,6,5,4,3,2,1]]', expectedJson: '[1,2,3,4,5,6,7,8,9]' },
      { inputDisplay: 'hidden', argsJson: '[[-5, 12, -5, 0, 3]]', expectedJson: '[-5,-5,0,3,12]' },
      { inputDisplay: 'hidden', argsJson: '[[7,7,7,7]]', expectedJson: '[7,7,7,7]' },
    ],
    relatedTopics: ['Sorting', 'Divide and Conquer', 'Partitioning'],
  },
};
