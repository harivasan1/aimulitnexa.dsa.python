export interface BruteForceComparison {
  label: string;
  timeComplexity: string;
  spaceComplexity: string;
  code: string;
  benchmarkLabel: string;
  benchmarkArgsJson: string;
}

export interface ProblemExtra {
  improvementSuggestions: string[];
  followUpChallenges: string[];
  bruteForce?: BruteForceComparison;
}

export const PROBLEM_EXTRAS: Record<string, ProblemExtra> = {
  'linear-search': {
    improvementSuggestions: [
      'Avoid scanning past the first match — return immediately once arr[i] == target.',
      'If the same list is searched repeatedly and can be sorted once, switch to Binary Search (O(log n)) or a hash set/dictionary (O(1) average lookup).',
    ],
    followUpChallenges: [
      'Return all indices where the target appears instead of just the first match.',
      'Search a list of dictionaries by a specific key (for example, product SKU).',
      'Implement sentinel linear search to remove one bounds check per loop iteration.',
    ],
  },
  'binary-search': {
    improvementSuggestions: [
      'Always use lo + (hi - lo) // 2 as a habit to avoid integer overflow in fixed-width languages.',
      'Keep the loop invariant clear (lo <= hi with inclusive bounds) so boundary elements never cause infinite loops.',
    ],
    followUpChallenges: [
      'Find the first and last occurrence of a target in a sorted array with duplicates.',
      'Search in a rotated sorted array without finding the pivot first.',
      'Apply binary search on an answer space (e.g., minimum shipping capacity).',
    ],
    bruteForce: {
      label: 'Linear Scan (Brute Force)',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      code: `def binary_search(nums, target):
    for i, val in enumerate(nums):
        if val == target:
            return i
    return -1
`,
      benchmarkLabel: 'Sorted list of 2,000 integers (target = 1,999)',
      benchmarkArgsJson: JSON.stringify([Array.from({ length: 2000 }, (_, i) => i), 1999]),
    },
  },
  'two-sum': {
    improvementSuggestions: [
      'Store each seen value in a dict as you scan so you find complements in O(1) average time instead of using nested loops.',
      'Check (target - val) before inserting val into the map so the same element is never paired with itself.',
    ],
    followUpChallenges: [
      'Solve Two Sum II on a sorted array in O(1) extra space using two pointers.',
      'Return all unique pairs summing to target without duplicate pairs.',
      'Extend the idea to Three Sum (a + b + c == 0) in O(n²) time.',
    ],
    bruteForce: {
      label: 'Nested Pair Loop (Brute Force)',
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(1)',
      code: `def two_sum(nums, target):
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []
`,
      benchmarkLabel: '300 integers, matching pair at the very end',
      benchmarkArgsJson: JSON.stringify([
        Array.from({ length: 300 }, (_, i) => (i === 298 ? 10001 : i === 299 ? 10002 : i)),
        20003,
      ]),
    },
  },
  'kadanes-algorithm': {
    improvementSuggestions: [
      'Handle all-negative arrays by initializing current_sum and best_sum to nums[0], never to 0.',
      'Keep only two scalar variables instead of building a full DP array so extra memory stays O(1).',
    ],
    followUpChallenges: [
      'Also return the start and end indices of the maximum-sum subarray.',
      'Solve Maximum Circular Subarray Sum (wrapping from end back to start).',
      'Adapt the DP state for Maximum Product Subarray (tracking both min and max so far).',
    ],
    bruteForce: {
      label: 'Check All Subarrays (Brute Force)',
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(1)',
      code: `def max_subarray(nums):
    if not nums:
        return 0
    best = nums[0]
    n = len(nums)
    for i in range(n):
        running = 0
        for j in range(i, n):
            running += nums[j]
            if running > best:
                best = running
    return best
`,
      benchmarkLabel: '180 alternating positive & negative numbers',
      benchmarkArgsJson: JSON.stringify([
        Array.from({ length: 180 }, (_, i) => (i % 3 === 0 ? -(i % 7) - 1 : (i % 9) + 1)),
      ]),
    },
  },
  'bubble-sort': {
    improvementSuggestions: [
      'Include a swapped flag to stop early when the array becomes sorted before the last pass.',
      'For large unsorted arrays, prefer Merge Sort, Quick Sort, Heap Sort, or Python’s built-in Timsort (O(n log n)).',
    ],
    followUpChallenges: [
      'Count how many swaps Bubble Sort performs (this equals the inversion count).',
      'Implement Cocktail Shaker Sort (bidirectional bubbling) to handle "turtles" near the end.',
    ],
  },
  'insertion-sort': {
    improvementSuggestions: [
      'Shift larger elements right instead of performing repeated 3-step swaps inside the inner loop.',
      'Insertion Sort excels on nearly sorted data and tiny subarrays; combine it with Merge/Quick Sort for hybrid speed.',
    ],
    followUpChallenges: [
      'Use binary search to locate the insertion index (Binary Insertion Sort) and compare comparisons vs. shifts.',
      'Adapt Insertion Sort to sort a singly linked list cleanly in-place.',
    ],
  },
  'selection-sort': {
    improvementSuggestions: [
      'Guard the swap with if min_idx != i so you do not swap an element with itself.',
      'Selection Sort minimizes total writes (at most n - 1 swaps), which is helpful only when writes are extremely expensive.',
    ],
    followUpChallenges: [
      'Make Selection Sort stable by shifting elements instead of swapping.',
      'Find both the minimum and maximum in each pass to halve the number of passes.',
    ],
  },
  'merge-sort': {
    improvementSuggestions: [
      'In production Python, consider passing index bounds (lo, hi) or reusing a scratch buffer to reduce slice copies.',
      'Switch to Insertion Sort for tiny subarrays (e.g., length <= 16) to trim recursion overhead.',
    ],
    followUpChallenges: [
      'Count inversions in an array during the merge step in O(n log n) time.',
      'Merge k sorted lists efficiently using a min-heap.',
      'Implement iterative bottom-up Merge Sort with zero recursion stack.',
    ],
    bruteForce: {
      label: 'Bubble Sort (Quadratic Baseline)',
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(1)',
      code: `def merge_sort(arr):
    a = arr[:]
    n = len(a)
    for i in range(n):
        swapped = False
        for j in range(0, n - i - 1):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break
    return a
`,
      benchmarkLabel: '220 reverse-sorted numbers',
      benchmarkArgsJson: JSON.stringify([Array.from({ length: 220 }, (_, i) => 220 - i)]),
    },
  },
  'quick-sort': {
    improvementSuggestions: [
      'Use a middle, median-of-three, or randomized pivot so already-sorted inputs do not trigger O(n²) behavior.',
      'Use iterative partitioning or recurse on the smaller partition first to bound stack depth at O(log n).',
    ],
    followUpChallenges: [
      'Implement 3-way Dutch National Flag partitioning for inputs with many duplicate values.',
      'Adapt partitioning into Quickselect to find the k-th smallest element in O(n) average time.',
    ],
    bruteForce: {
      label: 'Insertion Sort (Quadratic Baseline)',
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(1)',
      code: `def quick_sort(arr):
    a = arr[:]
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
    return a
`,
      benchmarkLabel: '220 reverse-sorted numbers',
      benchmarkArgsJson: JSON.stringify([Array.from({ length: 220 }, (_, i) => 220 - i)]),
    },
  },
  'heap-sort': {
    improvementSuggestions: [
      'Build the heap bottom-up from n // 2 - 1 down to 0 so heapification runs in O(n) instead of O(n log n).',
      'Use an iterative sift_down loop to guarantee strict O(1) auxiliary space with zero recursion frames.',
    ],
    followUpChallenges: [
      'Find the k largest elements in a stream using a min-heap of size k.',
      'Maintain the running median of a number stream using two heaps.',
    ],
    bruteForce: {
      label: 'Selection Sort (Quadratic Baseline)',
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(1)',
      code: `def heap_sort(arr):
    a = arr[:]
    n = len(a)
    for i in range(n):
        min_idx = i
        for j in range(i + 1, n):
            if a[j] < a[min_idx]:
                min_idx = j
        a[i], a[min_idx] = a[min_idx], a[i]
    return a
`,
      benchmarkLabel: '220 reverse-sorted numbers',
      benchmarkArgsJson: JSON.stringify([Array.from({ length: 220 }, (_, i) => 220 - i)]),
    },
  },
  'balanced-parentheses': {
    improvementSuggestions: [
      'Use a dictionary mapping each closing bracket to its opening partner to keep matching logic clean and extensible.',
      'Return False early when a closing bracket arrives on an empty stack or if len(s) is odd (when only brackets exist).',
    ],
    followUpChallenges: [
      'Return the minimum number of bracket insertions needed to make a string valid.',
      'Find the length of the longest valid parentheses substring.',
      'Extend the parser to ignore quoted string literals containing brackets.',
    ],
  },
  'reverse-linked-list': {
    improvementSuggestions: [
      'Prefer the iterative three-pointer approach (prev, curr, nxt) so large lists never hit Python’s recursion limit.',
      'Always save nxt = curr.next before rewiring curr.next = prev.',
    ],
    followUpChallenges: [
      'Reverse only the sublist between positions left and right in a single pass.',
      'Reverse linked list nodes in groups of k.',
      'Check if a singly linked list is a palindrome in O(1) extra space.',
    ],
  },
  'floyd-cycle-detection': {
    improvementSuggestions: [
      'Guard both fast != -1 and next_idx[fast] != -1 before taking the double hop.',
      'Check slow == fast only after advancing both pointers so index 0 does not falsely trigger immediately.',
    ],
    followUpChallenges: [
      'Return the exact entry node index where the cycle begins (reset one pointer to 0 after collision).',
      'Compute the length of the cycle in O(1) extra space.',
      'Apply fast/slow pointers to solve Happy Number (cycle in digit-square sums).',
    ],
    bruteForce: {
      label: 'Visited Set (Extra Memory Baseline)',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      code: `def has_cycle(next_idx):
    seen = set()
    curr = 0
    while curr != -1:
        if curr in seen:
            return True
        seen.add(curr)
        curr = next_idx[curr]
    return False
`,
      benchmarkLabel: 'Chain of 500 nodes looping back to node 200',
      benchmarkArgsJson: JSON.stringify([
        Array.from({ length: 500 }, (_, i) => (i === 499 ? 200 : i + 1)),
      ]),
    },
  },
  'queue-using-stacks': {
    improvementSuggestions: [
      'Only move elements from in_stack to out_stack when out_stack is completely empty — this preserves FIFO order and amortized O(1) cost.',
      'Avoid moving elements back to in_stack after each pop or peek, which degrades performance to O(n) per operation.',
    ],
    followUpChallenges: [
      'Implement a MinQueue that also supports get_min() in O(1) amortized time.',
      'Implement a Stack using two Queues.',
    ],
  },
  'subarray-sum-equals-k': {
    improvementSuggestions: [
      'Always seed the prefix-frequency map with {0: 1} so subarrays starting at index 0 are counted.',
      'Query seen.get(running - k, 0) before updating seen[running] to avoid counting empty subarrays when k == 0.',
    ],
    followUpChallenges: [
      'Count subarrays whose sum is divisible by k.',
      'Return the length of the longest subarray with sum equal to k.',
      'Count subarrays with an equal number of 0s and 1s by mapping 0 -> -1.',
    ],
    bruteForce: {
      label: 'Nested Subarray Sums (Brute Force)',
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(1)',
      code: `def count_subarrays_sum_k(nums, k):
    total = 0
    n = len(nums)
    for i in range(n):
        running = 0
        for j in range(i, n):
            running += nums[j]
            if running == k:
                total += 1
    return total
`,
      benchmarkLabel: '220 integers with target k = 5',
      benchmarkArgsJson: JSON.stringify([
        Array.from({ length: 220 }, (_, i) => (i % 5) - 2),
        5,
      ]),
    },
  },
  'longest-substring': {
    improvementSuggestions: [
      'Jump the left pointer directly to last_seen[ch] + 1 (clamped with max(left, ...)) instead of shrinking one character at a time.',
      'Verify you only consider characters inside the active window (last_seen[ch] >= left).',
    ],
    followUpChallenges: [
      'Return the actual longest substring instead of only its length.',
      'Solve Longest Substring with At Most K Distinct Characters.',
      'Find all start indices of anagrams of pattern p inside string s.',
    ],
    bruteForce: {
      label: 'Check All Substrings (Brute Force)',
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(min(n, Σ))',
      code: `def length_of_longest_substring(s):
    best = 0
    n = len(s)
    for i in range(n):
        seen = set()
        for j in range(i, n):
            if s[j] in seen:
                break
            seen.add(s[j])
            if j - i + 1 > best:
                best = j - i + 1
    return best
`,
      benchmarkLabel: 'String of 300 repeating alphabet characters',
      benchmarkArgsJson: JSON.stringify(['abcdefghijklmnopqrstuvwxy'.repeat(12)]),
    },
  },
  'binary-tree-traversals': {
    improvementSuggestions: [
      'Use collections.deque for level-order traversal so popleft() stays O(1) instead of list.pop(0) which is O(n).',
      'Watch out for None placeholders in array-encoded trees before recursing or enqueuing children.',
    ],
    followUpChallenges: [
      'Implement preorder, inorder, and postorder iteratively using an explicit stack.',
      'Compute the Zigzag (spiral) level-order traversal.',
      'Validate whether a binary tree satisfies the Binary Search Tree invariant.',
    ],
  },
  bfs: {
    improvementSuggestions: [
      'Mark nodes as visited when enqueuing them (not when popping) so the same node is never added multiple times.',
      'Always use collections.deque for the FIFO frontier to keep dequeue operations O(1).',
    ],
    followUpChallenges: [
      'Return the shortest path (node sequence) between start and a target node.',
      'Use multi-source BFS on a 2D grid (e.g., rotting oranges or nearest exit).',
      'Check if an undirected graph is bipartite using BFS coloring.',
    ],
  },
  'dijkstras-algorithm': {
    improvementSuggestions: [
      'Skip stale heap entries with if d > dist[u]: continue to keep performance cleanly at O((V + E) log V).',
      'Use Dijkstra only when all edge weights are non-negative; for negative edges use Bellman-Ford.',
    ],
    followUpChallenges: [
      'Reconstruct the shortest path list from source to destination, not just distances.',
      'Solve Network Delay Time with weighted directed links.',
      'Compare Dijkstra against A* Search when node coordinates (a heuristic) are available.',
    ],
  },
  'merge-intervals': {
    improvementSuggestions: [
      'Sort by (start, end) first so overlaps can only happen with the last merged interval.',
      'Always use max(last_end, end) when merging because a shorter interval can be completely contained inside an earlier one.',
    ],
    followUpChallenges: [
      'Insert a new interval into an already sorted non-overlapping list in O(n).',
      'Find the minimum number of meeting rooms required (Meeting Rooms II).',
      'Compute the intersection between two sorted interval lists.',
    ],
    bruteForce: {
      label: 'Repeated Pairwise Merge (Brute Force)',
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(n)',
      code: `def merge_intervals(intervals):
    if not intervals:
        return []
    work = [[a, b] for a, b in intervals]
    changed = True
    while changed:
        changed = False
        out = []
        used = [False] * len(work)
        for i in range(len(work)):
            if used[i]:
                continue
            s, e = work[i]
            used[i] = True
            for j in range(i + 1, len(work)):
                if not used[j] and work[j][0] <= e and s <= work[j][1]:
                    s = min(s, work[j][0])
                    e = max(e, work[j][1])
                    used[j] = True
                    changed = True
            out.append([s, e])
        work = out
    work.sort(key=lambda r: (r[0], r[1]))
    return work
`,
      benchmarkLabel: '120 unsorted overlapping & disjoint intervals',
      benchmarkArgsJson: JSON.stringify([
        Array.from({ length: 120 }, (_, i) => [((i * 7) % 100) * 3, ((i * 7) % 100) * 3 + 2]),
      ]),
    },
  },
  'climbing-stairs': {
    improvementSuggestions: [
      'Compress the DP array to just two rolling variables (a, b) so auxiliary space drops from O(n) to O(1).',
      'Never use plain recursion without memoization — it recalculates identical subproblems exponentially.',
    ],
    followUpChallenges: [
      'Solve Min Cost Climbing Stairs where every step has a price.',
      'Allow steps of 1, 2, or 3 stairs at a time.',
      'Compute climb_stairs(n) modulo 10^9 + 7 in O(log n) using matrix exponentiation.',
    ],
    bruteForce: {
      label: 'Naive Recursion (Brute Force)',
      timeComplexity: 'O(2ⁿ)',
      spaceComplexity: 'O(n)',
      code: `def climb_stairs(n):
    if n <= 2:
        return max(0, n)
    return climb_stairs(n - 1) + climb_stairs(n - 2)
`,
      benchmarkLabel: 'n = 24 stairs (exponential vs linear)',
      benchmarkArgsJson: JSON.stringify([24]),
    },
  },
  'coin-change': {
    improvementSuggestions: [
      'Use bottom-up 1D tabulation dp[amount + 1] initialized to amount + 1 as a safe infinity sentinel.',
      'Sort coins or iterate coins cleanly and break early when coin > sub_amount to avoid unnecessary checks.',
    ],
    followUpChallenges: [
      'Return the actual list of coins used to achieve the minimum count.',
      'Solve Coin Change II: count the number of unique combinations that make up amount.',
    ],
    bruteForce: {
      label: 'Plain Recursive Search (Brute Force)',
      timeComplexity: 'O(len(coins)^amount)',
      spaceComplexity: 'O(amount)',
      code: `def coin_change(coins, amount):
    INF = amount + 1
    def dfs(rem):
        if rem == 0:
            return 0
        if rem < 0:
            return INF
        best = INF
        for c in coins:
            if c > 0:
                best = min(best, 1 + dfs(rem - c))
        return best
    ans = dfs(amount)
    return -1 if ans >= INF else ans
`,
      benchmarkLabel: 'coins = [1, 3, 4], amount = 18',
      benchmarkArgsJson: JSON.stringify([[1, 3, 4], 18]),
    },
  },
  'house-robber': {
    improvementSuggestions: [
      'Use two rolling variables (prev2, prev1) instead of allocating a full DP array.',
      'Be careful not to overwrite prev1 before saving its previous value into prev2.',
    ],
    followUpChallenges: [
      'Solve House Robber II where the first and last items are adjacent (circular).',
      'Return the indices of the selected items that produced the maximum sum.',
    ],
    bruteForce: {
      label: 'Take/Skip Recursion (Brute Force)',
      timeComplexity: 'O(2ⁿ)',
      spaceComplexity: 'O(n)',
      code: `def max_non_adjacent(nums):
    def dfs(i):
        if i >= len(nums):
            return 0
        return max(dfs(i + 1), nums[i] + dfs(i + 2))
    return dfs(0)
`,
      benchmarkLabel: '22 highway billboards',
      benchmarkArgsJson: JSON.stringify([Array.from({ length: 22 }, (_, i) => (i * 5) % 13 + 1)]),
    },
  },
  'single-number-xor': {
    improvementSuggestions: [
      'Fold bitwise XOR across the array to keep auxiliary memory strictly O(1) instead of allocating a hash map.',
      'Remember XOR works safely on zero and negative integers as well as positives.',
    ],
    followUpChallenges: [
      'Solve Single Number II where every other number appears exactly 3 times.',
      'Solve Single Number III where exactly two unique numbers appear once.',
    ],
    bruteForce: {
      label: 'Frequency Dictionary (Extra Space Baseline)',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      code: `def single_number(nums):
    counts = {}
    for x in nums:
        counts[x] = counts.get(x, 0) + 1
    for x, c in counts.items():
        if c == 1:
            return x
    return 0
`,
      benchmarkLabel: '1,001 integers (500 pairs + 1 unique)',
      benchmarkArgsJson: JSON.stringify([
        [...Array.from({ length: 500 }, (_, i) => i), ...Array.from({ length: 500 }, (_, i) => i), 99999],
      ]),
    },
  },
  'n-queens': {
    improvementSuggestions: [
      'Track occupied columns, main diagonals (r - c), and anti-diagonals (r + c) in sets so each validity check takes O(1).',
      'For larger n in Python, integer bitmasks make backtracking dramatically faster than Python sets.',
    ],
    followUpChallenges: [
      'Return all valid board configurations (as strings of "." and "Q") instead of just the count.',
      'Solve Sudoku Solver using the same row/column/box constraint-set backtracking pattern.',
    ],
  },
  'python-lists-dicts': {
    improvementSuggestions: [
      'Normalize input once with .strip().lower() and skip empty strings before updating the dictionary.',
      'Compare (count, word) carefully so ties always pick the alphabetically smallest word.',
    ],
    followUpChallenges: [
      'Return the top k most frequent words instead of only the single winner.',
      'Ignore a provided list of stop words such as "the", "a", and "and".',
    ],
  },
  'complexity-growth-check': {
    improvementSuggestions: [
      'Replace nested list scans or `val in list` with a Python set so membership checks stay O(1) on average.',
      'Exit early immediately when the first duplicate is encountered.',
    ],
    followUpChallenges: [
      'Check whether any duplicate occurs within index distance k (Contains Duplicate II).',
      'Find a duplicate in [1..n] using O(1) extra space via Floyd’s Cycle Detection.',
    ],
    bruteForce: {
      label: 'Nested Pair Comparison (O(n²))',
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(1)',
      code: `def has_duplicate(nums):
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] == nums[j]:
                return True
    return False
`,
      benchmarkLabel: '400 distinct integers (worst-case scan)',
      benchmarkArgsJson: JSON.stringify([Array.from({ length: 400 }, (_, i) => i)]),
    },
  },
  'segment-tree-range-sum': {
    improvementSuggestions: [
      'An iterative 2*n segment tree avoids recursion depth limits and cuts memory in half compared to a 4*n recursive tree.',
      'For strictly invertible sum queries, a Fenwick tree (BIT) gives the same O(log n) speed with simpler code.',
    ],
    followUpChallenges: [
      'Adapt the segment tree to answer range minimum queries (RMQ) instead of range sums.',
      'Add lazy propagation to support range-add updates in O(log n) time.',
    ],
    bruteForce: {
      label: 'Direct Slice Sum (O(n) per query)',
      timeComplexity: 'O(q · n)',
      spaceComplexity: 'O(n)',
      code: `def segment_tree_queries(nums, ops):
    arr = list(nums)
    out = []
    for op in ops:
        if op[0] == "update":
            arr[op[1]] = op[2]
        elif op[0] == "sum":
            out.append(sum(arr[op[1]:op[2] + 1]))
    return out
`,
      benchmarkLabel: '500 elements with 250 range queries & updates',
      benchmarkArgsJson: JSON.stringify([
        Array.from({ length: 500 }, (_, i) => i + 1),
        Array.from({ length: 250 }, (_, i) =>
          i % 3 === 0 ? ['update', i % 500, i * 2] : ['sum', i % 100, 350 + (i % 150)]
        ),
      ]),
    },
  },
  'sieve-of-eratosthenes': {
    improvementSuggestions: [
      'Always start marking multiples at p * p rather than 2 * p to skip composites already crossed out by smaller primes.',
      'Use a bytearray or slice assignment to reduce Python memory and loop overhead.',
    ],
    followUpChallenges: [
      'Return the full list of primes in a sub-range [L, R] using a segmented sieve.',
      'Precompute smallest prime factor (SPF) for each number to factorize queries in O(log x).',
    ],
    bruteForce: {
      label: 'Trial Division per Number (O(n√n))',
      timeComplexity: 'O(n√n)',
      spaceComplexity: 'O(1)',
      code: `def count_primes(n):
    count = 0
    for x in range(2, n):
        is_p = True
        d = 2
        while d * d <= x:
            if x % d == 0:
                is_p = False
                break
            d += 1
        if is_p:
            count += 1
    return count
`,
      benchmarkLabel: 'n = 5,000',
      benchmarkArgsJson: JSON.stringify([5000]),
    },
  },
};
