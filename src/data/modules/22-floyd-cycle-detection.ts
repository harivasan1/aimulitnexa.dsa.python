import { DSAModule } from '../../types/dsa';

export const floydCycleDetectionModule: DSAModule = {
  id: 'floyd-cycle-detection',
  order: 22,
  title: "Floyd's Cycle Detection",
  categoryId: 'linked-lists',
  categoryName: 'Linked Lists',
  difficulty: 'Easy',
  estimatedMinutes: 12,
  summary:
    'Detect loops in linked structures in constant O(1) memory using fast and slow runners.',
  realWorldStory: {
    title: 'Arjun’s Broken Treasure Map',
    story:
      'Arjun is following clues on numbered cards where each card points to the next card index (or -1 to finish). One prankster pointed a card back to an earlier card, creating an endless loop.',
    problem:
      'Given an array next_idx representing singly-linked pointers from node 0 (with -1 meaning end of list), return True if following pointers enters a cycle, otherwise False.',
    sampleInput: 'next_idx = [1, 2, 3, 1]',
    sampleOutput: 'True',
    thinkingSteps: [
      'Slow-memory way: keep a set of visited node indices. That works in O(n) time, but uses O(n) extra memory.',
      'Better way (Tortoise and Hare): start two pointers at index 0. Slow moves 1 step per turn; fast moves 2 steps per turn.',
      'If there is an end (-1), fast reaches it first and we return False.',
      'If there is a cycle, fast gains 1 step on slow every turn inside the loop and is guaranteed to meet slow.',
    ],
    pythonAnswer: `def has_cycle(next_idx):
    # Empty list has no cycle
    if not next_idx:
        return False

    slow = 0
    fast = 0

    while fast != -1 and next_idx[fast] != -1:
        # Move slow by 1 hop and fast by 2 hops
        slow = next_idx[slow]
        fast = next_idx[next_idx[fast]]
        if slow == fast:
            return True

    return False

print(has_cycle([1, 2, 3, 1]))`,
    dryRun: [
      'Start: slow = 0, fast = 0',
      'Turn 1: slow -> 1, fast -> next[next[0]] = 2 (1 != 2)',
      'Turn 2: slow -> 2, fast -> next[next[2]] = 1 (2 != 1)',
      'Turn 3: slow -> 3, fast -> next[next[1]] = 3 (3 == 3 → Cycle!)',
      'Return True',
    ],
  },
  concept:
    "Floyd's Tortoise and Hare algorithm detects cycles without storing visited nodes. Because the fast runner advances two nodes for every one node the slow runner advances, once both enter a loop of length L, their relative distance shrinks by 1 each iteration until they collide.",
  realWorldApplication:
    'Detecting infinite symlink/reference loops, finding duplicate numbers in read-only arrays, cycle detection in pseudo-random number generators, and Pollard’s rho integer factorization.',
  howItWorksSteps: [
    'Start both slow and fast pointers at the head node (index 0).',
    'While fast has not reached null (-1) and its next pointer is not null:',
    'Advance slow by one step: slow = next_idx[slow].',
    'Advance fast by two steps: fast = next_idx[next_idx[fast]].',
    'If slow == fast, a cycle is guaranteed; return True.',
    'If the loop ends because fast hit -1, return False.',
  ],
  pseudocode: `function hasCycle(next_idx):
    if next_idx is empty:
        return False
    slow = 0
    fast = 0
    while fast != -1 and next_idx[fast] != -1:
        slow = next_idx[slow]
        fast = next_idx[next_idx[fast]]
        if slow == fast:
            return True
    return False`,
  pythonImplementation: `def has_cycle(next_idx: list[int]) -> bool:
    """Detect a cycle starting at index 0 in O(n) time and O(1) extra space."""
    if not next_idx:
        return False

    slow = 0
    fast = 0

    while fast != -1 and next_idx[fast] != -1:
        slow = next_idx[slow]
        fast = next_idx[next_idx[fast]]
        if slow == fast:
            return True

    return False`,
  timeComplexity: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    explanation: 'Fast reaches either the end or catches slow within at most a couple of passes over the reachable nodes.',
  },
  spaceComplexity: {
    auxiliary: 'O(1)',
    explanation: 'Only two integer pointers (slow and fast) are stored regardless of list size.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '[1, 2, 3, 1]', expected: 'True', note: 'Node 3 loops back to node 1.' },
    { kind: 'Normal', input: '[1, 2, 3, -1]', expected: 'False', note: 'Terminates cleanly at -1.' },
    { kind: 'Boundary', input: '[0]', expected: 'True', note: 'Single-node self-loop.' },
    { kind: 'Empty', input: '[]', expected: 'False', note: 'Empty list cannot have a cycle.' },
  ],
  optimizedAlternative: {
    title: 'Hash Set Tracking (Simpler, Uses Memory)',
    description: 'Storing visited nodes in a set is even easier to debug and immediately finds the cycle entry node, at the cost of O(n) space.',
    complexity: 'O(n) time, O(n) space',
  },
  practiceLinks: [
    { label: 'LeetCode 141: Linked List Cycle', url: 'https://leetcode.com/problems/linked-list-cycle/' },
    { label: 'LeetCode 142: Linked List Cycle II', url: 'https://leetcode.com/problems/linked-list-cycle-ii/' },
  ],
  problem: {
    title: 'Detect Workflow Pointer Loop',
    scenario:
      'A workflow engine stores step transitions as an integer array next_idx where next_idx[i] is the next step after i, or -1 if the workflow ends. Starting at step 0, determine whether execution enters an infinite loop.',
    difficulty: 'Easy',
    inputFormat: 'next_idx: list[int] (each entry is -1 or a valid index 0..n-1)',
    outputFormat: 'bool',
    constraints: [
      '0 <= len(next_idx) <= 10^5',
      '-1 <= next_idx[i] < len(next_idx)',
      'Aim for O(1) extra space.',
    ],
    examples: [
      {
        input: '[1, 2, 3, 1]',
        output: 'True',
        explanation: 'Path is 0 -> 1 -> 2 -> 3 -> 1 -> ...',
      },
      {
        input: '[1, 2, -1]',
        output: 'False',
        explanation: 'Path ends at step 2.',
      },
    ],
    entryFunction: 'has_cycle',
    starterCode: `def has_cycle(next_idx):
    # Use slow (1 step) and fast (2 steps) pointers
    pass
`,
    referenceSolution: `def has_cycle(next_idx):
    if not next_idx:
        return False
    slow = 0
    fast = 0
    while fast != -1 and next_idx[fast] != -1:
        slow = next_idx[slow]
        fast = next_idx[next_idx[fast]]
        if slow == fast:
            return True
    return False
`,
    hints: [
      'Check fast != -1 and next_idx[fast] != -1 before taking two hops.',
      'Advance slow by 1 hop and fast by 2 hops inside the while loop.',
      'Compare slow == fast after moving both pointers, not before.',
    ],
    visibleTests: [
      { inputDisplay: '[1, 2, 3, 1]', argsJson: '[[1, 2, 3, 1]]', expectedJson: 'true' },
      { inputDisplay: '[1, 2, 3, -1]', argsJson: '[[1, 2, 3, -1]]', expectedJson: 'false' },
      { inputDisplay: '[0]', argsJson: '[[0]]', expectedJson: 'true' },
      { inputDisplay: '[]', argsJson: '[[]]', expectedJson: 'false' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[-1]]', expectedJson: 'false' },
      { inputDisplay: 'hidden', argsJson: '[[1, 0]]', expectedJson: 'true' },
      { inputDisplay: 'hidden', argsJson: '[[1, 2, 3, 4, 2]]', expectedJson: 'true' },
      { inputDisplay: 'hidden', argsJson: '[[1, 2, 3, 4, -1]]', expectedJson: 'false' },
    ],
    relatedTopics: ['Linked Lists', 'Two Pointers', 'Fast & Slow'],
  },
};
