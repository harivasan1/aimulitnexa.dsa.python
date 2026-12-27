import { RealWorldChallenge } from '../../types/challenge';

export const routeFinderChallenge: RealWorldChallenge = {
  id: 'route-finder',
  order: 5,
  title: 'Route Finder',
  domain: 'Graphs & Shortest Path',
  summary: 'Compute the shortest stop-by-stop path between two city intersections using BFS.',
  ready: true,
  businessStory:
    'MetroGo helps commuters navigate a city bus network where every hop between adjacent stops takes the same time. Given a map of bidirectional connections, riders need the shortest path (fewest stops) from their starting stop to their destination.',
  requirements: [
    'Build an undirected adjacency list from edges = [[u, v], ...].',
    'Return the shortest path from start to end as a list of stop names.',
    'If multiple shortest paths exist, explore neighbors in sorted alphabetical order for deterministic output.',
    'If no path exists, return an empty list [].',
  ],
  constraints: [
    '0 <= len(edges) <= 10^4',
    'If start == end, return [start].',
  ],
  dataStructures: [
    {
      name: 'Adjacency List + BFS Queue (deque)',
      why: 'BFS explores intersections level by level, guaranteeing the first time end is reached uses the fewest possible stops.',
    },
  ],
  solutionSteps: [
    'Handle the trivial case start == end -> return [start].',
    'Populate an undirected adjacency list mapping each stop to a sorted list of neighbors.',
    'Run BFS with deque([start]) and a parent map to reconstruct the shortest path once end is dequeued.',
    'Return [] if the queue empties without reaching end.',
  ],
  pythonCode: `from collections import defaultdict, deque

def find_shortest_route(edges: list[list[str]], start: str, end: str) -> list[str]:
    """Return the fewest-stop path between start and end using deterministic BFS."""
    if start == end:
        return [start]

    graph: dict[str, list[str]] = defaultdict(list)
    for u, v in edges:
        graph[u].append(v)
        graph[v].append(u)

    # Sort neighbor lists so ties always resolve deterministically
    for node in graph:
        graph[node].sort()

    queue = deque([start])
    parent: dict[str, str | None] = {start: None}

    while queue:
        curr = queue.popleft()
        if curr == end:
            path: list[str] = []
            node: str | None = curr
            while node is not None:
                path.append(node)
                node = parent[node]
            path.reverse()
            return path

        for nxt in graph.get(curr, []):
            if nxt not in parent:
                parent[nxt] = curr
                queue.append(nxt)

    return []
`,
  sampleInput: 'edges=[["A","B"],["B","C"],["A","D"],["D","C"],["C","E"]], start="A", end="E"',
  sampleOutput: '["A", "B", "C", "E"]',
  entryFunction: 'find_shortest_route',
  visibleTests: [
    {
      inputDisplay: 'A->E via diamond graph',
      argsJson: '[[["A","B"],["B","C"],["A","D"],["D","C"],["C","E"]],"A","E"]',
      expectedJson: '["A","B","C","E"]',
    },
    {
      inputDisplay: 'Start equals end',
      argsJson: '[[["A","B"]],"A","A"]',
      expectedJson: '["A"]',
    },
    {
      inputDisplay: 'Disconnected nodes',
      argsJson: '[[["A","B"],["C","D"]],"A","D"]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'Direct edge',
      argsJson: '[[["Hub","Park"],["Park","Mall"]],"Hub","Park"]',
      expectedJson: '["Hub","Park"]',
    },
  ],
  extraTests: [
    {
      inputDisplay: 'hidden',
      argsJson: '[[],"A","B"]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["S","X"],["X","Y"],["Y","T"],["S","T"]],"S","T"]',
      expectedJson: '["S","T"]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["1","2"],["2","3"],["3","4"],["4","5"]],"1","5"]',
      expectedJson: '["1","2","3","4","5"]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["A","C"],["A","B"],["B","D"],["C","D"]],"A","D"]',
      expectedJson: '["A","B","D"]',
    },
  ],
  performanceNote:
    'BFS visits each vertex and edge at most once: O(V + E) time and O(V + E) space for the adjacency list and parent map.',
  benchmarkSnippet: `import time
edges = [[f"n{i}", f"n{i+1}"] for i in range(1500)]
t0 = time.perf_counter()
path = find_shortest_route(edges, "n0", "n1500")
print(f"Found path of {len(path)} stops in {(time.perf_counter() - t0)*1000:.2f} ms")`,
  optimizationExplanation:
    'For massive city graphs where only a single pair is queried, bidirectional BFS expands from both start and end simultaneously—cutting the search frontier roughly to O(b^(d/2)).',
};
