import { RealWorldChallenge } from '../../types/challenge';

export const networkRoutingChallenge: RealWorldChallenge = {
  id: 'network-routing',
  order: 9,
  title: 'Network Routing',
  domain: 'Graphs & Weighted Paths',
  summary: 'Compute minimum packet latency from a source router to a destination using Dijkstra’s algorithm.',
  ready: true,
  businessStory:
    'PacketFlow sends video packets across regional routers linked by fiber connections with different millisecond latencies. Given weighted directional links, calculate the minimum total latency from source to destination (or -1 if unreachable).',
  requirements: [
    'Each link [u, v, latency] represents a directed edge from router u to router v with non-negative latency.',
    'Return the minimum total latency from src to dst.',
    'If dst cannot be reached from src, return -1.',
  ],
  constraints: [
    '0 <= len(links) <= 10^4',
    'latency >= 0 for all links.',
    'If src == dst, return 0.',
  ],
  dataStructures: [
    {
      name: 'Min-Heap Priority Queue + Distance Table',
      why: 'Always relaxing the unsettled router with the lowest cumulative latency guarantees optimal shortest paths when edge weights are non-negative.',
    },
  ],
  solutionSteps: [
    'Return 0 immediately when src == dst.',
    'Build a directed adjacency list graph[u].append((v, w)).',
    'Push (0, src) into a min-heap and initialize dist = {src: 0}.',
    'Pop lowest-latency (cost, node); skip stale entries; return cost as soon as node == dst; otherwise relax outgoing edges.',
  ],
  pythonCode: `import heapq
from collections import defaultdict

def min_network_latency(links: list[list], src: str, dst: str) -> int:
    """Return lowest directed latency from src to dst via Dijkstra, or -1 if unreachable."""
    if src == dst:
        return 0

    graph: dict[str, list[tuple[str, int]]] = defaultdict(list)
    for u, v, latency in links:
        graph[u].append((v, latency))

    heap: list[tuple[int, str]] = [(0, src)]
    dist: dict[str, int] = {src: 0}

    while heap:
        cost, node = heapq.heappop(heap)
        if node == dst:
            return cost
        if cost > dist.get(node, float("inf")):
            continue

        for nxt, weight in graph.get(node, []):
            new_cost = cost + weight
            if new_cost < dist.get(nxt, float("inf")):
                dist[nxt] = new_cost
                heapq.heappush(heap, (new_cost, nxt))

    return -1
`,
  sampleInput: 'links=[["R1","R2",10],["R1","R3",3],["R3","R2",2],["R2","R4",4]], src="R1", dst="R4"',
  sampleOutput: '9',
  entryFunction: 'min_network_latency',
  visibleTests: [
    {
      inputDisplay: 'Multi-hop cheaper route (3+2+4=9)',
      argsJson: '[[["R1","R2",10],["R1","R3",3],["R3","R2",2],["R2","R4",4]],"R1","R4"]',
      expectedJson: '9',
    },
    {
      inputDisplay: 'Source equals destination',
      argsJson: '[[["R1","R2",5]],"R1","R1"]',
      expectedJson: '0',
    },
    {
      inputDisplay: 'Directed edge cannot go backward',
      argsJson: '[[["R1","R2",5]],"R2","R1"]',
      expectedJson: '-1',
    },
    {
      inputDisplay: 'Unreachable router',
      argsJson: '[[["A","B",1],["C","D",2]],"A","D"]',
      expectedJson: '-1',
    },
  ],
  extraTests: [
    {
      inputDisplay: 'hidden',
      argsJson: '[[],"A","B"]',
      expectedJson: '-1',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["A","B",0],["B","C",0],["A","C",5]],"A","C"]',
      expectedJson: '0',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["S","A",2],["S","B",1],["B","A",0],["A","T",4],["B","T",10]],"S","T"]',
      expectedJson: '5',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["A","B",1],["B","C",2],["C","A",1],["C","D",3]],"A","D"]',
      expectedJson: '6',
    },
  ],
  performanceNote:
    'Lazy Dijkstra runs in O((V + E) log V) time and O(V + E) space, stopping early the instant dst is popped from the heap.',
  benchmarkSnippet: `import time
links = [[f"R{i}", f"R{i+1}", (i % 7) + 1] for i in range(1000)]
links += [[f"R{i}", f"R{i+2}", 15] for i in range(998)]
t0 = time.perf_counter()
lat = min_network_latency(links, "R0", "R1000")
print(f"Minimum latency {lat} ms computed in {(time.perf_counter() - t0)*1000:.2f} ms")`,
  optimizationExplanation:
    'If links can ever carry negative weights, Dijkstra loses correctness; switch to Bellman-Ford (O(V·E)). For internet-scale geographic routing with coordinates, A* adds an admissible heuristic to prune away off-direction routers.',
};
