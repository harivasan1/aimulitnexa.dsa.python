import { DSAModule } from '../../types/dsa';

export const complexityGrowthCheckModule: DSAModule = {
  id: 'complexity-growth-check',
  order: 27,
  title: 'Complexity & Duplicate Detection',
  categoryId: 'complexity-analysis',
  categoryName: 'Complexity Analysis',
  difficulty: 'Easy',
  estimatedMinutes: 12,
  summary:
    'See how trading O(n) memory for a hash set turns an O(n²) nested loop into a linear O(n) algorithm.',
  realWorldStory: {
    title: 'Vikram’s Duplicate Ticket Gate',
    story:
      'At a college tech fest, Vikram checks thousands of ticket IDs. Comparing every new ticket against every earlier ticket in a plain list starts lagging once the crowd crosses 10,000 students.',
    problem:
      'Given a list of integer ticket IDs, return True if any ID appears at least twice, or False if every ID is distinct.',
    sampleInput: 'ids = [104, 208, 315, 208, 490]',
    sampleOutput: 'true',
    thinkingSteps: [
      'Slow O(n²) way: compare every pair (i, j) using two nested loops. For n = 10,000, that can run ~50 million checks.',
      'Better O(n log n) way: sort a copy and check adjacent elements.',
      'Fastest O(n) way: keep a Python set of seen IDs. If an ID is already in seen, return True immediately.',
    ],
    pythonAnswer: `def has_duplicate(nums):
    seen = set()
    for val in nums:
        if val in seen:
            return True
        seen.add(val)
    return False

print(has_duplicate([104, 208, 315, 208, 490]))`,
    dryRun: [
      'Init: seen = set()',
      'val=104: not in seen -> seen={104}',
      'val=208: not in seen -> seen={104, 208}',
      'val=315: not in seen -> seen={104, 208, 315}',
      'val=208: found in seen! Return True immediately',
    ],
  },
  concept:
    'Big-O notation measures how runtime and memory scale as input size n grows. Nested loops execute O(n²) comparisons, while a hash set answers membership checks in O(1) average time—dropping total runtime to O(n) at the cost of O(n) extra space.',
  realWorldApplication:
    'Gate ticket validation, username uniqueness checks, idempotency keys in payment APIs, and deduplicating streaming logs.',
  howItWorksSteps: [
    'Initialize an empty set seen = set().',
    'Iterate through each element val in nums.',
    'If val is already in seen, return True right away (early exit).',
    'Otherwise add val to seen. Return False after finishing the loop.',
  ],
  pseudocode: `function hasDuplicate(nums):
    seen = empty set
    for val in nums:
        if val in seen:
            return true
        seen.add(val)
    return false`,
  pythonImplementation: `def has_duplicate(nums: list[int]) -> bool:
    """Return True if any integer repeats, using O(n) time and O(n) space."""
    seen: set[int] = set()
    for val in nums:
        if val in seen:
            return True
        seen.add(val)
    return False`,
  timeComplexity: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    explanation: 'Early exit triggers immediately on the second element when duplicates start early; otherwise each item is checked once.',
  },
  spaceComplexity: {
    auxiliary: 'O(n)',
    explanation: 'When all values are distinct, the set stores all n elements.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '[104, 208, 315, 208, 490]', expected: 'true', note: '208 repeats.' },
    { kind: 'Empty', input: '[]', expected: 'false', note: 'No elements means no duplicates.' },
    { kind: 'Boundary', input: '[42]', expected: 'false', note: 'Single item is unique.' },
    { kind: 'Duplicate', input: '[0, 0]', expected: 'true', note: 'Two zeros are duplicates.' },
  ],
  optimizedAlternative: {
    title: 'Sort & Compare Neighbors (Space-Constrained)',
    description: 'Sorting uses O(1) extra space (with in-place sort) and O(n log n) time when extra hash memory cannot be spared.',
    complexity: 'O(n log n) time, O(1) auxiliary space',
  },
  practiceLinks: [
    { label: 'LeetCode 217: Contains Duplicate', url: 'https://leetcode.com/problems/contains-duplicate/' },
    { label: 'Big-O Cheat Sheet', url: 'https://www.bigocheatsheet.com/' },
  ],
  problem: {
    title: 'Detect Duplicate Ticket IDs',
    scenario:
      'Given a list of integer ticket IDs scanned at a gate, return True if any ticket ID appears more than once, otherwise return False. Aim for O(n) time complexity.',
    difficulty: 'Easy',
    inputFormat: 'nums: list[int]',
    outputFormat: 'bool',
    constraints: [
      '0 <= len(nums) <= 10^5',
      '-10^9 <= nums[i] <= 10^9',
    ],
    examples: [
      {
        input: '[104, 208, 315, 208, 490]',
        output: 'true',
        explanation: '208 appears at indices 1 and 3.',
      },
      {
        input: '[1, 2, 3, 4]',
        output: 'false',
        explanation: 'All ticket IDs are distinct.',
      },
    ],
    entryFunction: 'has_duplicate',
    starterCode: `def has_duplicate(nums):
    # Use a set for O(1) membership checks
    pass
`,
    referenceSolution: `def has_duplicate(nums):
    seen = set()
    for val in nums:
        if val in seen:
            return True
        seen.add(val)
    return False
`,
    hints: [
      'A plain list check `val in list` is O(n), making the whole loop O(n²).',
      'Use a Python set instead so `val in seen` is O(1) on average.',
      'Return True the moment you see a repeated number.',
    ],
    visibleTests: [
      { inputDisplay: '[104, 208, 315, 208, 490]', argsJson: '[[104,208,315,208,490]]', expectedJson: 'true' },
      { inputDisplay: '[1, 2, 3, 4]', argsJson: '[[1,2,3,4]]', expectedJson: 'false' },
      { inputDisplay: '[]', argsJson: '[[]]', expectedJson: 'false' },
      { inputDisplay: '[42]', argsJson: '[[42]]', expectedJson: 'false' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[0, 0]]', expectedJson: 'true' },
      { inputDisplay: 'hidden', argsJson: '[[-5, -1, 0, -5]]', expectedJson: 'true' },
      { inputDisplay: 'hidden', argsJson: '[[9, 8, 7, 6, 5, 4, 3, 2, 1]]', expectedJson: 'false' },
      { inputDisplay: 'hidden', argsJson: '[[1000000, -1000000, 1000000]]', expectedJson: 'true' },
    ],
    relatedTopics: ['Complexity Analysis', 'Big-O', 'Hash Sets'],
  },
};
