import { RealWorldChallenge } from '../../types/challenge';
import { Difficulty } from '../../types/dsa';

export interface CaseStudyTrackMeta {
  id: string;
  label: string;
  range: [number, number];
  shortTitle: string;
  description: string;
}

export const CASE_STUDY_TRACKS: CaseStudyTrackMeta[] = [
  { id: 'track-01', label: 'Track 01: Arrays & Hashing (001-020)', range: [1, 20], shortTitle: 'Arrays & Hashing', description: 'Hash maps, sets, prefix sums, intervals, and frequency aggregation across production data pipelines.' },
  { id: 'track-02', label: 'Track 02: Sliding Window (021-040)', range: [21, 40], shortTitle: 'Sliding Window', description: 'Fixed and variable windows for telemetry streams, rate limiters, rolling stats, and substring matching.' },
  { id: 'track-03', label: 'Track 03: Stacks, Queues & Lists (041-060)', range: [41, 60], shortTitle: 'Stacks, Queues & Lists', description: 'LIFO/FIFO pipelines, monotonic stacks, expression evaluators, and linked-list buffer transformations.' },
  { id: 'track-04', label: 'Track 04: Binary Search & Sorting (061-080)', range: [61, 80], shortTitle: 'Binary Search & Sorting', description: 'Search on answer space, rotated arrays, custom comparators, merge intervals, and fast ranking.' },
  { id: 'track-05', label: 'Track 05: Trees & Tries (081-100)', range: [81, 100], shortTitle: 'Trees & Tries', description: 'Hierarchical org charts, BST queries, path aggregations, serialization, and prefix trie lookups.' },
  { id: 'track-06', label: 'Track 06: Heaps & Greedy (101-120)', range: [101, 120], shortTitle: 'Heaps & Greedy', description: 'Top-k streaming selection, k-way merges, resource scheduling, and exchange-argument optimizations.' },
  { id: 'track-07', label: 'Track 07: Graphs & Shortest Paths (121-140)', range: [121, 140], shortTitle: 'Graphs & Shortest Paths', description: 'BFS/DFS grid traversal, connected components, Dijkstra routing, and weighted network paths.' },
  { id: 'track-08', label: 'Track 08: Union-Find & Topo Sort (141-160)', range: [141, 160], shortTitle: 'Union-Find & Topo Sort', description: 'Disjoint sets for network merging, cycle detection, dependency builds, and minimum spanning trees.' },
  { id: 'track-09', label: 'Track 09: Dynamic Programming (161-180)', range: [161, 180], shortTitle: 'Dynamic Programming', description: 'Memoization and tabulation for knapsacks, sequence alignment, grid paths, and state transitions.' },
  { id: 'track-10', label: 'Track 10: Backtracking, Strings & Bitwise (181-200)', range: [181, 200], shortTitle: 'Backtracking, Strings & Bitwise', description: 'Constraint search, subsets, string parsing, bitmasks, parity checks, and compact state encoding.' },
];

export interface CompactCaseStudy {
  order: number;
  trackId: string;
  title: string;
  difficulty: Difficulty;
  pattern: string;
  summary: string;
  story: string;
  fn: string;
  code: string;
  sampleIn: string;
  sampleOut: string;
  visible: [string, string, string][]; // [display, argsJson, expectedJson]
  hidden: [string, string][]; // [argsJson, expectedJson]
  complexity: string;
  optTip: string;
}

export interface EngineeringCaseStudy extends RealWorldChallenge {
  trackId: string;
  difficulty: Difficulty;
  pattern: string;
}

export function buildCaseStudy(c: CompactCaseStudy): EngineeringCaseStudy {
  const num = String(c.order).padStart(3, '0');
  return {
    id: `case-${num}`,
    order: c.order,
    trackId: c.trackId,
    difficulty: c.difficulty,
    pattern: c.pattern,
    title: c.title,
    domain: c.pattern,
    summary: c.summary,
    ready: true,
    businessStory: c.story,
    requirements: [
      `Implement ${c.fn}(...) to return the exact expected output for every valid input.`,
      'Handle empty, single-item, duplicate, and boundary cases cleanly.',
    ],
    constraints: ['Inputs stay within safe browser Pyodide limits (<= 10^5 elements).'],
    dataStructures: [{ name: c.pattern, why: c.complexity }],
    solutionSteps: [
      `Identify the core ${c.pattern} invariant that avoids brute-force nested scans.`,
      'Handle trivial/edge inputs first before entering the main loop or recursion.',
      `Return the exact formatted result expected by ${c.fn}.`,
    ],
    pythonCode: c.code.trim() + '\n',
    sampleInput: c.sampleIn,
    sampleOutput: c.sampleOut,
    entryFunction: c.fn,
    visibleTests: c.visible.map(([inputDisplay, argsJson, expectedJson]) => ({
      inputDisplay,
      argsJson,
      expectedJson,
    })),
    extraTests: c.hidden.map(([argsJson, expectedJson]) => ({
      inputDisplay: 'hidden',
      argsJson,
      expectedJson,
    })),
    performanceNote: c.complexity,
    benchmarkSnippet: `import time\nt0 = time.perf_counter()\nout = ${c.fn}(*${c.visible[0][1]})\nprint(f"Case #${num} output={out} in {(time.perf_counter() - t0)*1000:.3f} ms")`,
    optimizationExplanation: c.optTip,
  };
}
