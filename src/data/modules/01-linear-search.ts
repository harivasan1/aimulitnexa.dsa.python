import { DSAModule } from '../../types/dsa';

export const linearSearchModule: DSAModule = {
  id: 'linear-search',
  order: 1,
  title: 'Linear Search',
  categoryId: 'searching',
  categoryName: 'Searching',
  difficulty: 'Easy',
  estimatedMinutes: 12,
  summary: 'Scan elements sequentially from start to finish to locate a target value in unsorted data.',
  concept:
    'Linear Search checks each element of a list one by one from index 0 to n - 1 until it finds the target value or reaches the end. Because it makes zero assumptions about ordering, it works on any sequence—sorted, unsorted, or linked.',
  realWorldApplication:
    'Finding a specific contact note inside an unsorted log buffer, scanning short configuration lists (fewer than 20 items), or checking whether a small shopping cart already contains an item.',
  howItWorksSteps: [
    'Start at index 0 of the list.',
    'Compare the current element with the target value.',
    'If they match, immediately return the current index.',
    'Otherwise, advance to the next index and repeat.',
    'If the end of the list is reached with no match, return -1.',
  ],
  pseudocode: `FUNCTION linear_search(arr, target):
  FOR i FROM 0 TO length(arr) - 1:
    IF arr[i] == target:
      RETURN i
  RETURN -1`,
  pythonImplementation: `def linear_search(arr: list[int], target: int) -> int:
    # Iterate through every index and value pair
    for index, value in enumerate(arr):
        # Return immediately on the first match
        if value == target:
            return index
    # Target was not present in the sequence
    return -1`,
  timeComplexity: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    explanation:
      'In the best case the target is at index 0 (1 comparison). On average and in the worst case (target absent or at the last index), every element is inspected once.',
  },
  spaceComplexity: {
    auxiliary: 'O(1)',
    explanation:
      'Only a loop index and current value reference are stored, requiring constant extra memory regardless of list length.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: 'arr = [4, 2, 7, 1, 9], target = 7', expected: '2', note: 'Target sits in the middle.' },
    { kind: 'Empty', input: 'arr = [], target = 5', expected: '-1', note: 'Empty list never matches.' },
    { kind: 'Boundary', input: 'arr = [10, 20, 30], target = 30', expected: '2', note: 'Target is at the final index.' },
    { kind: 'Duplicate', input: 'arr = [5, 3, 5, 9], target = 5', expected: '0', note: 'Returns the first occurrence.' },
    { kind: 'Invalid', input: 'arr = [1, 2, 3], target = 99', expected: '-1', note: 'Missing target returns sentinel -1.' },
  ],
  optimizedAlternative: {
    title: 'Binary Search or Hash Map Lookup',
    description:
      'If the array is sorted, Binary Search cuts search time to O(log n). If you run many lookups on the same unsorted data, store values in a dictionary mapping value -> first index for O(1) average queries.',
    complexity: 'O(log n) sorted / O(1) hashed',
  },
  practiceLinks: [
    { label: 'LeetCode: Find Numbers / Linear Scan', url: 'https://leetcode.com/tag/array/' },
    { label: 'GeeksforGeeks: Linear Search', url: 'https://www.geeksforgeeks.org/linear-search/' },
  ],
  visualizerId: 'linear-search',
  problem: {
    title: 'First Occurrence Scan',
    scenario:
      'You are inspecting a stream of shipment tracking IDs stored in arrival order (unsorted). Return the zero-based index of the first shipment matching the requested ID, or -1 if it has not arrived.',
    difficulty: 'Easy',
    inputFormat: 'arr: list[int], target: int',
    outputFormat: 'int — first zero-based index where arr[i] == target, else -1.',
    constraints: ['0 <= len(arr) <= 10^5', '-10^9 <= arr[i], target <= 10^9'],
    examples: [
      {
        input: 'arr = [14, 7, 22, 7, 9], target = 7',
        output: '1',
        explanation: '7 appears at indices 1 and 3; return the first index (1).',
      },
      {
        input: 'arr = [3, 8, 12], target = 5',
        output: '-1',
        explanation: '5 is not in the list.',
      },
    ],
    entryFunction: 'linear_search',
    starterCode: `def linear_search(arr, target):
    """Return the first index of target in arr, or -1 if absent."""
    # Write your solution here
    pass
`,
    referenceSolution: `def linear_search(arr, target):
    for index, value in enumerate(arr):
        if value == target:
            return index
    return -1
`,
    hints: [
      'Loop through indices from 0 to len(arr) - 1.',
      'Check if arr[i] equals target; return i as soon as you find it.',
      'If the loop finishes without returning, return -1.',
    ],
    visibleTests: [
      { inputDisplay: '[4, 2, 7, 1, 9], target=7', argsJson: '[[4,2,7,1,9],7]', expectedJson: '2' },
      { inputDisplay: '[], target=5', argsJson: '[[],5]', expectedJson: '-1' },
      { inputDisplay: '[5, 3, 5, 9], target=5', argsJson: '[[5,3,5,9],5]', expectedJson: '0' },
      { inputDisplay: '[10, 20, 30], target=30', argsJson: '[[10,20,30],30]', expectedJson: '2' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[42],42]', expectedJson: '0' },
      { inputDisplay: 'hidden', argsJson: '[[42],7]', expectedJson: '-1' },
      { inputDisplay: 'hidden', argsJson: '[[-5,-2,-5,0],-5]', expectedJson: '0' },
      { inputDisplay: 'hidden', argsJson: '[[1,2,3,4,5,6,7,8,9,10],10]', expectedJson: '9' },
    ],
    relatedTopics: ['Arrays', 'Searching', 'Iteration'],
  },
};
