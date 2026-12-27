import { DSAModule } from '../../types/dsa';

export const dijkstrasAlgorithmModule: DSAModule = {
  id: 'dijkstras-algorithm',
  order: 19,
  title: "Dijkstra's Algorithm",
  categoryId: 'graphs',
  categoryName: 'Graphs',
  difficulty: 'Hard',
  estimatedMinutes: 30,
  summary: 'Find minimum-weight shortest paths from a source vertex in graphs with non-negative edge weights.',
  concept:
    "Dijkstra's algorithm generalizes BFS to weighted graphs (with weights >= 0). Instead of a plain FIFO queue, it uses a min-heap priority queue ordered by cumulative distance from the source. Each time a vertex is popped at its shortest known distance, all outgoing edges are relaxed: if dist[u] + w < dist[v], we update dist[v] and push (dist[v], v).",
  realWorldApplication:
    'GPS road navigation systems, OSPF network packet routing protocols, airline lowest-fare routing, and game AI pathfinding across weighted terrain.',
  howItWorksSteps: [
    'Initialize distances dictionary with start: 0 and all other known nodes omitted (or infinity).',
    'Push (0, start) onto a min-heap (heapq).',
    'While the heap is non-empty, pop (d, u).',
    'Skip stale entries where d > dist[u].',
    'For each neighbor (v, w) in graph.get(u, []), compute nd = d + w.',
    'If v not in dist or nd < dist[v], set dist[v] = nd and push (nd, v).',
  ],
  pseudocode: `FUNCTION dijkstra(graph, start):
  IF start NOT IN graph: RETURN {}
  dist = { start: 0 }
  pq = min-heap containing (0, start)
  WHILE pq is not empty:
    (d, u) = pop_min(pq)
    IF d > dist[u]: CONTINUE
    FOR (v, w) IN graph[u]:
      nd = d + w
      IF v NOT IN dist OR nd < dist[v]:
        dist[v] = nd
        push (nd, v) to pq
  RETURN dist`,
  pythonImplementation: `import heapq

def dijkstra(graph: dict[str, list[list]], start: str) -> dict[str, int]:
    if start not in graph:
        return {}

    dist: dict[str, int] = {start: 0}
    pq: list[tuple[int, str]] = [(0, start)]

    while pq:
        d, u = heapq.heappop(pq)
        # Ignore outdated heap entries superseded by a shorter path
        if d > dist.get(u, float("inf")):
            continue

        for edge in graph.get(u, []):
            v, weight = edge[0], edge[1]
            new_dist = d + weight
            if v not in dist or new_dist < dist[v]:
                dist[v] = new_dist
                heapq.heappush(pq, (new_dist, v))

    return dist`,
  timeComplexity: {
    best: 'O((V + E) log V)',
    average: 'O((V + E) log V)',
    worst: 'O((V + E) log V)',
    explanation:
      'With a binary min-heap, each edge relaxation may push an entry (O(log V)), and each vertex settles once.',
  },
  spaceComplexity: {
    auxiliary: 'O(V + E)',
    explanation:
      'The distance map holds up to V entries and the lazy priority queue may hold up to E candidate pairs.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: 'A->B(4), A->C(1), C->B(2), B->D(1), start="A"', expected: '{"A":0,"B":3,"C":1,"D":4}', note: 'Picks shorter detour A->C->B.' },
    { kind: 'Boundary', input: 'Single node {"A":[]}, start="A"', expected: '{"A":0}', note: 'Distance to start is always 0.' },
    { kind: 'Invalid', input: '{"A":[]}, start="Z"', expected: '{}', note: 'Missing start node returns empty dict.' },
    { kind: 'Boundary', input: 'Disconnected node D unreachable', expected: 'D omitted from output', note: 'Returns only reachable vertices.' },
    { kind: 'Normal', input: 'Zero-weight edges A->B(0)->C(0)', expected: '{"A":0,"B":0,"C":0}', note: 'Zero weights are valid (only negatives fail).' },
  ],
  optimizedAlternative: {
    title: 'A* Search & Bellman-Ford',
    description:
      'When you have a single target and an admissible distance heuristic (like GPS coordinates), A* Search explores far fewer nodes. When edges can have negative weights, use Bellman-Ford (O(VE)).',
    complexity: 'O((V + E) log V) with heuristic / O(VE) negative edges',
  },
  practiceLinks: [
    { label: 'LeetCode 743: Network Delay Time', url: 'https://leetcode.com/problems/network-delay-time/' },
    { label: 'LeetCode 1631: Path With Minimum Effort', url: 'https://leetcode.com/problems/path-with-minimum-effort/' },
  ],
  problem: {
    title: 'Shortest Weighted Latency',
    scenario:
      'Given a directed weighted network as a dictionary mapping node labels to lists of [neighbor, weight] pairs (all weights >= 0) and a start node, compute the shortest path distance from start to every reachable node. Return {} if start is not in the graph.',
    difficulty: 'Hard',
    inputFormat: 'graph: dict[str, list[[str, int]]], start: str',
    outputFormat: 'dict[str, int] — shortest distance from start to each reachable node.',
    constraints: ['0 <= len(graph) <= 10^4', 'All edge weights are non-negative integers (>= 0).', 'Unreachable nodes should not appear in the returned dict.'],
    examples: [
      {
        input: 'graph = {"A":[["B",4],["C",1]],"B":[["D",1]],"C":[["B",2],["D",5]],"D":[]}, start = "A"',
        output: '{"A":0,"B":3,"C":1,"D":4}',
        explanation: 'A->C->B costs 3 (shorter than A->B at 4); A->C->B->D costs 4.',
      },
      {
        input: 'graph = {"A":[["B",2]],"B":[],"C":[]}, start = "A"',
        output: '{"A":0,"B":2}',
        explanation: 'C is unreachable and omitted.',
      },
    ],
    entryFunction: 'dijkstra',
    starterCode: `import heapq

def dijkstra(graph, start):
    """Return shortest distance dict from start to all reachable nodes."""
    # Implement min-heap Dijkstra relaxation here
    pass
`,
    referenceSolution: `import heapq

def dijkstra(graph, start):
    if start not in graph:
        return {}
    dist = {start: 0}
    pq = [(0, start)]
    while pq:
        d, u = heapq.heappop(pq)
        if d > dist[u]:
            continue
        for v, w in graph.get(u, []):
            nd = d + w
            if v not in dist or nd < dist[v]:
                dist[v] = nd
                heapq.heappush(pq, (nd, v))
    return dist
`,
    hints: [
      'Use heapq.heappush / heappop storing tuples (distance, node).',
      'Always skip stale entries when d > dist[u] because Python heapq lacks decrease-key.',
      'Check if start not in graph up front and return {}.',
    ],
    visibleTests: [
      { inputDisplay: 'A->B(4), A->C(1), C->B(2), C->D(5), B->D(1), start="A"', argsJson: '[{"A":[["B",4],["C",1]],"B":[["D",1]],"C":[["B",2],["D",5]],"D":[]},"A"]', expectedJson: '{"A":0,"B":3,"C":1,"D":4}' },
      { inputDisplay: 'Disconnected C, start="A"', argsJson: '[{"A":[["B",2]],"B":[],"C":[]},"A"]', expectedJson: '{"A":0,"B":2}' },
      { inputDisplay: 'Missing start "Z"', argsJson: '[{"A":[]},"Z"]', expectedJson: '{}' },
      { inputDisplay: 'Single node A', argsJson: '[{"A":[]},"A"]', expectedJson: '{"A":0}' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[{"A":[["B",0]],"B":[["C",0]],"C":[]},"A"]', expectedJson: '{"A":0,"B":0,"C":0}' },
      { inputDisplay: 'hidden', argsJson: '[{"A":[["B",1],["C",10]],"B":[["C",2],["A",1]],"C":[]},"A"]', expectedJson: '{"A":0,"B":1,"C":3}' },
      { inputDisplay: 'hidden', argsJson: '[{},"A"]', expectedJson: '{}' },
      { inputDisplay: 'hidden', argsJson: '[{"S":[["A",10],["B",1]],"A":[["T",1]],"B":[["C",1]],"C":[["D",1]],"D":[["T",1]],"T":[]},"S"]', expectedJson: '{"S":0,"B":1,"C":2,"D":3,"T":4,"A":10}' },
    ],
    relatedTopics: ['Graphs', 'Priority Queue', 'Shortest Path'],
  },
};
