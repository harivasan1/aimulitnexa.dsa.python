import { DSAModule } from '../../types/dsa';

export const houseRobberModule: DSAModule = {
  id: 'house-robber',
  order: 24,
  title: 'House Robber (Non-Adjacent Max Sum)',
  categoryId: 'dynamic-programming',
  categoryName: 'Dynamic Programming',
  difficulty: 'Medium',
  estimatedMinutes: 14,
  summary:
    'Choose non-adjacent values to maximize total reward using space-compressed bottom-up dynamic programming.',
  realWorldStory: {
    title: 'Kavya’s Billboard Placement Plan',
    story:
      'Kavya books advertising billboards along a highway. Local rules forbid placing ads on two adjacent billboards, and each billboard has an estimated weekly revenue.',
    problem:
      'Given a list of non-negative integers revenues, return the maximum total revenue possible without selecting two adjacent elements.',
    sampleInput: 'revenues = [2, 7, 9, 3, 1]',
    sampleOutput: '12',
    thinkingSteps: [
      'Slow way: try every valid subset recursively (take or skip each index), which branches exponentially in O(2^n).',
      'Key decision at index i: either skip billboard i (keep best up to i-1) or book billboard i (add revenues[i] to best up to i-2).',
      'Because dp[i] only depends on dp[i-1] and dp[i-2], we only need two rolling variables: prev2 and prev1.',
    ],
    pythonAnswer: `def max_non_adjacent(nums):
    # prev2 = best up to i-2, prev1 = best up to i-1
    prev2 = 0
    prev1 = 0

    for val in nums:
        # Either skip val (prev1) or take val (prev2 + val)
        current = max(prev1, prev2 + val)
        prev2 = prev1
        prev1 = current

    return prev1

print(max_non_adjacent([2, 7, 9, 3, 1]))`,
    dryRun: [
      'Init: prev2=0, prev1=0',
      'val=2: current=max(0, 0+2)=2 → prev2=0, prev1=2',
      'val=7: current=max(2, 0+7)=7 → prev2=2, prev1=7',
      'val=9: current=max(7, 2+9)=11 → prev2=7, prev1=11',
      'val=3: current=max(11, 7+3)=11 → prev2=11, prev1=11',
      'val=1: current=max(11, 11+1)=12 → prev2=11, prev1=12',
      'Return 12 (2 + 9 + 1)',
    ],
  },
  concept:
    'This classic 1D Dynamic Programming recurrence demonstrates optimal substructure: the best answer using elements [0..i] is max(best[i-1], best[i-2] + nums[i]). Rolling two variables eliminates the DP table completely.',
  realWorldApplication:
    'Non-overlapping promotional slot selection, cooling-period job scheduling, wireless tower frequency spacing, and greedy-resistant resource allocation.',
  howItWorksSteps: [
    'Initialize prev2 = 0 and prev1 = 0.',
    'Iterate through each value val in nums from left to right.',
    'Compute current = max(prev1, prev2 + val).',
    'Shift the rolling window: prev2 = prev1, then prev1 = current.',
    'Return prev1 after the loop finishes.',
  ],
  pseudocode: `function maxNonAdjacent(nums):
    prev2 = 0
    prev1 = 0
    for val in nums:
        current = max(prev1, prev2 + val)
        prev2 = prev1
        prev1 = current
    return prev1`,
  pythonImplementation: `def max_non_adjacent(nums: list[int]) -> int:
    """Return max sum of non-adjacent elements in O(n) time and O(1) space."""
    prev2 = 0
    prev1 = 0

    for val in nums:
        current = prev1 if prev1 >= prev2 + val else prev2 + val
        prev2 = prev1
        prev1 = current

    return prev1`,
  timeComplexity: {
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    explanation: 'Makes a single constant-work pass across the array.',
  },
  spaceComplexity: {
    auxiliary: 'O(1)',
    explanation: 'Only two rolling integer variables (prev2, prev1) are kept.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '[2, 7, 9, 3, 1]', expected: '12', note: 'Optimal choice is 2 + 9 + 1.' },
    { kind: 'Normal', input: '[1, 2, 3, 1]', expected: '4', note: 'Optimal choice is 1 + 3.' },
    { kind: 'Empty', input: '[]', expected: '0', note: 'No items selected gives 0.' },
    { kind: 'Boundary', input: '[2, 1, 1, 2]', expected: '4', note: 'Skips both middle 1s to pick 2 + 2.' },
  ],
  optimizedAlternative: {
    title: 'Circular Array Variant (House Robber II)',
    description: 'If the first and last positions are also neighbors, run this same O(1)-space helper on nums[:-1] and nums[1:] and take the max.',
    complexity: 'O(n) time, O(1) space',
  },
  practiceLinks: [
    { label: 'LeetCode 198: House Robber', url: 'https://leetcode.com/problems/house-robber/' },
    { label: 'LeetCode 213: House Robber II', url: 'https://leetcode.com/problems/house-robber-ii/' },
  ],
  problem: {
    title: 'Highway Billboard Revenue',
    scenario:
      'You are given non-negative weekly revenues for billboards lined up along a highway. Two adjacent billboards cannot both be activated. Compute the maximum total revenue achievable.',
    difficulty: 'Medium',
    inputFormat: 'nums: list[int]',
    outputFormat: 'int',
    constraints: [
      '0 <= len(nums) <= 10^5',
      '0 <= nums[i] <= 10^4',
    ],
    examples: [
      {
        input: '[2, 7, 9, 3, 1]',
        output: '12',
        explanation: 'Pick indices 0, 2, and 4 -> 2 + 9 + 1 = 12.',
      },
      {
        input: '[2, 1, 1, 2]',
        output: '4',
        explanation: 'Pick indices 0 and 3 -> 2 + 2 = 4.',
      },
    ],
    entryFunction: 'max_non_adjacent',
    starterCode: `def max_non_adjacent(nums):
    # Track best totals for i-2 and i-1
    pass
`,
    referenceSolution: `def max_non_adjacent(nums):
    prev2 = 0
    prev1 = 0
    for val in nums:
        current = max(prev1, prev2 + val)
        prev2 = prev1
        prev1 = current
    return prev1
`,
    hints: [
      'At each element, compare skipping it (prev1) against taking it (prev2 + val).',
      'Handle empty and single-element inputs naturally by starting prev2 = prev1 = 0.',
      'Be careful not to overwrite prev1 before saving its old value into prev2.',
    ],
    visibleTests: [
      { inputDisplay: '[1, 2, 3, 1]', argsJson: '[[1, 2, 3, 1]]', expectedJson: '4' },
      { inputDisplay: '[2, 7, 9, 3, 1]', argsJson: '[[2, 7, 9, 3, 1]]', expectedJson: '12' },
      { inputDisplay: '[2, 1, 1, 2]', argsJson: '[[2, 1, 1, 2]]', expectedJson: '4' },
      { inputDisplay: '[]', argsJson: '[[]]', expectedJson: '0' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[9]]', expectedJson: '9' },
      { inputDisplay: 'hidden', argsJson: '[[0, 0, 0]]', expectedJson: '0' },
      { inputDisplay: 'hidden', argsJson: '[[4, 1, 2, 7, 5, 3, 1]]', expectedJson: '14' },
      { inputDisplay: 'hidden', argsJson: '[[10, 1, 1, 10, 1, 10]]', expectedJson: '30' },
    ],
    relatedTopics: ['Dynamic Programming', 'State Compression', 'Recurrence'],
  },
};
