import { DSAModule } from '../../types/dsa';

export const climbingStairsModule: DSAModule = {
  id: 'climbing-stairs',
  order: 14,
  title: 'Climbing Stairs',
  categoryId: 'dynamic-programming',
  categoryName: 'Dynamic Programming',
  difficulty: 'Easy',
  estimatedMinutes: 16,
  summary: 'Eliminate redundant Fibonacci recursion with O(1)-space dynamic programming.',
  concept:
    'To reach step n taking either 1 or 2 steps at a time, your final move came from step n - 1 (a 1-step jump) or step n - 2 (a 2-step jump). Therefore ways(n) = ways(n - 1) + ways(n - 2). Since each state depends only on the previous two states, two rolling integers replace an entire DP array.',
  realWorldApplication:
    'Introducing overlapping subproblems and state compression, counting valid discrete step schedules, tiling 2×n boards with dominoes, and message decoding counts.',
  howItWorksSteps: [
    'Handle small base cases: if n <= 0 return 0; if n <= 2 return n.',
    'Initialize prev2 = 1 (ways to reach step 1) and prev1 = 2 (ways to reach step 2).',
    'Loop from step 3 to n inclusive.',
    'Compute curr = prev1 + prev2, then shift prev2, prev1 = prev1, curr.',
    'Return prev1.',
  ],
  pseudocode: `FUNCTION climb_stairs(n):
  IF n <= 0: RETURN 0
  IF n <= 2: RETURN n
  prev2 = 1
  prev1 = 2
  FOR step FROM 3 TO n:
    curr = prev1 + prev2
    prev2 = prev1
    prev1 = curr
  RETURN prev1`,
  pythonImplementation: `def climb_stairs(n: int) -> int:
    if n <= 0:
        return 0
    if n <= 2:
        return n

    # prev2 = ways(i - 2), prev1 = ways(i - 1)
    prev2, prev1 = 1, 2
    for _ in range(3, n + 1):
        prev2, prev1 = prev1, prev2 + prev1

    return prev1`,
  timeComplexity: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    explanation:
      'Naive recursion takes O(2^n). Rolling DP performs a single linear loop from 3 to n.',
  },
  spaceComplexity: {
    auxiliary: 'O(1)',
    explanation:
      'Only two integers are maintained at any time instead of an array of length n + 1.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: 'n = 5', expected: '8', note: 'Sequence: 1, 2, 3, 5, 8.' },
    { kind: 'Boundary', input: 'n = 1', expected: '1', note: 'Single 1-step way.' },
    { kind: 'Boundary', input: 'n = 2', expected: '2', note: '[1+1] or [2].' },
    { kind: 'Invalid', input: 'n = 0', expected: '0', note: 'Zero steps yields 0 ways here.' },
    { kind: 'Boundary', input: 'n = 10', expected: '89', note: 'Matches shifted Fibonacci sequence.' },
  ],
  optimizedAlternative: {
    title: 'Matrix Exponentiation',
    description:
      'For astronomically large n (e.g., n = 10^18 modulo M), raise the 2×2 Fibonacci transition matrix to power n via fast exponentiation in O(log n) time.',
    complexity: 'O(log n) time, O(1) space',
  },
  practiceLinks: [
    { label: 'LeetCode 70: Climbing Stairs', url: 'https://leetcode.com/problems/climbing-stairs/' },
    { label: 'LeetCode 746: Min Cost Climbing Stairs', url: 'https://leetcode.com/problems/min-cost-climbing-stairs/' },
  ],
  problem: {
    title: 'Distinct Step Combinations',
    scenario:
      'You are climbing a staircase with n steps. Each time you can climb either 1 or 2 steps. Return how many distinct ways you can reach the top (return 0 if n <= 0).',
    difficulty: 'Easy',
    inputFormat: 'n: int',
    outputFormat: 'int — number of distinct climb sequences.',
    constraints: ['-10 <= n <= 1000'],
    examples: [
      {
        input: 'n = 3',
        output: '3',
        explanation: '(1,1,1), (1,2), and (2,1).',
      },
      {
        input: 'n = 5',
        output: '8',
        explanation: 'ways(4) + ways(3) = 5 + 3 = 8.',
      },
    ],
    entryFunction: 'climb_stairs',
    starterCode: `def climb_stairs(n):
    """Return distinct ways to reach step n taking 1 or 2 steps (0 if n <= 0)."""
    # Write your O(n) time, O(1) space DP solution here
    pass
`,
    referenceSolution: `def climb_stairs(n):
    if n <= 0:
        return 0
    if n <= 2:
        return n
    prev2, prev1 = 1, 2
    for _ in range(3, n + 1):
        prev2, prev1 = prev1, prev2 + prev1
    return prev1
`,
    hints: [
      'Write out answers for n = 1, 2, 3, 4, 5 to spot the recurrence.',
      'To land on step k, your previous step was either k - 1 or k - 2.',
      'Avoid naive recursion—it repeats subproblems exponentially.',
    ],
    visibleTests: [
      { inputDisplay: 'n = 2', argsJson: '[2]', expectedJson: '2' },
      { inputDisplay: 'n = 3', argsJson: '[3]', expectedJson: '3' },
      { inputDisplay: 'n = 5', argsJson: '[5]', expectedJson: '8' },
      { inputDisplay: 'n = 0', argsJson: '[0]', expectedJson: '0' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[1]', expectedJson: '1' },
      { inputDisplay: 'hidden', argsJson: '[10]', expectedJson: '89' },
      { inputDisplay: 'hidden', argsJson: '[-3]', expectedJson: '0' },
      { inputDisplay: 'hidden', argsJson: '[20]', expectedJson: '10946' },
    ],
    relatedTopics: ['Dynamic Programming', 'Fibonacci', 'State Compression'],
  },
};
