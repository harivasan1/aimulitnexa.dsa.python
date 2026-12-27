import { DSAModule } from '../../types/dsa';

export const mergeIntervalsModule: DSAModule = {
  id: 'merge-intervals',
  order: 21,
  title: 'Merge Intervals',
  categoryId: 'greedy',
  categoryName: 'Greedy',
  difficulty: 'Medium',
  estimatedMinutes: 14,
  summary:
    'Sort time ranges by start time and greedily collapse overlapping intervals in a single linear pass.',
  realWorldStory: {
    title: 'Priya’s Conference Room Schedule',
    story:
      'Priya manages a co-working space. Teams booked overlapping blocks for the main conference room, and she needs a clean timeline showing when the room is busy.',
    problem:
      'Given a list of booking intervals [start, end], merge all overlapping or touching intervals and return the sorted non-overlapping list.',
    sampleInput: '[[9, 11], [10, 12], [14, 16], [15, 17]]',
    sampleOutput: '[[9, 12], [14, 17]]',
    thinkingSteps: [
      'Slow way: repeatedly compare every pair of intervals and merge overlaps until nothing changes, costing O(n^2) or worse.',
      'Better way: sort intervals by their start time first so any potential overlap is guaranteed to be right next to the previous interval.',
      'Walk through the sorted list keeping a result list. If the current interval starts after the last merged interval ends, append it.',
      'Otherwise they overlap or touch, so greedily extend the end of the last merged interval to max(last_end, current_end).',
    ],
    pythonAnswer: `def merge_intervals(intervals):
    # Handle empty input immediately
    if not intervals:
        return []

    # Sort by start time, then end time
    sorted_ranges = sorted(intervals, key=lambda r: (r[0], r[1]))
    merged = [[sorted_ranges[0][0], sorted_ranges[0][1]]]

    for start, end in sorted_ranges[1:]:
        last_end = merged[-1][1]
        if start <= last_end:
            # Overlap or touch: extend the active block
            merged[-1][1] = max(last_end, end)
        else:
            # Disjoint: start a fresh block
            merged.append([start, end])

    return merged

print(merge_intervals([[9, 11], [10, 12], [14, 16], [15, 17]]))`,
    dryRun: [
      'Sorted input: [[9, 11], [10, 12], [14, 16], [15, 17]]',
      'Init: merged = [[9, 11]]',
      'Check [10, 12]: 10 <= 11 → overlap → merged = [[9, 12]]',
      'Check [14, 16]: 14 > 12 → gap → merged = [[9, 12], [14, 16]]',
      'Check [15, 17]: 15 <= 16 → overlap → merged = [[9, 12], [14, 17]]',
      'Return [[9, 12], [14, 17]]',
    ],
  },
  concept:
    'Greedy interval merging relies on ordering. Once intervals are sorted by start time, an interval can only overlap with the most recently merged interval in our output list. That invariant eliminates pairwise scanning across earlier intervals.',
  realWorldApplication:
    'Calendar free/busy calculations, CPU maintenance windows, network packet range coalescing, video timeline highlights, and memory allocator block consolidation.',
  howItWorksSteps: [
    'Return an empty list if the input has no intervals.',
    'Sort all intervals ascending by their start value (ties broken by end value).',
    'Initialize the merged list with a copy of the first interval.',
    'For each remaining interval [start, end], compare start against merged[-1][1].',
    'If start <= merged[-1][1], update merged[-1][1] = max(merged[-1][1], end).',
    'Otherwise append a new [start, end] entry to merged.',
  ],
  pseudocode: `function mergeIntervals(intervals):
    if intervals is empty:
        return []
    sort intervals by (start, end)
    merged = [copy of intervals[0]]
    for each [s, e] in intervals[1..]:
        if s <= merged.last.end:
            merged.last.end = max(merged.last.end, e)
        else:
            merged.append([s, e])
    return merged`,
  pythonImplementation: `def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    """Return sorted, non-overlapping intervals after merging overlaps."""
    if not intervals:
        return []

    ordered = sorted(intervals, key=lambda pair: (pair[0], pair[1]))
    merged: list[list[int]] = [[ordered[0][0], ordered[0][1]]]

    for start, end in ordered[1:]:
        if start <= merged[-1][1]:
            if end > merged[-1][1]:
                merged[-1][1] = end
        else:
            merged.append([start, end])

    return merged`,
  timeComplexity: {
    best: 'O(n log n)',
    average: 'O(n log n)',
    worst: 'O(n log n)',
    explanation: 'Sorting dominates runtime; the single merge scan afterward takes linear O(n) time.',
  },
  spaceComplexity: {
    auxiliary: 'O(n)',
    explanation: 'Stores the sorted copy and the merged output list (up to n disjoint intervals).',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '[[1,3],[2,6],[8,10],[15,18]]', expected: '[[1,6],[8,10],[15,18]]', note: 'Merges first two overlapping ranges.' },
    { kind: 'Boundary', input: '[[1,4],[4,5]]', expected: '[[1,5]]', note: 'Touching endpoints merge together.' },
    { kind: 'Empty', input: '[]', expected: '[]', note: 'Returns empty list cleanly.' },
    { kind: 'Duplicate', input: '[[2,4],[2,4],[2,4]]', expected: '[[2,4]]', note: 'Identical intervals collapse into one.' },
  ],
  optimizedAlternative: {
    title: 'Sweep Line Event Points',
    description: 'Convert intervals to (+1, start) and (-1, end) events when you also need peak concurrency count at the same time.',
    complexity: 'O(n log n) time, O(n) space',
  },
  practiceLinks: [
    { label: 'LeetCode 56: Merge Intervals', url: 'https://leetcode.com/problems/merge-intervals/' },
    { label: 'LeetCode 57: Insert Interval', url: 'https://leetcode.com/problems/insert-interval/' },
  ],
  problem: {
    title: 'Consolidate Booking Windows',
    scenario:
      'Your scheduling service receives unsorted meeting intervals [start, end] where start <= end. Merge every overlapping or touching interval and return the consolidated schedule sorted by start time.',
    difficulty: 'Medium',
    inputFormat: 'intervals: list[list[int]]',
    outputFormat: 'list[list[int]]',
    constraints: [
      '0 <= len(intervals) <= 10^4',
      '-10^5 <= start <= end <= 10^5',
      'Touching intervals like [1, 4] and [4, 5] must merge.',
    ],
    examples: [
      {
        input: '[[1,3],[2,6],[8,10],[15,18]]',
        output: '[[1,6],[8,10],[15,18]]',
        explanation: '[1,3] and [2,6] overlap into [1,6].',
      },
      {
        input: '[[5,7],[1,4],[3,6]]',
        output: '[[1,7]]',
        explanation: 'Sorting first connects all three intervals into [1,7].',
      },
    ],
    entryFunction: 'merge_intervals',
    starterCode: `def merge_intervals(intervals):
    # Sort and greedily merge overlapping or touching intervals
    pass
`,
    referenceSolution: `def merge_intervals(intervals):
    if not intervals:
        return []
    ordered = sorted(intervals, key=lambda pair: (pair[0], pair[1]))
    merged = [[ordered[0][0], ordered[0][1]]]
    for start, end in ordered[1:]:
        if start <= merged[-1][1]:
            if end > merged[-1][1]:
                merged[-1][1] = end
        else:
            merged.append([start, end])
    return merged
`,
    hints: [
      'Sort the intervals by start time before scanning.',
      'Only compare each new interval with the last interval in merged.',
      'Remember a later interval can be completely inside the previous one, so use max(last_end, end).',
    ],
    visibleTests: [
      { inputDisplay: '[[1,3],[2,6],[8,10],[15,18]]', argsJson: '[[[1,3],[2,6],[8,10],[15,18]]]', expectedJson: '[[1,6],[8,10],[15,18]]' },
      { inputDisplay: '[[1,4],[4,5]]', argsJson: '[[[1,4],[4,5]]]', expectedJson: '[[1,5]]' },
      { inputDisplay: '[[5,7],[1,4],[3,6]]', argsJson: '[[[5,7],[1,4],[3,6]]]', expectedJson: '[[1,7]]' },
      { inputDisplay: '[]', argsJson: '[[]]', expectedJson: '[]' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[[1,10],[2,3],[4,5],[6,9]]]', expectedJson: '[[1,10]]' },
      { inputDisplay: 'hidden', argsJson: '[[[2,4],[2,4],[2,4]]]', expectedJson: '[[2,4]]' },
      { inputDisplay: 'hidden', argsJson: '[[[-5,-1],[-3,2],[5,5]]]', expectedJson: '[[-5,2],[5,5]]' },
      { inputDisplay: 'hidden', argsJson: '[[[10,12],[1,2],[5,6]]]', expectedJson: '[[1,2],[5,6],[10,12]]' },
    ],
    relatedTopics: ['Greedy', 'Sorting', 'Intervals'],
  },
};
