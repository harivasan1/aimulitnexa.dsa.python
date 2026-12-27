import { RealWorldChallenge } from '../../types/challenge';

export const eventSchedulingChallenge: RealWorldChallenge = {
  id: 'event-scheduling',
  order: 12,
  title: 'Event Scheduling',
  domain: 'Intervals & Greedy',
  summary: 'Select the maximum number of non-overlapping meetings that fit inside one conference room.',
  ready: true,
  businessStory:
    'RoomBook manages a single main auditorium. Multiple teams submit [start, end] booking requests. To serve as many teams as possible without double-booking (back-to-back meetings like [9, 10] and [10, 11] are allowed), pick the largest non-overlapping schedule.',
  requirements: [
    'Given intervals = [[start, end], ...] with start < end.',
    'Two meetings conflict if one starts strictly before the other ends.',
    'Back-to-back meetings (prev_end == next_start) are valid.',
    'Return the maximum count of non-overlapping meetings.',
  ],
  constraints: [
    '0 <= len(intervals) <= 10^5',
    'start < end for all valid intervals.',
  ],
  dataStructures: [
    {
      name: 'Greedy Sorting by End Time',
      why: 'Always selecting the compatible meeting that finishes earliest frees the room as soon as possible, provably maximizing the remaining capacity.',
    },
  ],
  solutionSteps: [
    'Return 0 immediately when intervals is empty.',
    'Sort intervals by their end time ascending.',
    'Pick the first interval; record last_end = first.end and count = 1.',
    'For each remaining [start, end]: if start >= last_end, increment count and set last_end = end.',
  ],
  pythonCode: `def max_non_overlapping_events(intervals: list[list[int]]) -> int:
    """Return max count of non-overlapping meetings using earliest-finish greedy choice."""
    if not intervals:
        return 0

    ordered = sorted(intervals, key=lambda pair: (pair[1], pair[0]))
    count = 1
    last_end = ordered[0][1]

    for start, end in ordered[1:]:
        if start >= last_end:
            count += 1
            last_end = end

    return count
`,
  sampleInput: 'intervals=[[1,4],[2,3],[3,5],[0,6],[5,7]]',
  sampleOutput: '3',
  entryFunction: 'max_non_overlapping_events',
  visibleTests: [
    {
      inputDisplay: 'Mixed overlaps (pick [2,3], [3,5], [5,7])',
      argsJson: '[[[1,4],[2,3],[3,5],[0,6],[5,7]]]',
      expectedJson: '3',
    },
    {
      inputDisplay: 'Empty list',
      argsJson: '[[]]',
      expectedJson: '0',
    },
    {
      inputDisplay: 'All mutually overlapping',
      argsJson: '[[[1,10],[2,9],[3,8]]]',
      expectedJson: '1',
    },
    {
      inputDisplay: 'Back-to-back allowed',
      argsJson: '[[[1,2],[2,3],[3,4]]]',
      expectedJson: '3',
    },
  ],
  extraTests: [
    {
      inputDisplay: 'hidden',
      argsJson: '[[[5,10]]]',
      expectedJson: '1',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[[0,10],[1,2],[2,3],[3,4],[4,5]]]',
      expectedJson: '4',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[[1,2],[1,2],[1,2]]]',
      expectedJson: '1',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[[10,20],[12,18],[18,25],[20,30]]]',
      expectedJson: '2',
    },
  ],
  performanceNote:
    'Sorting dominates runtime at O(n log n); the greedy sweep itself finishes in linear O(n) time.',
  benchmarkSnippet: `import time
intervals = [[i, i + (i % 5) + 1] for i in range(5000)]
t0 = time.perf_counter()
best = max_non_overlapping_events(intervals)
print(f"Scheduled up to {best} events in {(time.perf_counter() - t0)*1000:.2f} ms")`,
  optimizationExplanation:
    'When meetings have different revenue weights instead of counting equally, greedy fails—switch to Weighted Interval Scheduling using sorting + binary search + Dynamic Programming (O(n log n)).',
};
