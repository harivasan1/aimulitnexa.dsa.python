import { DSAModule } from '../../types/dsa';

export const kadanesAlgorithmModule: DSAModule = {
  id: 'kadanes-algorithm',
  order: 4,
  title: "Kadane's Algorithm",
  categoryId: 'arrays-and-lists',
  categoryName: 'Arrays and Lists',
  difficulty: 'Medium',
  estimatedMinutes: 20,
  summary: 'Find the maximum contiguous subarray sum in a single linear pass using greedy state reset.',
  concept:
    "At each index i, the best contiguous subarray ending exactly at i either extends the best subarray ending at i - 1 (current_sum + nums[i]) or starts fresh at nums[i]. Keeping track of the global maximum across all indices finds the optimal contiguous window without testing all O(n²) pairs.",
  realWorldApplication:
    'Identifying the most profitable contiguous trading window, strongest audio energy burst in a signal trace, or highest-load interval in telemetry logs.',
  howItWorksSteps: [
    'Handle an empty list edge case (return 0).',
    'Initialize current_sum = nums[0] and best_sum = nums[0].',
    'For each remaining element x in nums[1:]:',
    'Set current_sum = max(x, current_sum + x).',
    'Update best_sum = max(best_sum, current_sum).',
    'Return best_sum.',
  ],
  pseudocode: `FUNCTION max_subarray(nums):
  IF length(nums) == 0: RETURN 0
  current_sum = nums[0]
  best_sum = nums[0]
  FOR i FROM 1 TO length(nums) - 1:
    current_sum = MAX(nums[i], current_sum + nums[i])
    best_sum = MAX(best_sum, current_sum)
  RETURN best_sum`,
  pythonImplementation: `def max_subarray(nums: list[int]) -> int:
    if not nums:
        return 0

    # Initialize with the first element so all-negative arrays work properly
    current_sum = nums[0]
    best_sum = nums[0]

    for x in nums[1:]:
        # Either extend the running subarray or restart at x
        current_sum = max(x, current_sum + x)
        if current_sum > best_sum:
            best_sum = current_sum

    return best_sum`,
  timeComplexity: {
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    explanation:
      'Every element is visited exactly once with constant arithmetic work per step.',
  },
  spaceComplexity: {
    auxiliary: 'O(1)',
    explanation:
      'Only two scalar accumulators (current_sum and best_sum) are maintained regardless of array size.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '[-2, 1, -3, 4, -1, 2, 1, -5, 4]', expected: '6', note: 'Subarray [4, -1, 2, 1] sums to 6.' },
    { kind: 'Empty', input: '[]', expected: '0', note: 'Graceful empty return.' },
    { kind: 'Boundary', input: '[-8, -3, -6, -2, -5]', expected: '-2', note: 'All negative values must return least negative.' },
    { kind: 'Duplicate', input: '[5, 5, 5]', expected: '15', note: 'All positive values sum the entire list.' },
    { kind: 'Boundary', input: '[7]', expected: '7', note: 'Single element array.' },
  ],
  optimizedAlternative: {
    title: 'Tracking Indices & Circular Variant',
    description:
      'Store candidate start index whenever current_sum resets to x if you also need the exact subarray bounds. For circular arrays, compute max(normal_kadane, total_sum - min_kadane).',
    complexity: 'O(n) time, O(1) space',
  },
  practiceLinks: [
    { label: 'LeetCode 53: Maximum Subarray', url: 'https://leetcode.com/problems/maximum-subarray/' },
    { label: 'LeetCode 918: Maximum Sum Circular Subarray', url: 'https://leetcode.com/problems/maximum-sum-circular-subarray/' },
  ],
  problem: {
    title: 'Peak Profit Window',
    scenario:
      'Given daily net profit/loss figures (integers that may be positive or negative), compute the maximum possible total from any non-empty contiguous sequence of days. Return 0 if the input list is empty.',
    difficulty: 'Medium',
    inputFormat: 'nums: list[int]',
    outputFormat: 'int — maximum contiguous subarray sum (0 if empty).',
    constraints: ['0 <= len(nums) <= 10^5', '-10^4 <= nums[i] <= 10^4'],
    examples: [
      {
        input: 'nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]',
        output: '6',
        explanation: 'The contiguous slice [4, -1, 2, 1] yields 6.',
      },
      {
        input: 'nums = [-5, -1, -8]',
        output: '-1',
        explanation: 'At least one element must be picked when non-empty.',
      },
    ],
    entryFunction: 'max_subarray',
    starterCode: `def max_subarray(nums):
    """Return maximum sum of any non-empty contiguous subarray (0 if empty)."""
    # Write your O(n) Kadane solution here
    pass
`,
    referenceSolution: `def max_subarray(nums):
    if not nums:
        return 0
    current_sum = nums[0]
    best_sum = nums[0]
    for x in nums[1:]:
        current_sum = max(x, current_sum + x)
        if current_sum > best_sum:
            best_sum = current_sum
    return best_sum
`,
    hints: [
      'Think about whether a negative running prefix helps or hurts the next element.',
      'Initialize both current_sum and best_sum to nums[0], NOT 0, so all-negative inputs succeed.',
      'At each element x, pick max(x, current_sum + x).',
    ],
    visibleTests: [
      { inputDisplay: '[-2,1,-3,4,-1,2,1,-5,4]', argsJson: '[[-2,1,-3,4,-1,2,1,-5,4]]', expectedJson: '6' },
      { inputDisplay: '[1]', argsJson: '[[1]]', expectedJson: '1' },
      { inputDisplay: '[-5,-1,-8]', argsJson: '[[-5,-1,-8]]', expectedJson: '-1' },
      { inputDisplay: '[]', argsJson: '[[]]', expectedJson: '0' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[5,4,-1,7,8]]', expectedJson: '23' },
      { inputDisplay: 'hidden', argsJson: '[[-10]]', expectedJson: '-10' },
      { inputDisplay: 'hidden', argsJson: '[[0,0,0,0]]', expectedJson: '0' },
      { inputDisplay: 'hidden', argsJson: '[[2,-1,2,3,4,-5]]', expectedJson: '10' },
    ],
    relatedTopics: ['Arrays', 'Dynamic Programming', 'Greedy'],
  },
};
