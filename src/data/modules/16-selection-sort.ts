import { DSAModule } from '../../types/dsa';

export const selectionSortModule: DSAModule = {
  id: 'selection-sort',
  order: 16,
  title: 'Selection Sort',
  categoryId: 'sorting',
  categoryName: 'Sorting',
  difficulty: 'Easy',
  estimatedMinutes: 15,
  summary: 'Repeatedly select the smallest remaining element and swap it into the next sorted position.',
  concept:
    'Selection Sort partitions the array into a growing sorted prefix and a shrinking unsorted suffix. On pass i, it scans the entire unsorted suffix [i..n-1] to find the index of the minimum value, then performs at most one swap to place that minimum at index i.',
  realWorldApplication:
    'Useful when memory writes/swaps are far more expensive than reads (such as flash/EEPROM memory) because it performs at most n - 1 swaps regardless of initial order.',
  howItWorksSteps: [
    'Copy the input list so callers are not mutated.',
    'For index i from 0 to n - 2, assume min_idx = i.',
    'Scan j from i + 1 to n - 1; whenever a[j] < a[min_idx], update min_idx = j.',
    'If min_idx != i, swap a[i] and a[min_idx].',
    'Repeat until every slot is filled with the next smallest element.',
  ],
  pseudocode: `FUNCTION selection_sort(arr):
  a = copy(arr)
  n = length(a)
  FOR i FROM 0 TO n - 2:
    min_idx = i
    FOR j FROM i + 1 TO n - 1:
      IF a[j] < a[min_idx]:
        min_idx = j
    IF min_idx != i:
      SWAP a[i], a[min_idx]
  RETURN a`,
  pythonImplementation: `def selection_sort(arr: list[int]) -> list[int]:
    a = list(arr)
    n = len(a)

    for i in range(n):
        min_idx = i
        # Scan the unsorted suffix to find the true minimum
        for j in range(i + 1, n):
            if a[j] < a[min_idx]:
                min_idx = j
        # At most one swap per outer pass minimizes write operations
        if min_idx != i:
            a[i], a[min_idx] = a[min_idx], a[i]

    return a`,
  timeComplexity: {
    best: 'O(n²)',
    average: 'O(n²)',
    worst: 'O(n²)',
    explanation:
      'Even if the list is already sorted, Selection Sort always scans the entire remaining suffix, performing n(n - 1)/2 comparisons.',
  },
  spaceComplexity: {
    auxiliary: 'O(1) in-place / O(n) returning copy',
    explanation:
      'Only integer indices i, j, and min_idx are maintained during sorting.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '[64, 25, 12, 22, 11]', expected: '[11, 12, 22, 25, 64]', note: 'Classic unsorted example.' },
    { kind: 'Empty', input: '[]', expected: '[]', note: 'Empty input stays empty.' },
    { kind: 'Boundary', input: '[5]', expected: '[5]', note: 'Single element needs 0 swaps.' },
    { kind: 'Duplicate', input: '[4, 2, 4, 1, 2]', expected: '[1, 2, 2, 4, 4]', note: 'Handles duplicates accurately.' },
    { kind: 'Boundary', input: '[9, 7, 5, 3, 1]', expected: '[1, 3, 5, 7, 9]', note: 'Reverse-sorted input.' },
  ],
  optimizedAlternative: {
    title: 'Heap Sort (Selection with a Binary Heap)',
    description:
      'Replacing the O(n) linear scan for the minimum/maximum with a binary heap drops each selection from O(n) to O(log n), turning O(n²) into guaranteed O(n log n).',
    complexity: 'O(n log n) time, O(1) space',
  },
  practiceLinks: [
    { label: 'GeeksforGeeks: Selection Sort', url: 'https://www.geeksforgeeks.org/selection-sort/' },
    { label: 'LeetCode 912: Sort an Array', url: 'https://leetcode.com/problems/sort-an-array/' },
  ],
  visualizerId: 'selection-sort',
  problem: {
    title: 'Minimum-Swap Sort',
    scenario:
      'Implement Selection Sort from scratch (without sort() or sorted()) to return a new list sorted in ascending order while performing at most n - 1 swaps.',
    difficulty: 'Easy',
    inputFormat: 'arr: list[int]',
    outputFormat: 'list[int] — elements sorted ascending.',
    constraints: ['0 <= len(arr) <= 2000', '-10^6 <= arr[i] <= 10^6'],
    examples: [
      {
        input: 'arr = [64, 25, 12, 22, 11]',
        output: '[11, 12, 22, 25, 64]',
        explanation: 'Smallest element from each suffix is swapped into position i.',
      },
      {
        input: 'arr = [3, 1, 2]',
        output: '[1, 2, 3]',
        explanation: 'Sorted ascending with minimal swaps.',
      },
    ],
    entryFunction: 'selection_sort',
    starterCode: `def selection_sort(arr):
    """Return a sorted copy of arr using Selection Sort."""
    # Write your solution here without using sort() or sorted()
    pass
`,
    referenceSolution: `def selection_sort(arr):
    a = list(arr)
    n = len(a)
    for i in range(n):
        min_idx = i
        for j in range(i + 1, n):
            if a[j] < a[min_idx]:
                min_idx = j
        if min_idx != i:
            a[i], a[min_idx] = a[min_idx], a[i]
    return a
`,
    hints: [
      'Track min_idx starting at i, NOT the minimum value itself.',
      'Only swap once after the inner j loop completes.',
      'Remember to guard if min_idx != i to avoid self-swaps.',
    ],
    visibleTests: [
      { inputDisplay: '[64, 25, 12, 22, 11]', argsJson: '[[64,25,12,22,11]]', expectedJson: '[11,12,22,25,64]' },
      { inputDisplay: '[]', argsJson: '[[]]', expectedJson: '[]' },
      { inputDisplay: '[5]', argsJson: '[[5]]', expectedJson: '[5]' },
      { inputDisplay: '[4, 2, 4, 1, 2]', argsJson: '[[4,2,4,1,2]]', expectedJson: '[1,2,2,4,4]' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[9,7,5,3,1]]', expectedJson: '[1,3,5,7,9]' },
      { inputDisplay: 'hidden', argsJson: '[[-5,0,-10,3,-1]]', expectedJson: '[-10,-5,-1,0,3]' },
      { inputDisplay: 'hidden', argsJson: '[[1,2,3,4,5]]', expectedJson: '[1,2,3,4,5]' },
      { inputDisplay: 'hidden', argsJson: '[[7,7,7]]', expectedJson: '[7,7,7]' },
    ],
    relatedTopics: ['Sorting', 'In-Place', 'Minimum Swaps'],
  },
};
