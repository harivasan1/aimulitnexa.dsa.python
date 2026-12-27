import { DSAModule } from '../../types/dsa';

export const binarySearchModule: DSAModule = {
  id: 'binary-search',
  order: 2,
  title: 'Binary Search',
  categoryId: 'searching',
  categoryName: 'Searching',
  difficulty: 'Easy',
  estimatedMinutes: 18,
  summary: 'Halve a sorted search space on every step to locate targets in logarithmic time.',
  concept:
    'Binary Search repeatedly inspects the midpoint of a sorted range [lo, hi]. If the midpoint matches the target, we return it. If the midpoint is smaller, the target can only reside in the right half [mid + 1, hi]; if larger, only in the left half [lo, mid - 1]. Each step eliminates half of the remaining candidates.',
  realWorldApplication:
    'Database B-tree index lookups, Git bisect to pinpoint the exact commit that introduced a bug, versioned log timestamp queries, and dictionary word lookups.',
  howItWorksSteps: [
    'Initialize lo = 0 and hi = len(arr) - 1.',
    'While lo <= hi, compute mid = lo + (hi - lo) // 2.',
    'If arr[mid] == target, return mid.',
    'If arr[mid] < target, discard the left half by setting lo = mid + 1.',
    'Otherwise, discard the right half by setting hi = mid - 1.',
    'If lo crosses hi, the target does not exist—return -1.',
  ],
  pseudocode: `FUNCTION binary_search(arr, target):
  lo = 0
  hi = length(arr) - 1
  WHILE lo <= hi:
    mid = lo + floor((hi - lo) / 2)
    IF arr[mid] == target:
      RETURN mid
    ELSE IF arr[mid] < target:
      lo = mid + 1
    ELSE:
      hi = mid - 1
  RETURN -1`,
  pythonImplementation: `def binary_search(arr: list[int], target: int) -> int:
    lo = 0
    hi = len(arr) - 1

    # Maintain closed search interval [lo, hi]
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            # Target must be strictly to the right of mid
            lo = mid + 1
        else:
            # Target must be strictly to the left of mid
            hi = mid - 1

    return -1`,
  timeComplexity: {
    best: 'O(1)',
    average: 'O(log n)',
    worst: 'O(log n)',
    explanation:
      'Every iteration shrinks the remaining interval by a factor of 2. Searching 1,000,000 sorted elements takes at most 20 comparisons.',
  },
  spaceComplexity: {
    auxiliary: 'O(1)',
    explanation:
      'The iterative form uses only three integer pointers (lo, hi, mid). Recursive binary search would consume O(log n) call stack frames.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: 'arr = [-4, 0, 3, 8, 15, 22], target = 8', expected: '3', note: 'Standard sorted hit.' },
    { kind: 'Empty', input: 'arr = [], target = 4', expected: '-1', note: 'Loop skipped immediately.' },
    { kind: 'Boundary', input: 'arr = [2, 5, 9, 14], target = 2', expected: '0', note: 'First element edge case.' },
    { kind: 'Duplicate', input: 'arr = [1, 2, 2, 2, 5], target = 2', expected: '2', note: 'Returns any matching index (mid=2).' },
    { kind: 'Invalid', input: 'arr = [1, 3, 5, 7], target = 4', expected: '-1', note: 'Target falls between existing values.' },
  ],
  optimizedAlternative: {
    title: 'Python bisect Module & Lower-Bound Variant',
    description:
      'For duplicate values where you need the leftmost index, keep shrinking hi = mid when arr[mid] >= target (lower bound). In production Python, bisect.bisect_left implements this in C.',
    complexity: 'O(log n) time, O(1) space',
  },
  practiceLinks: [
    { label: 'LeetCode 704: Binary Search', url: 'https://leetcode.com/problems/binary-search/' },
    { label: 'Python docs: bisect module', url: 'https://docs.python.org/3/library/bisect.html' },
  ],
  visualizerId: 'binary-search',
  problem: {
    title: 'Sorted Index Lookup',
    scenario:
      'Given an ascending sorted list of distinct transaction IDs and a target ID, locate its exact zero-based index in O(log n) time. Return -1 if it does not exist.',
    difficulty: 'Easy',
    inputFormat: 'arr: list[int] (sorted ascending), target: int',
    outputFormat: 'int — index of target or -1.',
    constraints: ['0 <= len(arr) <= 10^5', 'arr is sorted in strictly ascending order', '-10^9 <= arr[i], target <= 10^9'],
    examples: [
      {
        input: 'arr = [-1, 0, 3, 5, 9, 12], target = 9',
        output: '4',
        explanation: '9 is located at index 4.',
      },
      {
        input: 'arr = [-1, 0, 3, 5, 9, 12], target = 2',
        output: '-1',
        explanation: '2 does not appear in arr.',
      },
    ],
    entryFunction: 'binary_search',
    starterCode: `def binary_search(arr, target):
    """Return index of target in sorted list arr, or -1 if missing."""
    # Write your O(log n) solution here
    pass
`,
    referenceSolution: `def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
`,
    hints: [
      'Track inclusive bounds lo = 0 and hi = len(arr) - 1.',
      'Loop condition should be while lo <= hi so single-element ranges are checked.',
      'Avoid infinite loops by always advancing lo = mid + 1 or retreating hi = mid - 1.',
    ],
    visibleTests: [
      { inputDisplay: '[-1, 0, 3, 5, 9, 12], target=9', argsJson: '[[-1,0,3,5,9,12],9]', expectedJson: '4' },
      { inputDisplay: '[-1, 0, 3, 5, 9, 12], target=2', argsJson: '[[-1,0,3,5,9,12],2]', expectedJson: '-1' },
      { inputDisplay: '[], target=1', argsJson: '[[],1]', expectedJson: '-1' },
      { inputDisplay: '[5], target=5', argsJson: '[[5],5]', expectedJson: '0' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[2,5,9,14],2]', expectedJson: '0' },
      { inputDisplay: 'hidden', argsJson: '[[2,5,9,14],14]', expectedJson: '3' },
      { inputDisplay: 'hidden', argsJson: '[[-100,-50,-10,0,10,50,100],-10]', expectedJson: '2' },
      { inputDisplay: 'hidden', argsJson: '[[1,3,5,7,9,11,13],12]', expectedJson: '-1' },
    ],
    relatedTopics: ['Binary Search', 'Divide and Conquer', 'Arrays'],
  },
};
