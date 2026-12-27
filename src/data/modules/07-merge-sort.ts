import { DSAModule } from '../../types/dsa';

export const mergeSortModule: DSAModule = {
  id: 'merge-sort',
  order: 7,
  title: 'Merge Sort',
  categoryId: 'sorting',
  categoryName: 'Sorting',
  difficulty: 'Medium',
  estimatedMinutes: 24,
  summary: 'Divide the list in half recursively and merge sorted halves in guaranteed O(n log n) time.',
  concept:
    'Merge Sort applies classic divide-and-conquer: split the array into two halves until subarrays have length 0 or 1 (inherently sorted), then merge adjacent sorted pairs in linear time by always taking the smaller front element.',
  realWorldApplication:
    'External sorting of massive datasets on disk, sorting linked lists efficiently without random access, and guaranteeing worst-case latency when stability matters.',
  howItWorksSteps: [
    'Base case: if len(arr) <= 1, return a copy of arr.',
    'Split at mid = len(arr) // 2 into left and right halves.',
    'Recursively sort left and right halves.',
    'Merge the two sorted lists using two indices i and j.',
    'Append any remaining elements from left or right to the merged result.',
  ],
  pseudocode: `FUNCTION merge_sort(arr):
  IF length(arr) <= 1: RETURN arr
  mid = floor(length(arr) / 2)
  left = merge_sort(arr[0..mid])
  right = merge_sort(arr[mid..end])
  RETURN merge(left, right)

FUNCTION merge(left, right):
  result = [], i = 0, j = 0
  WHILE i < length(left) AND j < length(right):
    IF left[i] <= right[j]:
      append left[i] to result; i += 1
    ELSE:
      append right[j] to result; j += 1
  append remaining elements of left and right
  RETURN result`,
  pythonImplementation: `def merge_sort(arr: list[int]) -> list[int]:
    if len(arr) <= 1:
        return list(arr)

    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])

    # Merge two already-sorted halves stably (<= picks left first on ties)
    merged: list[int] = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1

    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged`,
  timeComplexity: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    explanation:
      'The recursion tree has exact depth log₂(n), and merging across each level processes all n elements once.',
  },
  spaceComplexity: {
    auxiliary: 'O(n)',
    explanation:
      'Temporary merged lists allocate linear auxiliary space, plus O(log n) recursion stack depth.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '[38, 27, 43, 3, 9, 82, 10]', expected: '[3, 9, 10, 27, 38, 43, 82]', note: 'Odd-length unsorted array.' },
    { kind: 'Empty', input: '[]', expected: '[]', note: 'Base case returns immediately.' },
    { kind: 'Boundary', input: '[5]', expected: '[5]', note: 'Single element base case.' },
    { kind: 'Duplicate', input: '[4, 1, 4, 2, 1, 4]', expected: '[1, 1, 2, 4, 4, 4]', note: 'Stable merge using <=.' },
    { kind: 'Boundary', input: '[-10, 20, -30, 0]', expected: '[-30, -10, 0, 20]', note: 'Handles negatives and zero.' },
  ],
  optimizedAlternative: {
    title: 'Timsort (Merge + Insertion Hybrid)',
    description:
      'Python’s built-in Timsort detects naturally ordered runs in real-world data, uses Insertion Sort on short runs, and merges runs with galloping mode.',
    complexity: 'O(n) best / O(n log n) worst',
  },
  practiceLinks: [
    { label: 'LeetCode 912: Sort an Array', url: 'https://leetcode.com/problems/sort-an-array/' },
    { label: 'LeetCode 148: Sort List', url: 'https://leetcode.com/problems/sort-list/' },
  ],
  visualizerId: 'merge-sort',
  problem: {
    title: 'Guaranteed O(n log n) Sort',
    scenario:
      'Implement Merge Sort from scratch so your sorter guarantees O(n log n) runtime even on adversarial reverse-sorted inputs.',
    difficulty: 'Medium',
    inputFormat: 'arr: list[int]',
    outputFormat: 'list[int] — new list sorted ascending.',
    constraints: ['0 <= len(arr) <= 50000', '-10^9 <= arr[i] <= 10^9'],
    examples: [
      {
        input: 'arr = [38, 27, 43, 3, 9, 82, 10]',
        output: '[3, 9, 10, 27, 38, 43, 82]',
        explanation: 'Recursively split and stably merged.',
      },
      {
        input: 'arr = [5, 2, 3, 1]',
        output: '[1, 2, 3, 5]',
        explanation: 'Sorted ascending.',
      },
    ],
    entryFunction: 'merge_sort',
    starterCode: `def merge_sort(arr):
    """Return a sorted copy of arr using Merge Sort."""
    # Implement recursive split and linear merge here
    pass
`,
    referenceSolution: `def merge_sort(arr):
    if len(arr) <= 1:
        return list(arr)
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    merged = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged
`,
    hints: [
      'Remember your base case: arrays of length 0 or 1 are already sorted.',
      'Use <= when comparing left[i] and right[j] so equal elements stay in original order.',
      'After the main while loop, extend with both left[i:] and right[j:] to drain leftovers.',
    ],
    visibleTests: [
      { inputDisplay: '[38, 27, 43, 3, 9, 82, 10]', argsJson: '[[38,27,43,3,9,82,10]]', expectedJson: '[3,9,10,27,38,43,82]' },
      { inputDisplay: '[]', argsJson: '[[]]', expectedJson: '[]' },
      { inputDisplay: '[5]', argsJson: '[[5]]', expectedJson: '[5]' },
      { inputDisplay: '[4, 1, 4, 2, 1, 4]', argsJson: '[[4,1,4,2,1,4]]', expectedJson: '[1,1,2,4,4,4]' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[-10,20,-30,0]]', expectedJson: '[-30,-10,0,20]' },
      { inputDisplay: 'hidden', argsJson: '[[10,9,8,7,6,5,4,3,2,1]]', expectedJson: '[1,2,3,4,5,6,7,8,9,10]' },
      { inputDisplay: 'hidden', argsJson: '[[1,2,3,4,5]]', expectedJson: '[1,2,3,4,5]' },
      { inputDisplay: 'hidden', argsJson: '[[100,-100,100,-100,0]]', expectedJson: '[-100,-100,0,100,100]' },
    ],
    relatedTopics: ['Sorting', 'Divide and Conquer', 'Recursion'],
  },
};
