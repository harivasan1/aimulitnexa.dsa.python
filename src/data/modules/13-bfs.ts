import { DSAModule } from '../../types/dsa';

export const bfsModule: DSAModule = {
  id: 'bfs',
  order: 13,
  title: 'Breadth-First Search (BFS)',
  categoryId: 'graphs',
  categoryName: 'Graphs',
  difficulty: 'Medium',
  estimatedMinutes: 24,
  summary: 'Explore a graph level by level using a FIFO queue to visit nodes in shortest-hop order.',
  concept:
    'BFS radiates outward from a starting node in concentric rings: first distance 0 (start), then all distance-1 neighbors, then distance-2 neighbors, and so on. Marking nodes visited the moment they are enqueued (not when popped) guarantees every vertex is processed once and prevents duplicate queue entries.',
  realWorldApplication:
    'Shortest path routing in unweighted maps/mazes, social network degrees of separation, web crawlers, and peer-to-peer broadcast discovery.',
  howItWorksSteps: [
    'If start is not in the graph, return [].',
    'Initialize a deque with [start] and a visited set containing {start}.',
    'Initialize order = [].',
    'While the queue is non-empty, pop the front node with popleft() and append it to order.',
    'For each neighbor in graph.get(node, []), if not yet visited, add to visited and append to queue.',
    'Return order.',
  ],
  pseudocode: `FUNCTION bfs(graph, start):
  IF start NOT IN graph: RETURN []
  queue = deque([start])
  visited = { start }
  order = []
  WHILE queue is not empty:
    node = pop_left(queue)
    append node to order
    FOR neighbor IN graph[node]:
      IF neighbor NOT IN visited:
        add neighbor to visited
        push_right(queue, neighbor)
  RETURN order`,
  pythonImplementation: `from collections import deque

def bfs(graph: dict[str, list[str]], start: str) -> list[str]:
    if start not in graph:
        return []

    queue = deque([start])
    visited = {start}
    order: list[str] = []

    while queue:
        node = queue.popleft()
        order.append(node)

        for neighbor in graph.get(node, []):
            # Mark visited upon enqueueing to avoid duplicate work
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)

    return order`,
  timeComplexity: {
    best: 'O(V + E)',
    average: 'O(V + E)',
    worst: 'O(V + E)',
    explanation:
      'Every reachable vertex is enqueued and dequeued once, and every outgoing edge from reachable vertices is examined once.',
  },
  spaceComplexity: {
    auxiliary: 'O(V)',
    explanation:
      'Both the visited set and the queue can hold up to V vertices in wide graphs.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '{A:[B,C], B:[D], C:[E], D:[], E:[]}, start="A"', expected: '["A","B","C","D","E"]', note: 'Level-order traversal.' },
    { kind: 'Boundary', input: '{A:[B], B:[A]} (cycle), start="A"', expected: '["A","B"]', note: 'Visited set breaks cycles safely.' },
    { kind: 'Invalid', input: '{A:[B]}, start="Z"', expected: '[]', note: 'Missing start node returns empty.' },
    { kind: 'Boundary', input: '{A:[]}, start="A"', expected: '["A"]', note: 'Isolated single vertex.' },
    { kind: 'Normal', input: 'Disconnected component {A:[B], B:[], C:[D], D:[]}, start="A"', expected: '["A","B"]', note: 'Only visits reachable nodes.' },
  ],
  optimizedAlternative: {
    title: 'Bidirectional BFS',
    description:
      'When searching for the shortest path between a known source and target in an unweighted graph, expand frontiers from both ends simultaneously to reduce explored nodes from O(b^d) to O(b^(d/2)).',
    complexity: 'O(b^(d/2)) typical',
  },
  practiceLinks: [
    { label: 'LeetCode 102: Level Order Traversal', url: 'https://leetcode.com/problems/binary-tree-level-order-traversal/' },
    { label: 'LeetCode 200: Number of Islands', url: 'https://leetcode.com/problems/number-of-islands/' },
  ],
  visualizerId: 'bfs',
  problem: {
    title: 'Network Broadcast Order',
    scenario:
      'Given a directed or undirected adjacency list dictionary mapping each node label to its neighbor list (in visit order) and a starting node, return the exact Breadth-First Search visitation order. Handle cycles and disconnected nodes cleanly; return [] if start is absent from the graph.',
    difficulty: 'Medium',
    inputFormat: 'graph: dict[str, list[str]], start: str',
    outputFormat: 'list[str] — nodes in BFS visit order.',
    constraints: ['0 <= len(graph) <= 10^4', 'Nodes are unique strings', 'Graphs may contain cycles or self-loops.'],
    examples: [
      {
        input: 'graph = {"A":["B","C"],"B":["D"],"C":["E"],"D":[],"E":[]}, start = "A"',
        output: '["A", "B", "C", "D", "E"]',
        explanation: 'Distance 0: A. Distance 1: B, C. Distance 2: D, E.',
      },
      {
        input: 'graph = {"A":["B"],"B":["A"]}, start = "A"',
        output: '["A", "B"]',
        explanation: 'Cycle is handled without revisiting A.',
      },
    ],
    entryFunction: 'bfs',
    starterCode: `from collections import deque

def bfs(graph, start):
    """Return list of reachable node labels in BFS level order from start."""
    # Write your queue-based BFS here
    pass
`,
    referenceSolution: `from collections import deque

def bfs(graph, start):
    if start not in graph:
        return []
    queue = deque([start])
    visited = {start}
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for neighbor in graph.get(node, []):
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)
    return order
`,
    hints: [
      'Use collections.deque for O(1) popleft() instead of list.pop(0).',
      'Add each neighbor to visited immediately when pushing it onto the queue.',
      'Use graph.get(node, []) in case a neighbor key is missing.',
    ],
    visibleTests: [
      { inputDisplay: 'Tree A->{B,C}, B->{D}, C->{E}, start="A"', argsJson: '[{"A":["B","C"],"B":["D"],"C":["E"],"D":[],"E":[]},"A"]', expectedJson: '["A","B","C","D","E"]' },
      { inputDisplay: 'Cycle A<->B, start="A"', argsJson: '[{"A":["B"],"B":["A"]},"A"]', expectedJson: '["A","B"]' },
      { inputDisplay: 'Missing start "Z"', argsJson: '[{"A":["B"],"B":[]},"Z"]', expectedJson: '[]' },
      { inputDisplay: 'Single node A', argsJson: '[{"A":[]},"A"]', expectedJson: '["A"]' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[{"A":["B","C"],"B":["C","D"],"C":["D"],"D":[]},"A"]', expectedJson: '["A","B","C","D"]' },
      { inputDisplay: 'hidden', argsJson: '[{"A":["A","B"],"B":[]},"A"]', expectedJson: '["A","B"]' },
      { inputDisplay: 'hidden', argsJson: '[{"A":["B"],"B":[],"C":["D"],"D":[]},"A"]', expectedJson: '["A","B"]' },
      { inputDisplay: 'hidden', argsJson: '[{},"A"]', expectedJson: '[]' },
    ],
    relatedTopics: ['Graphs', 'BFS', 'Queues'],
  },
};
