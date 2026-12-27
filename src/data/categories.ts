import { CategoryMeta } from '../types/dsa';

export const DSA_CATEGORIES: CategoryMeta[] = [
  {
    id: 'python-fundamentals',
    name: 'Python Fundamentals',
    description: 'Core syntax, built-in containers, slicing, comprehensions, and memory references.',
    order: 1,
  },
  {
    id: 'complexity-analysis',
    name: 'Complexity Analysis',
    description: 'Big-O, Big-Omega, Big-Theta notation, amortized cost, and space-time trade-offs.',
    order: 2,
  },
  {
    id: 'arrays-and-lists',
    name: 'Arrays and Lists',
    description: 'Contiguous memory indexing, prefix sums, sliding windows, and in-place patterns.',
    order: 3,
  },
  {
    id: 'searching',
    name: 'Searching',
    description: 'Linear scans, binary halving, search on answer space, and boundary lookups.',
    order: 4,
  },
  {
    id: 'sorting',
    name: 'Sorting',
    description: 'Elementary comparison sorts, divide-and-conquer merges, partitioning, and stability.',
    order: 5,
  },
  {
    id: 'strings',
    name: 'Strings',
    description: 'Immutability, character frequency maps, sliding windows, and pattern matching.',
    order: 6,
  },
  {
    id: 'linked-lists',
    name: 'Linked Lists',
    description: 'Pointer rewiring, fast-slow runners, reversal techniques, and cycle detection.',
    order: 7,
  },
  {
    id: 'stacks',
    name: 'Stacks',
    description: 'LIFO invariants, delimiter matching, monotonic stacks, and call-stack modeling.',
    order: 8,
  },
  {
    id: 'queues',
    name: 'Queues',
    description: 'FIFO ordering, amortized two-stack queues, circular buffers, and deques.',
    order: 9,
  },
  {
    id: 'hashing',
    name: 'Hashing',
    description: 'Hash functions, collision resolution, dictionaries, and constant-time lookup patterns.',
    order: 10,
  },
  {
    id: 'trees',
    name: 'Trees',
    description: 'Binary trees, BST invariants, DFS traversals, level-order scans, and balanced structures.',
    order: 11,
  },
  {
    id: 'graphs',
    name: 'Graphs',
    description: 'Adjacency lists, BFS shortest paths, DFS exploration, and connected components.',
    order: 12,
  },
  {
    id: 'recursion-and-backtracking',
    name: 'Recursion and Backtracking',
    description: 'Base cases, state trees, pruning branches, permutations, and constraint search.',
    order: 13,
  },
  {
    id: 'greedy',
    name: 'Greedy',
    description: 'Local choice proofs, exchange arguments, intervals, and scheduling optimization.',
    order: 14,
  },
  {
    id: 'dynamic-programming',
    name: 'Dynamic Programming',
    description: 'Optimal substructure, memoization, bottom-up tabulation, and state compression.',
    order: 15,
  },
  {
    id: 'bit-manipulation',
    name: 'Bit Manipulation',
    description: 'Bitwise operators, masks, parity tricks, and compact set representation.',
    order: 16,
  },
  {
    id: 'advanced-algorithms',
    name: 'Advanced Algorithms',
    description: 'Union-Find, tries, segment trees, Fenwick trees, and shortest-path relaxations.',
    order: 17,
  },
  {
    id: 'mathematical-algorithms',
    name: 'Mathematical Algorithms',
    description: 'Modular arithmetic, Euclidean GCD, prime sieves, and combinatorics.',
    order: 18,
  },
];
