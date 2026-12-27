import { DSAModule } from '../../types/dsa';

export const subarraySumEqualsKModule: DSAModule = {
  id: 'subarray-sum-equals-k',
  order: 23,
  title: 'Subarray Sum Equals K',
  categoryId: 'hashing',
  categoryName: 'Hashing',
  difficulty: 'Medium',
  estimatedMinutes: 15,
  summary:
    'Combine prefix sums with a frequency dictionary to count contiguous subarrays totaling k in linear time.',
  realWorldStory: {
    title: 'Meera’s Daily Cash Register Audit',
    story:
      'Meera runs a bookstore and logs daily net cash flow (sales minus refunds, so numbers can be positive, zero, or negative). She wants to count how many consecutive day ranges netted exactly $10.',
    problem:
      'Given an integer list nums (which may include negatives and zeros) and a target integer k, return the total number of contiguous subarrays whose elements sum to k.',
    sampleInput: 'nums = [1, 2, 3, -2, 2], k = 3',
    sampleOutput: '4',
    thinkingSteps: [
      'Slow way: check every (start, end) pair and sum the slice, taking O(n^2) time.',
      'Sliding window fails here because negative numbers mean growing the window does not always increase the sum.',
      'Better way: maintain a running prefix sum. A subarray (i..j] sums to k exactly when prefix[j] - prefix[i] == k, meaning prefix[i] == prefix[j] - k.',
      'Store how many times each prefix sum has been seen so far in a hash map (starting with {0: 1} for subarrays that begin at index 0).',
    ],
    pythonAnswer: `def count_subarrays_sum_k(nums, k):
    # Map prefix_sum -> how many times we have seen it
    seen = {0: 1}
    running = 0
    total = 0

    for val in nums:
        running += val
        # Any earlier prefix equal to (running - k) forms a valid subarray
        total += seen.get(running - k, 0)
        seen[running] = seen.get(running, 0) + 1

    return total

print(count_subarrays_sum_k([1, 2, 3, -2, 2], 3))`,
    dryRun: [
      'Init: seen={0: 1}, running=0, total=0',
      'val=1: running=1, need=-2 (0) → total=0, seen={0:1, 1:1}',
      'val=2: running=3, need=0 (+1) → total=1, seen={0:1, 1:1, 3:1}',
      'val=3: running=6, need=3 (+1) → total=2, seen={0:1, 1:1, 3:1, 6:1}',
      'val=-2: running=4, need=1 (+1) → total=3, seen={0:1, 1:1, 3:1, 6:1, 4:1}',
      'val=2: running=6, need=3 (+1) → total=4, seen updated',
      'Return 4 ([1,2], [3], [2,3,-2], [3,-2,2])',
    ],
  },
  concept:
    'Prefix sum hashing turns a range-sum query into an O(1) dictionary lookup. By recording how many times each cumulative sum has occurred before the current index, we instantly know how many valid subarrays end at the current index—even with negative values and zeros.',
  realWorldApplication:
    'Financial ledger anomaly detection, sensor drift window counting, balanced binary log detection (mapping 0 to -1), and network burst audits.',
  howItWorksSteps: [
    'Create a dictionary seen initialized with {0: 1} to represent the empty prefix before index 0.',
    'Initialize running = 0 and total = 0.',
    'For each number val in nums, add val to running.',
    'Look up need = running - k in seen and add its frequency to total.',
    'Increment seen[running] by 1 (after querying, so we only count non-empty subarrays).',
    'Return total after processing all elements.',
  ],
  pseudocode: `function countSubarraysSumK(nums, k):
    seen = {0: 1}
    running = 0
    total = 0
    for val in nums:
        running = running + val
        total = total + seen.get(running - k, 0)
        seen[running] = seen.get(running, 0) + 1
    return total`,
  pythonImplementation: `def count_subarrays_sum_k(nums: list[int], k: int) -> int:
    """Count contiguous subarrays summing to k using prefix sum hashing."""
    seen: dict[int, int] = {0: 1}
    running = 0
    total = 0

    for val in nums:
        running += val
        need = running - k
        if need in seen:
            total += seen[need]
        seen[running] = seen.get(running, 0) + 1

    return total`,
  timeComplexity: {
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    explanation: 'Each element is visited once with O(1) average dictionary lookup and update.',
  },
  spaceComplexity: {
    auxiliary: 'O(n)',
    explanation: 'In the worst case all n prefix sums are distinct and stored in the dictionary.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '[1, 1, 1], k=2', expected: '2', note: 'Subarrays [0..1] and [1..2].' },
    { kind: 'Normal', input: '[1, 2, 3, -2, 2], k=3', expected: '4', note: 'Handles negative numbers cleanly.' },
    { kind: 'Duplicate', input: '[0, 0, 0], k=0', expected: '6', note: 'All 3*4/2 non-empty subarrays sum to 0.' },
    { kind: 'Empty', input: '[], k=0', expected: '0', note: 'No non-empty subarrays exist.' },
  ],
  optimizedAlternative: {
    title: 'Two-Pointer Sliding Window (Non-Negative Only)',
    description: 'If every number in nums is guaranteed >= 0, a sliding window achieves O(1) auxiliary space instead of O(n).',
    complexity: 'O(n) time, O(1) space',
  },
  practiceLinks: [
    { label: 'LeetCode 560: Subarray Sum Equals K', url: 'https://leetcode.com/problems/subarray-sum-equals-k/' },
    { label: 'LeetCode 974: Subarray Sums Divisible by K', url: 'https://leetcode.com/problems/subarray-sums-divisible-by-k/' },
  ],
  problem: {
    title: 'Exact Target Cashflow Windows',
    scenario:
      'Given daily net cashflow deltas (positive, zero, or negative) and a target total k, count how many contiguous non-empty day windows sum to exactly k.',
    difficulty: 'Medium',
    inputFormat: 'nums: list[int], k: int',
    outputFormat: 'int',
    constraints: [
      '0 <= len(nums) <= 2 * 10^4',
      '-1000 <= nums[i] <= 1000',
      '-10^7 <= k <= 10^7',
    ],
    examples: [
      {
        input: 'nums=[1, 2, 3], k=3',
        output: '2',
        explanation: 'Subarrays [1, 2] and [3] each sum to 3.',
      },
      {
        input: 'nums=[0, 0, 0], k=0',
        output: '6',
        explanation: 'Six non-empty ranges all sum to 0.',
      },
    ],
    entryFunction: 'count_subarrays_sum_k',
    starterCode: `def count_subarrays_sum_k(nums, k):
    # Track prefix sum frequencies in a dictionary
    pass
`,
    referenceSolution: `def count_subarrays_sum_k(nums, k):
    seen = {0: 1}
    running = 0
    total = 0
    for val in nums:
        running += val
        total += seen.get(running - k, 0)
        seen[running] = seen.get(running, 0) + 1
    return total
`,
    hints: [
      'Initialize your frequency map with {0: 1}.',
      'Query seen.get(running - k, 0) BEFORE incrementing seen[running].',
      'This handles k = 0 correctly because an empty subarray is not counted.',
    ],
    visibleTests: [
      { inputDisplay: '[1, 1, 1], k=2', argsJson: '[[1, 1, 1], 2]', expectedJson: '2' },
      { inputDisplay: '[1, 2, 3], k=3', argsJson: '[[1, 2, 3], 3]', expectedJson: '2' },
      { inputDisplay: '[1, 2, 3, -2, 2], k=3', argsJson: '[[1, 2, 3, -2, 2], 3]', expectedJson: '4' },
      { inputDisplay: '[], k=0', argsJson: '[[], 0]', expectedJson: '0' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[0, 0, 0], 0]', expectedJson: '6' },
      { inputDisplay: 'hidden', argsJson: '[[-1, -1, 1], 0]', expectedJson: '1' },
      { inputDisplay: 'hidden', argsJson: '[[5], 5]', expectedJson: '1' },
      { inputDisplay: 'hidden', argsJson: '[[3, 4, 7, 2, -3, 1, 4, 2], 7]', expectedJson: '4' },
    ],
    relatedTopics: ['Hashing', 'Prefix Sums', 'Arrays'],
  },
};
