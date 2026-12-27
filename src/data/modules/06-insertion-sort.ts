import { DSAModule } from '../../types/dsa';

export const insertionSortModule: DSAModule = {
  id: 'insertion-sort',
  order: 6,
  title: 'Insertion Sort',
  categoryId: 'sorting',
  categoryName: 'Sorting',
  difficulty: 'Easy',
  estimatedMinutes: 16,
  summary: 'Build a sorted prefix one element at a time by shifting larger elements rightward.',
  concept:
    'Insertion Sort works the way most people sort playing cards in their hand. At step i, the prefix a[0..i-1] is already sorted. We pick key = a[i], shift every element in the prefix greater than key one slot right, and drop key into the opened gap.',
  realWorldApplication:
    'Used as the base-case sorter for small runs inside hybrid sorting algorithms like Python’s Timsort and C++ std::sort, and for maintaining nearly-sorted live feeds.',
  howItWorksSteps: [
    'Copy the list and start at index i = 1.',
    'Save key = a[i] and set j = i - 1.',
    'While j >= 0 and a[j] > key, shift a[j] right to a[j + 1] and decrement j.',
    'Insert key into a[j + 1].',
    'Repeat until all elements are inserted.',
  ],
  pseudocode: `FUNCTION insertion_sort(arr):
  a = copy(arr)
  FOR i FROM 1 TO length(a) - 1:
    key = a[i]
    j = i - 1
    WHILE j >= 0 AND a[j] > key:
      a[j + 1] = a[j]
      j = j - 1
    a[j + 1] = key
  RETURN a`,
  pythonImplementation: `def insertion_sort(arr: list[int]) -> list[int]:
    a = list(arr)

    for i in range(1, len(a)):
        key = a[i]
        j = i - 1

        # Shift elements greater than key one position to the right
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1

        # Place key in its sorted slot inside the prefix
        a[j + 1] = key

    return a`,
  timeComplexity: {
    best: 'O(n)',
    average: 'O(n²)',
    worst: 'O(n²)',
    explanation:
      'Already-sorted input never enters the while loop (n - 1 comparisons). Reverse-sorted input shifts every previous element each round.',
  },
  spaceComplexity: {
    auxiliary: 'O(1) in-place / O(n) returning copy',
    explanation:
      'Shifting uses constant temporary storage (key, j). Returning a new copy takes O(n) memory.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '[12, 11, 13, 5, 6]', expected: '[5, 6, 11, 12, 13]', note: 'Typical unsorted input.' },
    { kind: 'Empty', input: '[]', expected: '[]', note: 'No iterations performed.' },
    { kind: 'Boundary', input: '[7]', expected: '[7]', note: 'Single-element list.' },
    { kind: 'Duplicate', input: '[4, 2, 4, 2, 1]', expected: '[1, 2, 2, 4, 4]', note: 'Strict > keeps sort stable.' },
    { kind: 'Boundary', input: '[1, 2, 3, 4, 5]', expected: '[1, 2, 3, 4, 5]', note: 'Best-case O(n) path.' },
  ],
  optimizedAlternative: {
    title: 'Binary Insertion Sort & Shell Sort',
    description:
      'Binary search locates the insertion position in O(log i) comparisons, though shifting remains O(i). Shell Sort uses shrinking gaps to cut inversions quickly before a final insertion pass.',
    complexity: 'O(n log n) comparisons / ~O(n^1.3) Shell',
  },
  practiceLinks: [
    { label: 'GeeksforGeeks: Insertion Sort', url: 'https://www.geeksforgeeks.org/insertion-sort/' },
    { label: 'LeetCode 147: Insertion Sort List', url: 'https://leetcode.com/problems/insertion-sort-list/' },
  ],
  visualizerId: 'insertion-sort',
  problem: {
    title: 'Hand-of-Cards Sort',
    scenario:
      'Implement Insertion Sort from scratch to sort a list of integer scores into ascending order while preserving stability.',
    difficulty: 'Easy',
    inputFormat: 'arr: list[int]',
    outputFormat: 'list[int] — sorted ascending copy of arr.',
    constraints: ['0 <= len(arr) <= 2000', '-10^6 <= arr[i] <= 10^6'],
    examples: [
      {
        input: 'arr = [12, 11, 13, 5, 6]',
        output: '[5, 6, 11, 12, 13]',
        explanation: 'Each element shifts into its proper place in the sorted left prefix.',
      },
      {
        input: 'arr = [2, 1]',
        output: '[1, 2]',
        explanation: '1 shifts ahead of 2.',
      },
    ],
    entryFunction: 'insertion_sort',
    starterCode: `def insertion_sort(arr):
    """Return a sorted copy of arr using Insertion Sort."""
    # Write your solution here without using sort() or sorted()
    pass
`,
    referenceSolution: `def insertion_sort(arr):
    a = list(arr)
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
    return a
`,
    hints: [
      'Save key = a[i] before shifting elements right so it is not overwritten.',
      'Use strict comparison a[j] > key to preserve stability.',
      'After the while loop ends, the open gap is at index j + 1.',
    ],
    visibleTests: [
      { inputDisplay: '[12, 11, 13, 5, 6]', argsJson: '[[12,11,13,5,6]]', expectedJson: '[5,6,11,12,13]' },
      { inputDisplay: '[]', argsJson: '[[]]', expectedJson: '[]' },
      { inputDisplay: '[7]', argsJson: '[[7]]', expectedJson: '[7]' },
      { inputDisplay: '[4, 2, 4, 2, 1]', argsJson: '[[4,2,4,2,1]]', expectedJson: '[1,2,2,4,4]' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[5,4,3,2,1]]', expectedJson: '[1,2,3,4,5]' },
      { inputDisplay: 'hidden', argsJson: '[[-3,-1,-7,0,4]]', expectedJson: '[-7,-3,-1,0,4]' },
      { inputDisplay: 'hidden', argsJson: '[[1,2,3,4,5]]', expectedJson: '[1,2,3,4,5]' },
      { inputDisplay: 'hidden', argsJson: '[[9,9,9]]', expectedJson: '[9,9,9]' },
    ],
    relatedTopics: ['Sorting', 'Adaptive Sort', 'Stable Sort'],
  },
};
