import { DSAModule } from '../../types/dsa';

export const twoSumModule: DSAModule = {
  id: 'two-sum',
  order: 3,
  title: 'Two Sum',
  categoryId: 'arrays-and-lists',
  categoryName: 'Arrays and Lists',
  difficulty: 'Easy',
  estimatedMinutes: 16,
  summary: 'Trade linear memory for constant-time complement lookups using a hash map.',
  concept:
    'A brute-force pair check tests every (i, j) pair in O(n²). By scanning once and remembering previously seen numbers and their indices in a dictionary (hash map), for each value x we immediately check whether complement = target - x has already been seen.',
  realWorldApplication:
    'Reconciling matching ledger debits/credits, pairing gift-card balances that sum to a purchase price, or finding complementary cache shards.',
  howItWorksSteps: [
    'Create an empty dictionary seen mapping value -> index.',
    'Loop through index i and value num in nums.',
    'Compute complement = target - num.',
    'If complement is already in seen, return [seen[complement], i].',
    'Otherwise store seen[num] = i and continue.',
  ],
  pseudocode: `FUNCTION two_sum(nums, target):
  seen = empty map
  FOR i FROM 0 TO length(nums) - 1:
    complement = target - nums[i]
    IF complement IN seen:
      RETURN [seen[complement], i]
    seen[nums[i]] = i
  RETURN []`,
  pythonImplementation: `def two_sum(nums: list[int], target: int) -> list[int]:
    # Store visited numbers mapped to their earliest index
    seen: dict[int, int] = {}

    for i, num in enumerate(nums):
        complement = target - num
        # Checking dictionary membership is O(1) on average
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i

    return []`,
  timeComplexity: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    explanation:
      'We iterate through the array once. Dictionary lookup and insertion take O(1) amortized time.',
  },
  spaceComplexity: {
    auxiliary: 'O(n)',
    explanation:
      'In the worst case the matching pair includes the last element, so up to n - 1 entries are stored in the hash map.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: 'nums = [2, 7, 11, 15], target = 9', expected: '[0, 1]', note: 'Classic first pair match.' },
    { kind: 'Empty', input: 'nums = [], target = 0', expected: '[]', note: 'No pair exists.' },
    { kind: 'Boundary', input: 'nums = [3, 2, 4], target = 6', expected: '[1, 2]', note: 'Must not reuse index 0 (3+3).' },
    { kind: 'Duplicate', input: 'nums = [3, 3], target = 6', expected: '[0, 1]', note: 'Two distinct indices holding same value.' },
    { kind: 'Invalid', input: 'nums = [1, 2, 3], target = 10', expected: '[]', note: 'No valid pair found.' },
  ],
  optimizedAlternative: {
    title: 'Two Pointers (When Input Is Sorted)',
    description:
      'If the input is already sorted and you only need values (not original indices), two pointers from both ends solve the task in O(n) time and O(1) extra space.',
    complexity: 'O(n) time, O(1) space (sorted)',
  },
  practiceLinks: [
    { label: 'LeetCode 1: Two Sum', url: 'https://leetcode.com/problems/two-sum/' },
    { label: 'LeetCode 167: Two Sum II (Sorted)', url: 'https://leetcode.com/problems/two-sum-ii-input-array-is-sorted/' },
  ],
  problem: {
    title: 'Complementary Expense Pair',
    scenario:
      'Given an array of integer expense amounts and a target reimbursement total, return the two distinct indices [i, j] (with i < j) whose values add up to target. Return [] if no such pair exists.',
    difficulty: 'Easy',
    inputFormat: 'nums: list[int], target: int',
    outputFormat: 'list[int] — two indices [i, j] with i < j, or [].',
    constraints: ['0 <= len(nums) <= 10^5', '-10^9 <= nums[i], target <= 10^9', 'At most one solution is required; do not reuse the same index twice.'],
    examples: [
      {
        input: 'nums = [2, 7, 11, 15], target = 9',
        output: '[0, 1]',
        explanation: 'nums[0] + nums[1] = 2 + 7 = 9.',
      },
      {
        input: 'nums = [3, 3], target = 6',
        output: '[0, 1]',
        explanation: 'Uses both indices holding 3.',
      },
    ],
    entryFunction: 'two_sum',
    starterCode: `def two_sum(nums, target):
    """Return [i, j] with i < j such that nums[i] + nums[j] == target, else []."""
    # Write your O(n) solution here
    pass
`,
    referenceSolution: `def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []
`,
    hints: [
      'Avoid nested loops by storing previously seen numbers in a dictionary.',
      'Check if target - num is already in the dictionary BEFORE inserting num.',
      'Checking first prevents pairing an element with itself.',
    ],
    visibleTests: [
      { inputDisplay: '[2, 7, 11, 15], target=9', argsJson: '[[2,7,11,15],9]', expectedJson: '[0,1]' },
      { inputDisplay: '[3, 2, 4], target=6', argsJson: '[[3,2,4],6]', expectedJson: '[1,2]' },
      { inputDisplay: '[3, 3], target=6', argsJson: '[[3,3],6]', expectedJson: '[0,1]' },
      { inputDisplay: '[], target=0', argsJson: '[[],0]', expectedJson: '[]' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[-3,4,3,90],0]', expectedJson: '[0,2]' },
      { inputDisplay: 'hidden', argsJson: '[[1,2,3],10]', expectedJson: '[]' },
      { inputDisplay: 'hidden', argsJson: '[[0,4,3,0],0]', expectedJson: '[0,3]' },
      { inputDisplay: 'hidden', argsJson: '[[10],10]', expectedJson: '[]' },
    ],
    relatedTopics: ['Arrays', 'Hashing', 'Complement Lookup'],
  },
};
