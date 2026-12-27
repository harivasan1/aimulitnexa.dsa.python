import { RealWorldChallenge } from '../../types/challenge';

export const taskSchedulerChallenge: RealWorldChallenge = {
  id: 'task-scheduler',
  order: 7,
  title: 'Task Scheduler',
  domain: 'Topological Sort & Heaps',
  summary: 'Order dependent build jobs so prerequisites run first, breaking ties alphabetically and detecting cycles.',
  ready: true,
  businessStory:
    'CloudCI compiles software packages where package B may depend on package A finishing first. Given a list of tasks and prerequisite edges, compute a valid execution order—always picking the alphabetically smallest ready task—or report [] if a circular dependency makes scheduling impossible.',
  requirements: [
    'Each dependency [prereq, task] means prereq must execute before task.',
    'Always execute the alphabetically smallest available task (in-degree 0).',
    'If a cycle exists (not all tasks can be scheduled), return [].',
  ],
  constraints: [
    '0 <= len(tasks) <= 10^4',
    'Tasks are unique non-empty strings.',
  ],
  dataStructures: [
    {
      name: 'Kahn’s Algorithm + Min-Heap',
      why: 'Tracking in-degrees with a min-heap yields the lexicographically smallest valid topological ordering in O((V + E) log V) time.',
    },
  ],
  solutionSteps: [
    'Initialize in-degree 0 and empty adjacency list for every task.',
    'Add each edge [prereq, task], incrementing in-degree[task].',
    'Push all tasks with in-degree 0 into a min-heap.',
    'Repeatedly pop the smallest task, append to order, decrement neighbors’ in-degrees, and push newly ready tasks. Return order if len(order) == len(tasks), else [].',
  ],
  pythonCode: `import heapq

def schedule_tasks(tasks: list[str], dependencies: list[list[str]]) -> list[str]:
    """Return lexicographically smallest valid build order, or [] if a cycle exists."""
    graph: dict[str, list[str]] = {t: [] for t in tasks}
    indegree: dict[str, int] = {t: 0 for t in tasks}

    for prereq, task in dependencies:
        if prereq in graph and task in graph:
            graph[prereq].append(task)
            indegree[task] += 1

    # Min-heap ensures alphabetically smallest ready task runs first
    ready = [t for t in tasks if indegree[t] == 0]
    heapq.heapify(ready)

    order: list[str] = []
    while ready:
        curr = heapq.heappop(ready)
        order.append(curr)
        for nxt in graph[curr]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                heapq.heappush(ready, nxt)

    return order if len(order) == len(tasks) else []
`,
  sampleInput: 'tasks=["build","lint","test","deploy"], deps=[["lint","build"],["build","test"],["test","deploy"]]',
  sampleOutput: '["lint", "build", "test", "deploy"]',
  entryFunction: 'schedule_tasks',
  visibleTests: [
    {
      inputDisplay: 'Linear CI pipeline',
      argsJson: '[["build","lint","test","deploy"],[["lint","build"],["build","test"],["test","deploy"]]]',
      expectedJson: '["lint","build","test","deploy"]',
    },
    {
      inputDisplay: 'Cycle returns []',
      argsJson: '[["a","b","c"],[["a","b"],["b","c"],["c","a"]]]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'Independent tasks sorted alphabetically',
      argsJson: '[["z","m","a"],[]]',
      expectedJson: '["a","m","z"]',
    },
    {
      inputDisplay: 'Diamond DAG tie-breaking',
      argsJson: '[["app","db","api","ui"],[["db","api"],["db","ui"],["api","app"],["ui","app"]]]',
      expectedJson: '["db","api","ui","app"]',
    },
  ],
  extraTests: [
    {
      inputDisplay: 'hidden',
      argsJson: '[[],[]]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[["solo"],[]]',
      expectedJson: '["solo"]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[["x","y"],[["x","x"]]]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[["d","c","b","a"],[["d","b"],["c","a"]]]',
      expectedJson: '["c","a","d","b"]',
    },
  ],
  performanceNote:
    'With a min-heap, scheduling runs in O((V + E) log V) time and O(V + E) memory. Dropping alphabetical ordering lets a plain deque run in linear O(V + E).',
  benchmarkSnippet: `import time
tasks = [f"job_{i:04d}" for i in range(800)]
deps = [[tasks[i], tasks[i + 1]] for i in range(799)]
t0 = time.perf_counter()
order = schedule_tasks(tasks, deps)
print(f"Scheduled {len(order)} tasks in {(time.perf_counter() - t0)*1000:.2f} ms")`,
  optimizationExplanation:
    'CI runners execute tasks with in-degree 0 in parallel waves instead of sequentially. Grouping each BFS layer into a stage directly minimizes total wall-clock build time.',
};
