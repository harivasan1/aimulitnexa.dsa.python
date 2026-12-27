import { RealWorldChallenge } from '../../types/challenge';

export const deliveryRouteOptimizationChallenge: RealWorldChallenge = {
  id: 'delivery-route-optimization',
  order: 13,
  title: 'Delivery Route Optimization',
  domain: 'Graphs & Backtracking',
  summary: 'Find the minimum-distance courier tour starting at depot 0, visiting every stop once, and returning to 0.',
  ready: true,
  businessStory:
    'SwiftDrop dispatches one van each morning from depot 0 to visit n small neighborhood stops and return home. Given a full symmetric distance matrix, find the shortest possible round-trip distance (classic Traveling Salesperson Problem).',
  requirements: [
    'Given dist[i][j] representing travel distance from stop i to stop j.',
    'Start at stop 0, visit every other stop exactly once, and return to stop 0.',
    'Return the minimum total round-trip distance (0 when n <= 1).',
  ],
  constraints: [
    '0 <= len(dist) <= 14 (exact DP/Held-Karp handles up to ~16 stops in browser)',
    'dist[i][j] >= 0',
  ],
  dataStructures: [
    {
      name: 'Bitmask DP (Held-Karp Algorithm)',
      why: 'Drops exact TSP runtime from brute-force O(n!) down to O(n² · 2ⁿ) by memoizing (visited_mask, current_stop).',
    },
  ],
  solutionSteps: [
    'Return 0 when n <= 1.',
    'Define dp(mask, u) as the minimum remaining distance to visit all unvisited stops and return to 0, given visited bitmask mask and current stop u.',
    'Base case: when mask == (1 << n) - 1, return dist[u][0].',
    'Try every unvisited stop v, take min(dist[u][v] + dp(mask | (1 << v), v)), and return dp(1, 0).',
  ],
  pythonCode: `from functools import lru_cache

def min_delivery_tour(dist: list[list[int]]) -> int:
    """Exact minimum TSP round-trip distance using Held-Karp bitmask DP."""
    n = len(dist)
    if n <= 1:
        return 0

    all_visited = (1 << n) - 1
    INF = 10**18

    @lru_cache(maxsize=None)
    def dp(mask: int, u: int) -> int:
        if mask == all_visited:
            return dist[u][0]

        best = INF
        for v in range(1, n):
            bit = 1 << v
            if not (mask & bit):
                cand = dist[u][v] + dp(mask | bit, v)
                if cand < best:
                    best = cand
        return best

    return dp(1, 0)
`,
  sampleInput: 'dist=[[0,10,15,20],[10,0,35,25],[15,35,0,30],[20,25,30,0]]',
  sampleOutput: '80',
  entryFunction: 'min_delivery_tour',
  visibleTests: [
    {
      inputDisplay: 'Classic 4-stop matrix (tour cost 80)',
      argsJson: '[[[0,10,15,20],[10,0,35,25],[15,35,0,30],[20,25,30,0]]]',
      expectedJson: '80',
    },
    {
      inputDisplay: 'Single depot (0 distance)',
      argsJson: '[[[0]]]',
      expectedJson: '0',
    },
    {
      inputDisplay: 'Two stops round trip',
      argsJson: '[[[0,7],[7,0]]]',
      expectedJson: '14',
    },
    {
      inputDisplay: 'Empty matrix',
      argsJson: '[[]]',
      expectedJson: '0',
    },
  ],
  extraTests: [
    {
      inputDisplay: 'hidden',
      argsJson: '[[[0,2,9],[2,0,3],[9,3,0]]]',
      expectedJson: '14',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[[0,1,1,1],[1,0,1,1],[1,1,0,1],[1,1,1,0]]]',
      expectedJson: '4',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[[0,10,20],[5,0,15],[8,6,0]]]',
      expectedJson: '31',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[[0,4,8,12],[4,0,4,8],[8,4,0,4],[12,8,4,0]]]',
      expectedJson: '24',
    },
  ],
  performanceNote:
    'Held-Karp compresses (n - 1)! permutations into O(n² · 2ⁿ) DP states. For 12 stops, that’s ~590k transitions instead of 40 million permutations.',
  benchmarkSnippet: `import time
n = 10
dist = [[0 if i == j else ((i * 7 + j * 11) % 25) + 1 for j in range(n)] for i in range(n)]
t0 = time.perf_counter()
best = min_delivery_tour(dist)
print(f"Optimal 10-stop tour ({best}) solved in {(time.perf_counter() - t0)*1000:.2f} ms")`,
  optimizationExplanation:
    'For city fleets with 50–500 stops, exact TSP is intractable; real logistics engines use heuristics like Nearest Neighbor + 2-opt local swaps, Lin-Kernighan, or OR-Tools vehicle routing solvers.',
};
