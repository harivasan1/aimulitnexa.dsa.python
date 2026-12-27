import { DSAModule } from '../../types/dsa';

export const bubbleSortModule: DSAModule = {
  id: 'bubble-sort',
  order: 5,
  title: 'Bubble Sort',
  categoryId: 'sorting',
  categoryName: 'Sorting',
  difficulty: 'Easy',
  estimatedMinutes: 15,
  summary: 'Repeatedly compare adjacent items and swap out-of-order pairs so the largest values bubble right.',
  concept:
    'Bubble Sort makes passes over a list, comparing each pair of adjacent elements (arr[j], arr[j + 1]). Whenever the left element exceeds the right, they are swapped. After pass i, the last i elements are guaranteed sorted. An early-exit flag stops once a pass performs zero swaps.',
  realWorldApplication:
    'Mostly used as an introductory teaching tool for loop invariants and stability, or detecting if a tiny nearly-sorted array is already ordered in one O(n) pass.',
  howItWorksSteps: [
    'Copy the input list so callers are not unexpectedly mutated.',
    'For pass i from 0 to n - 1, reset swapped = False.',
    'Compare each adjacent pair (j, j + 1) up to n - i - 1.',
    'If arr[j] > arr[j + 1], swap them and set swapped = True.',
    'If swapped remains False after a full pass, break early.',
  ],
  pseudocode: `FUNCTION bubble_sort(arr):
  a = copy(arr)
  n = length(a)
  FOR i FROM 0 TO n - 1:
    swapped = FALSE
    FOR j FROM 0 TO n - i - 2:
      IF a[j] > a[j + 1]:
        SWAP a[j], a[j + 1]
        swapped = TRUE
    IF NOT swapped:
      BREAK
  RETURN a`,
  pythonImplementation: `def bubble_sort(arr: list[int]) -> list[int]:
    a = list(arr)
    n = len(a)

    for i in range(n):
        swapped = False
        # The last i elements are already placed in their final positions
        for j in range(0, n - i - 1):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        # Early exit gives O(n) best-case behavior on sorted inputs
        if not swapped:
            break

    return a`,
  timeComplexity: {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    explanation:
      'With the swapped flag, already-sorted lists finish after 1 pass. Random or reversed lists execute n(n - 1)/2 comparisons.',
  },
  spaceComplexity: {
    auxiliary: 'O(1) in-place / O(n) returning copy',
    explanation:
      'Swapping happens in place with a single boolean flag; returning a fresh copy allocates O(n) output memory.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '[5, 1, 4, 2, 8]', expected: '[1, 2, 4, 5, 8]', note: 'Unsorted positive integers.' },
    { kind: 'Empty', input: '[]', expected: '[]', note: 'Empty input stays empty.' },
    { kind: 'Boundary', input: '[9, 7, 5, 3, 1]', expected: '[1, 3, 5, 7, 9]', note: 'Reverse-sorted worst case.' },
    { kind: 'Duplicate', input: '[3, 1, 3, 2, 1]', expected: '[1, 1, 2, 3, 3]', note: 'Preserves relative order (stable).' },
    { kind: 'Boundary', input: '[1, 2, 3, 4]', expected: '[1, 2, 3, 4]', note: 'Triggers early exit after 1 pass.' },
  ],
  optimizedAlternative: {
    title: 'Insertion Sort, Merge Sort, or Quick Sort',
    description:
      'For small or nearly-sorted arrays, Insertion Sort performs far fewer writes than Bubble Sort. For large datasets, use O(n log n) algorithms like Merge Sort, Quick Sort, or Python’s built-in Timsort.',
    complexity: 'O(n log n)',
  },
  practiceLinks: [
    { label: 'GeeksforGeeks: Bubble Sort', url: 'https://www.geeksforgeeks.org/bubble-sort/' },
    { label: 'LeetCode 912: Sort an Array', url: 'https://leetcode.com/problems/sort-an-array/' },
  ],
  visualizerId: 'bubble-sort',
  problem: {
    title: 'Stable Adjacent Sort',
    scenario:
      'Implement Bubble Sort from scratch (do not call built-in sort/sorted) with the early-exit optimization to return a new list sorted in ascending order.',
    difficulty: 'Easy',
    inputFormat: 'arr: list[int]',
    outputFormat: 'list[int] — elements sorted in non-decreasing order.',
    constraints: ['0 <= len(arr) <= 2000', '-10^6 <= arr[i] <= 10^6'],
    examples: [
      {
        input: 'arr = [5, 1, 4, 2, 8]',
        output: '[1, 2, 4, 5, 8]',
        explanation: 'Sorted in ascending order via adjacent swaps.',
      },
      {
        input: 'arr = [3, 3, 1]',
        output: '[1, 3, 3]',
        explanation: 'Duplicates are kept intact.',
      },
    ],
    entryFunction: 'bubble_sort',
    starterCode: `def bubble_sort(arr):
    """Return a sorted copy of arr using Bubble Sort with early exit."""
    # Write your solution here without using sort() or sorted()
    pass
`,
    referenceSolution: `def bubble_sort(arr):
    a = list(arr)
    n = len(a)
    for i in range(n):
        swapped = False
        for j in range(0, n - i - 1):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break
    return a
`,
    hints: [
      'Make a copy first: a = list(arr).',
      'Inner loop runs up to n - i - 1 because the largest i values are already settled.',
      'Track swapped = False at the start of each pass and break if it stays False.',
    ],
    visibleTests: [
      { inputDisplay: '[5, 1, 4, 2, 8]', argsJson: '[[5,1,4,2,8]]', expectedJson: '[1,2,4,5,8]' },
      { inputDisplay: '[]', argsJson: '[[]]', expectedJson: '[]' },
      { inputDisplay: '[9, 7, 5, 3, 1]', argsJson: '[[9,7,5,3,1]]', expectedJson: '[1,3,5,7,9]' },
      { inputDisplay: '[3, 1, 3, 2, 1]', argsJson: '[[3,1,3,2,1]]', expectedJson: '[1,1,2,3,3]' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[42]]', expectedJson: '[42]' },
      { inputDisplay: 'hidden', argsJson: '[[-5, 0, -10, 3, -1]]', expectedJson: '[-10,-5,-1,0,3]' },
      { inputDisplay: 'hidden', argsJson: '[[1,2,3,4,5,6]]', expectedJson: '[1,2,3,4,5,6]' },
      { inputDisplay: 'hidden', argsJson: '[[2,2,2,2]]', expectedJson: '[2,2,2,2]' },
    ],
    relatedTopics: ['Sorting', 'Stable Sort', 'In-Place'],
  },
};
