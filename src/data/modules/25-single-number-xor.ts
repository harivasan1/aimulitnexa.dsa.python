import { DSAModule } from '../../types/dsa';

export const singleNumberXorModule: DSAModule = {
  id: 'single-number-xor',
  order: 25,
  title: 'Single Number (XOR Trick)',
  categoryId: 'bit-manipulation',
  categoryName: 'Bit Manipulation',
  difficulty: 'Easy',
  estimatedMinutes: 10,
  summary:
    'Find the unique element among paired duplicates in O(n) time and O(1) space using bitwise XOR cancellation.',
  realWorldStory: {
    title: 'Rohan’s Missing Warehouse Crate',
    story:
      'Every warehouse crate is scanned twice—once arriving and once leaving. At closing time, Rohan notices one crate ID was only scanned once and needs to spot it without building a giant spreadsheet.',
    problem:
      'Given a non-empty list of integers where every element appears exactly twice except one element that appears once, return that single unique integer.',
    sampleInput: 'nums = [4, 1, 2, 1, 2]',
    sampleOutput: '4',
    thinkingSteps: [
      'Slow-memory way: count frequencies in a dictionary and return the key with count 1. That takes O(n) extra space.',
      'Key bitwise facts: a ^ a == 0 (a number XORed with itself cancels out) and a ^ 0 == a.',
      'XOR is commutative and associative, so order does not matter: XORing every number cancels all pairs to 0, leaving only the single unpaired number.',
    ],
    pythonAnswer: `def single_number(nums):
    # Start accumulator at 0 (identity element for XOR)
    result = 0
    for val in nums:
        # Paired duplicates cancel out: x ^ x == 0
        result ^= val
    return result

print(single_number([4, 1, 2, 1, 2]))`,
    dryRun: [
      'Init: result = 0',
      'val=4: 0 ^ 4 = 4',
      'val=1: 4 ^ 1 = 5',
      'val=2: 5 ^ 2 = 7',
      'val=1: 7 ^ 1 = 6  (cancels earlier 1)',
      'val=2: 6 ^ 2 = 4  (cancels earlier 2)',
      'Return 4',
    ],
  },
  concept:
    'Bitwise exclusive-OR (^) flips a bit only where two operands differ. Because XOR forms an abelian group where every integer is its own inverse (x ^ x = 0) and 0 is the identity (x ^ 0 = x), folding XOR over any list cancels every even-count element in O(1) extra space.',
  realWorldApplication:
    'Parity checksums, RAID-5 disk failure reconstruction, duplicate packet cancellation, and finding missing/unpaired IDs in low-memory embedded streams.',
  howItWorksSteps: [
    'Initialize result = 0.',
    'Loop over each integer val in nums.',
    'Update result = result ^ val.',
    'Return result—every paired number has canceled to zero.',
  ],
  pseudocode: `function singleNumber(nums):
    result = 0
    for val in nums:
        result = result XOR val
    return result`,
  pythonImplementation: `def single_number(nums: list[int]) -> int:
    """Find the unique unpaired integer in O(n) time and O(1) space."""
    result = 0
    for val in nums:
        result ^= val
    return result`,
  timeComplexity: {
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    explanation: 'Applies a single bitwise XOR per element in one linear pass.',
  },
  spaceComplexity: {
    auxiliary: 'O(1)',
    explanation: 'Uses a single accumulator integer regardless of array length.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '[4, 1, 2, 1, 2]', expected: '4', note: '1s and 2s cancel, leaving 4.' },
    { kind: 'Boundary', input: '[7]', expected: '7', note: 'Single element array returns itself.' },
    { kind: 'Normal', input: '[-3, 5, -3]', expected: '5', note: 'Works identically with negative integers.' },
    { kind: 'Duplicate', input: '[0, 9, 0]', expected: '9', note: 'Zeros cancel safely.' },
  ],
  optimizedAlternative: {
    title: 'Bit Counting Modulo 3 (Single Number II)',
    description: 'When every other element appears three times instead of twice, count each bit position modulo 3 to isolate the unique value.',
    complexity: 'O(n) time, O(1) space',
  },
  practiceLinks: [
    { label: 'LeetCode 136: Single Number', url: 'https://leetcode.com/problems/single-number/' },
    { label: 'LeetCode 137: Single Number II', url: 'https://leetcode.com/problems/single-number-ii/' },
  ],
  problem: {
    title: 'Unpaired Crate Scan ID',
    scenario:
      'Every crate ID in a warehouse scan log appears twice (in and out), except one missing crate ID that appears exactly once. Return that ID using O(1) extra space.',
    difficulty: 'Easy',
    inputFormat: 'nums: list[int]',
    outputFormat: 'int',
    constraints: [
      '1 <= len(nums) <= 10^5 (always odd)',
      '-10^6 <= nums[i] <= 10^6',
      'Every value except one appears exactly twice.',
    ],
    examples: [
      {
        input: '[4, 1, 2, 1, 2]',
        output: '4',
        explanation: 'Pairs (1,1) and (2,2) cancel under XOR.',
      },
      {
        input: '[2, 2, 1]',
        output: '1',
        explanation: 'Pair (2,2) cancels, leaving 1.',
      },
    ],
    entryFunction: 'single_number',
    starterCode: `def single_number(nums):
    # Fold bitwise XOR across nums
    pass
`,
    referenceSolution: `def single_number(nums):
    result = 0
    for val in nums:
        result ^= val
    return result
`,
    hints: [
      'What does x ^ x equal for any integer x?',
      'What does x ^ 0 equal?',
      'Try combining all elements with ^= inside one loop.',
    ],
    visibleTests: [
      { inputDisplay: '[2, 2, 1]', argsJson: '[[2, 2, 1]]', expectedJson: '1' },
      { inputDisplay: '[4, 1, 2, 1, 2]', argsJson: '[[4, 1, 2, 1, 2]]', expectedJson: '4' },
      { inputDisplay: '[7]', argsJson: '[[7]]', expectedJson: '7' },
      { inputDisplay: '[-3, 5, -3]', argsJson: '[[-3, 5, -3]]', expectedJson: '5' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[0, 9, 0]]', expectedJson: '9' },
      { inputDisplay: 'hidden', argsJson: '[[-100, -100, -42]]', expectedJson: '-42' },
      { inputDisplay: 'hidden', argsJson: '[[11, 22, 33, 44, 33, 22, 11]]', expectedJson: '44' },
      { inputDisplay: 'hidden', argsJson: '[[0]]', expectedJson: '0' },
    ],
    relatedTopics: ['Bit Manipulation', 'XOR', 'Constant Space'],
  },
};
