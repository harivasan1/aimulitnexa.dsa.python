# Algorithms Reference — aimultinexa.dsa.learn

This guide summarizes the theoretical complexities and visualizer/benchmark coverage of the algorithms currently implemented in the platform.

## Published Modules (25)

| Module | Category | Difficulty | Best / Avg / Worst Time | Aux Space | Visualizer |
|---|---|---|---|---|---|
| Linear Search | Searching | Easy | O(1) / O(n) / O(n) | O(1) | Yes |
| Binary Search | Searching | Easy | O(1) / O(log n) / O(log n) | O(1) | Yes |
| Two Sum | Arrays & Lists | Easy | O(n) / O(n) / O(n) | O(n) | — |
| Kadane's Algorithm | Arrays & Lists | Medium | O(n) / O(n) / O(n) | O(1) | — |
| Bubble Sort | Sorting | Easy | O(n) / O(n²) / O(n²) | O(1) | Yes |
| Insertion Sort | Sorting | Easy | O(n) / O(n²) / O(n²) | O(1) | Yes |
| Selection Sort | Sorting | Easy | O(n²) / O(n²) / O(n²) | O(1) | Yes |
| Merge Sort | Sorting | Medium | O(n log n) / O(n log n) / O(n log n) | O(n) | Yes |
| Quick Sort | Sorting | Medium | O(n log n) / O(n log n) / O(n²) | O(log n) avg | Yes |
| Heap Sort | Sorting | Medium | O(n log n) / O(n log n) / O(n log n) | O(1) | Yes |
| Balanced Parentheses | Stacks | Easy | O(n) / O(n) / O(n) | O(n) | Stack |
| Reverse Linked List | Linked Lists | Easy | O(n) / O(n) / O(n) | O(1) | — |
| Floyd's Cycle Detection | Linked Lists | Easy | O(1) / O(n) / O(n) | O(1) | — |
| Queue using Stacks | Queues | Easy | O(1) amortized | O(n) | Queue |
| Subarray Sum Equals K | Hashing | Medium | O(n) / O(n) / O(n) | O(n) | — |
| Longest Substring (No Repeats) | Strings | Medium | O(n) / O(n) / O(n) | O(min(n, Σ)) | — |
| Binary Tree Traversals | Trees | Easy | O(n) / O(n) / O(n) | O(h) | Pre/In/Post/Level |
| Breadth-First Search (BFS) | Graphs | Medium | O(V + E) | O(V) | Yes |
| Dijkstra's Algorithm | Graphs | Hard | O((V + E) log V) | O(V) | — |
| Merge Intervals | Greedy | Medium | O(n log n) | O(n) | — |
| Climbing Stairs | DP | Easy | O(n) | O(1) | — |
| Coin Change | DP | Medium | O(amount · coins) | O(amount) | — |
| House Robber | DP | Medium | O(n) | O(1) | — |
| Single Number (XOR) | Bit Manipulation | Easy | O(n) | O(1) | — |
| N-Queens | Backtracking | Hard | O(n!) worst | O(n²) / O(n) | — |

*(Note: Graph DFS is also included in the interactive Algorithm Visualizer alongside BFS.)*

## Benchmarking Methodology & Limitations

- Timings use `time.perf_counter()` inside the Pyodide Web Worker across identical seeded inputs, reporting the **median** over repeated runs.
- Each sorting run receives a fresh list copy so already-sorted inputs never distort subsequent trials.
- Memory is measured in a separate `tracemalloc` pass and labeled **Python-traced allocations** so tracing overhead does not skew runtime.
- `O(n²)` sorts (Bubble, Insertion, Selection) are intentionally skipped at `n = 10,000` in the Benchmark Lab to keep the browser responsive.
- Browser timings vary based on device hardware, WebAssembly engine optimization, open tabs, and the pinned Pyodide version (`0.27.5` / Python 3.12).
