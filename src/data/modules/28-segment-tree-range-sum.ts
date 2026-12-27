import { DSAModule } from '../../types/dsa';

export const segmentTreeRangeSumModule: DSAModule = {
  id: 'segment-tree-range-sum',
  order: 28,
  title: 'Segment Tree (Range Sum & Updates)',
  categoryId: 'advanced-algorithms',
  categoryName: 'Advanced Algorithms',
  difficulty: 'Expert',
  estimatedMinutes: 30,
  summary:
    'Process interleaved point updates and range sum queries in O(log n) each using an iterative binary segment tree.',
  realWorldStory: {
    title: 'Meera’s Live Sales Dashboard',
    story:
      'Meera tracks hourly sales across 10,000 stores. Managers constantly update a single store’s total while simultaneously asking for the sum across stores L through R. Re-summing slices every time is too slow, and rebuilding a prefix-sum array on every update is also too slow.',
    problem:
      'Given an initial list nums and a list of operations where ["update", idx, val] sets nums[idx] = val and ["sum", left, right] asks for the inclusive sum nums[left..right], return the list of all query results.',
    sampleInput: 'nums = [1, 3, 5], ops = [["sum", 0, 2], ["update", 1, 2], ["sum", 0, 2]]',
    sampleOutput: '[9, 8]',
    thinkingSteps: [
      'Slow way: sum slices in O(n) per query or rebuild prefix sums in O(n) per update.',
      'Segment Tree way: place the n array elements in leaves at indices [size..size+n-1] of a 2*size binary array (where size is the next power of 2 >= n).',
      'Each internal node tree[i] stores tree[2*i] + tree[2*i + 1]. Point updates walk upward dividing index by 2; inclusive range sums walk inward from left and right in O(log n).',
    ],
    pythonAnswer: `def segment_tree_queries(nums, ops):
    n = len(nums)
    if n == 0:
        return []
    # Bottom-up iterative segment tree
    tree = [0] * (2 * n)
    for i, val in enumerate(nums):
        tree[n + i] = val
    for i in range(n - 1, 0, -1):
        tree[i] = tree[i * 2] + tree[i * 2 + 1]

    results = []
    for op in ops:
        if op[0] == "update":
            pos = n + op[1]
            tree[pos] = op[2]
            pos //= 2
            while pos >= 1:
                tree[pos] = tree[pos * 2] + tree[pos * 2 + 1]
                pos //= 2
        elif op[0] == "sum":
            left = n + op[1]
            right = n + op[2]
            total = 0
            while left <= right:
                if left % 2 == 1:
                    total += tree[left]
                    left += 1
                if right % 2 == 0:
                    total += tree[right]
                    right -= 1
                left //= 2
                right //= 2
            results.append(total)
    return results

print(segment_tree_queries([1, 3, 5], [["sum", 0, 2], ["update", 1, 2], ["sum", 0, 2]]))`,
    dryRun: [
      'n=3, leaves at [3..5]: tree=[0, 0, 0, 1, 3, 5]',
      'Build parents: tree[2] = tree[4]+tree[5] = 3+5 = 8; tree[1] = tree[2]+tree[3] = 8+1 = 9',
      'Query ["sum", 0, 2]: left=3 (odd -> add tree[3]=1, left=4), right=5 (odd), halve -> left=2, right=2 -> add tree[2]=8 -> total=9',
      'Update ["update", 1, 2]: tree[4]=2 -> tree[2]=2+5=7 -> tree[1]=7+1=8',
      'Query ["sum", 0, 2]: returns 8',
    ],
  },
  concept:
    'An iterative (bottom-up) segment tree packs a complete binary tree of range aggregates into a compact 2n array—avoiding recursion overhead while supporting both point updates and associative range queries (sum, min, max, gcd, XOR) in O(log n) worst-case time.',
  realWorldApplication:
    'Time-series analytics rollups, financial order-book depth aggregation, leaderboard range queries, and competitive programming range-query engines.',
  howItWorksSteps: [
    'Allocate tree of length 2 * n and copy nums into tree[n : 2*n].',
    'Build parent nodes backward from n - 1 down to 1: tree[i] = tree[2*i] + tree[2*i + 1].',
    'On update(idx, val): set tree[n + idx] = val and recompute ancestors up to index 1.',
    'On sum(left, right): shift both by n; while left <= right, include odd left or even right edges, then halve both indices.',
  ],
  pseudocode: `build(nums):
    n = len(nums); tree = array(2 * n)
    copy nums into tree[n .. 2n-1]
    for i from n-1 down to 1:
        tree[i] = tree[2i] + tree[2i+1]

update(idx, val):
    pos = n + idx; tree[pos] = val
    while pos > 1:
        pos = pos // 2
        tree[pos] = tree[2*pos] + tree[2*pos+1]

query(l, r):
    l += n; r += n; total = 0
    while l <= r:
        if l is odd: total += tree[l]; l += 1
        if r is even: total += tree[r]; r -= 1
        l //= 2; r //= 2
    return total`,
  pythonImplementation: `def segment_tree_queries(nums: list[int], ops: list[list]) -> list[int]:
    """Answer interleaved point updates and inclusive range sums in O(log n)."""
    n = len(nums)
    if n == 0:
        return []

    tree = [0] * (2 * n)
    for i, val in enumerate(nums):
        tree[n + i] = val
    for i in range(n - 1, 0, -1):
        tree[i] = tree[i * 2] + tree[i * 2 + 1]

    results: list[int] = []
    for op in ops:
        cmd = op[0]
        if cmd == "update":
            pos = n + op[1]
            tree[pos] = op[2]
            pos //= 2
            while pos >= 1:
                tree[pos] = tree[pos * 2] + tree[pos * 2 + 1]
                pos //= 2
        elif cmd == "sum":
            left = n + op[1]
            right = n + op[2]
            total = 0
            while left <= right:
                if left % 2 == 1:
                    total += tree[left]
                    left += 1
                if right % 2 == 0:
                    total += tree[right]
                    right -= 1
                left //= 2
                right //= 2
            results.append(total)

    return results`,
  timeComplexity: {
    best: 'O(n + q)',
    average: 'O(n + q log n)',
    worst: 'O(n + q log n)',
    explanation: 'Building the tree takes O(n); each of the q update or sum operations runs in O(log n).',
  },
  spaceComplexity: {
    auxiliary: 'O(n)',
    explanation: 'Stores exactly 2n integers—half the memory of a traditional 4n recursive segment tree.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: 'nums=[1,3,5], ops=[["sum",0,2],["update",1,2],["sum",0,2]]', expected: '[9, 8]', note: 'Middle element drops from 3 to 2.' },
    { kind: 'Empty', input: 'nums=[], ops=[]', expected: '[]', note: 'Empty input array returns empty result.' },
    { kind: 'Boundary', input: 'nums=[7], ops=[["sum",0,0],["update",0,-3],["sum",0,0]]', expected: '[7, -3]', note: 'Single-element tree handles negatives.' },
    { kind: 'Normal', input: 'nums=[2,4,6,8], ops=[["sum",1,2],["update",2,10],["sum",1,3]]', expected: '[10, 22]', note: 'Partial inner range queries.' },
  ],
  optimizedAlternative: {
    title: 'Fenwick Tree (Binary Indexed Tree)',
    description: 'For strictly invertible operations like prefix/range sum, a Fenwick tree achieves the same O(log n) bounds with n + 1 space and even smaller constant factors.',
    complexity: 'O(n + q log n) time, O(n) space',
  },
  practiceLinks: [
    { label: 'LeetCode 307: Range Sum Query - Mutable', url: 'https://leetcode.com/problems/range-sum-query-mutable/' },
    { label: 'CP-Algorithms: Segment Tree', url: 'https://cp-algorithms.com/data_structures/segment_tree.html' },
  ],
  problem: {
    title: 'Mutable Range Sum Engine',
    scenario:
      'Build a mutable range-sum engine supporting interleaved ["update", idx, val] and ["sum", left, right] (inclusive) operations over an array of integers. Achieve O(log n) per operation using a segment tree or Fenwick tree.',
    difficulty: 'Expert',
    inputFormat: 'nums: list[int], ops: list[list]',
    outputFormat: 'list[int]',
    constraints: [
      '0 <= len(nums) <= 10^5',
      '0 <= len(ops) <= 10^5',
      '-10^6 <= nums[i], val <= 10^6',
      '0 <= idx, left <= right < len(nums)',
    ],
    examples: [
      {
        input: 'nums=[1,3,5], ops=[["sum",0,2],["update",1,2],["sum",0,2]]',
        output: '[9, 8]',
        explanation: '1+3+5 = 9, then updating index 1 to 2 yields 1+2+5 = 8.',
      },
      {
        input: 'nums=[2,4,6,8], ops=[["sum",1,2],["update",2,10],["sum",1,3]]',
        output: '[10, 22]',
        explanation: '4+6=10, then 4+10+8=22.',
      },
    ],
    entryFunction: 'segment_tree_queries',
    starterCode: `def segment_tree_queries(nums, ops):
    # Implement an iterative 2*n segment tree for O(log n) update & sum
    pass
`,
    referenceSolution: `def segment_tree_queries(nums, ops):
    n = len(nums)
    if n == 0:
        return []
    tree = [0] * (2 * n)
    for i, val in enumerate(nums):
        tree[n + i] = val
    for i in range(n - 1, 0, -1):
        tree[i] = tree[i * 2] + tree[i * 2 + 1]

    results = []
    for op in ops:
        cmd = op[0]
        if cmd == "update":
            pos = n + op[1]
            tree[pos] = op[2]
            pos //= 2
            while pos >= 1:
                tree[pos] = tree[pos * 2] + tree[pos * 2 + 1]
                pos //= 2
        elif cmd == "sum":
            left = n + op[1]
            right = n + op[2]
            total = 0
            while left <= right:
                if left % 2 == 1:
                    total += tree[left]
                    left += 1
                if right % 2 == 0:
                    total += tree[right]
                    right -= 1
                left //= 2
                right //= 2
            results.append(total)
    return results
`,
    hints: [
      'Store original values at indices n .. 2*n - 1 of a list of size 2*n.',
      'Build parents with `tree[i] = tree[2*i] + tree[2*i + 1]` for i from n - 1 down to 1.',
      'In a query, add `tree[left]` if `left` is odd (then `left += 1`) and add `tree[right]` if `right` is even (then `right -= 1`).',
    ],
    visibleTests: [
      { inputDisplay: 'nums=[1,3,5], sum/update/sum', argsJson: '[[1,3,5],[["sum",0,2],["update",1,2],["sum",0,2]]]', expectedJson: '[9,8]' },
      { inputDisplay: 'nums=[2,4,6,8], partial ranges', argsJson: '[[2,4,6,8],[["sum",1,2],["update",2,10],["sum",1,3]]]', expectedJson: '[10,22]' },
      { inputDisplay: 'nums=[7], single element + negative update', argsJson: '[[7],[["sum",0,0],["update",0,-3],["sum",0,0]]]', expectedJson: '[7,-3]' },
      { inputDisplay: 'nums=[], empty ops', argsJson: '[[],[]]', expectedJson: '[]' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[5,10,15,20,25],[["sum",0,4],["sum",2,2],["update",0,0],["update",4,0],["sum",0,4]]]', expectedJson: '[75,15,45]' },
      { inputDisplay: 'hidden', argsJson: '[[-1,-2,-3,-4],[["sum",0,3],["update",1,10],["sum",0,2]]]', expectedJson: '[-10,6]' },
      { inputDisplay: 'hidden', argsJson: '[[1,1,1,1,1,1,1],[["sum",0,6],["update",3,10],["sum",2,4],["sum",0,6]]]', expectedJson: '[7,12,16]' },
      { inputDisplay: 'hidden', argsJson: '[[10,20],[["update",0,5],["update",1,5]]]', expectedJson: '[]' },
    ],
    relatedTopics: ['Segment Tree', 'Fenwick Tree', 'Advanced Algorithms', 'Range Queries'],
  },
};
