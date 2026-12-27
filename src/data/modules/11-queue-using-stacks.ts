import { DSAModule } from '../../types/dsa';

export const queueUsingStacksModule: DSAModule = {
  id: 'queue-using-stacks',
  order: 11,
  title: 'Queue using Stacks',
  categoryId: 'queues',
  categoryName: 'Queues',
  difficulty: 'Easy',
  estimatedMinutes: 18,
  summary: 'Build a First-In, First-Out (FIFO) queue out of two LIFO stacks with amortized O(1) operations.',
  concept:
    'A stack reverses order (LIFO). Passing elements from an input stack (in_stack) to an output stack (out_stack) reverses them a second time, restoring original arrival order (FIFO). Only transfer elements when out_stack is empty so every element is moved at most once.',
  realWorldApplication:
    'Functional programming immutable queues (Okasaki queues), simulating message buffers in restricted environments where only push/pop stacks are available, and understanding amortized analysis.',
  howItWorksSteps: [
    'Maintain two lists acting strictly as stacks: in_stack and out_stack.',
    'enqueue(x): always push x onto in_stack in O(1).',
    'shift(): if out_stack is empty, repeatedly pop from in_stack and push onto out_stack.',
    'dequeue(): call shift(), then pop and return top of out_stack (or None if empty).',
    'peek(): call shift(), then return out_stack[-1] without popping (or None if empty).',
  ],
  pseudocode: `CLASS MyQueue:
  in_stack = []
  out_stack = []

  METHOD enqueue(x):
    push x to in_stack

  METHOD _shift():
    IF out_stack is empty:
      WHILE in_stack is not empty:
        push pop(in_stack) to out_stack

  METHOD dequeue():
    _shift()
    RETURN pop(out_stack) IF out_stack non-empty ELSE NULL

  METHOD peek():
    _shift()
    RETURN top(out_stack) IF out_stack non-empty ELSE NULL`,
  pythonImplementation: `class MyQueue:
    def __init__(self) -> None:
        self.in_stack: list[int] = []
        self.out_stack: list[int] = []

    def push(self, x: int) -> None:
        self.in_stack.append(x)

    def _shift(self) -> None:
        # Transfer only when out_stack is exhausted for amortized O(1) cost
        if not self.out_stack:
            while self.in_stack:
                self.out_stack.append(self.in_stack.pop())

    def pop(self) -> int | None:
        self._shift()
        return self.out_stack.pop() if self.out_stack else None

    def peek(self) -> int | None:
        self._shift()
        return self.out_stack[-1] if self.out_stack else None

    def empty(self) -> bool:
        return not self.in_stack and not self.out_stack`,
  timeComplexity: {
    best: 'O(1)',
    average: 'O(1) amortized',
    worst: 'O(n) single pop',
    explanation:
      'Every pushed item is pushed onto in_stack once, moved to out_stack once, and popped once—3 stack ops total per item, yielding O(1) amortized cost.',
  },
  spaceComplexity: {
    auxiliary: 'O(n)',
    explanation:
      'Each queued item resides in exactly one of the two stacks, so total space is proportional to the number of active items.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: 'push 1, push 2, peek, pop, empty', expected: '[1, 1, False]', note: 'FIFO order verified.' },
    { kind: 'Empty', input: 'pop on empty queue', expected: 'None', note: 'Safe underflow handling.' },
    { kind: 'Boundary', input: 'push 5, pop, push 6, pop', expected: '[5, 6]', note: 'Alternating push and pop.' },
    { kind: 'Duplicate', input: 'push 3, push 3, pop, pop', expected: '[3, 3]', note: 'Duplicates stay ordered.' },
    { kind: 'Normal', input: 'push 1, push 2, pop, push 3, pop, pop', expected: '[1, 2, 3]', note: 'Interleaved operations keep FIFO.' },
  ],
  optimizedAlternative: {
    title: 'collections.deque (Production Python)',
    description:
      'In real-world Python code, use collections.deque which provides strict worst-case O(1) append() and popleft() backed by a doubly-linked block list implemented in C.',
    complexity: 'O(1) worst-case',
  },
  practiceLinks: [
    { label: 'LeetCode 232: Implement Queue using Stacks', url: 'https://leetcode.com/problems/implement-queue-using-stacks/' },
    { label: 'Python docs: collections.deque', url: 'https://docs.python.org/3/library/collections.html#collections.deque' },
  ],
  visualizerId: 'queue',
  problem: {
    title: 'Two-Stack Queue Simulator',
    scenario:
      'Process a sequence of queue operations using two stacks. Supported operations are ["push", x], ["pop"], ["peek"], and ["empty"]. Return a list of outputs produced by "pop", "peek", and "empty" operations (ignore "push" in the output list). Return null/None if pop or peek is called on an empty queue.',
    difficulty: 'Easy',
    inputFormat: 'ops: list[list] — each item is ["push", int], ["pop"], ["peek"], or ["empty"].',
    outputFormat: 'list — results of pop, peek, and empty commands in order.',
    constraints: ['0 <= len(ops) <= 10^4', '-10^6 <= x <= 10^6'],
    examples: [
      {
        input: 'ops = [["push",1],["push",2],["peek"],["pop"],["empty"]]',
        output: '[1, 1, false]',
        explanation: '1 enters first, so peek and pop both return 1; 2 remains so empty is false.',
      },
      {
        input: 'ops = [["pop"],["empty"]]',
        output: '[null, true]',
        explanation: 'Popping an empty queue returns None.',
      },
    ],
    entryFunction: 'simulate_queue',
    starterCode: `def simulate_queue(ops):
    """Execute queue commands using two stacks (in_stack and out_stack).
    Return outputs for 'pop', 'peek', and 'empty' commands only.
    """
    in_stack = []
    out_stack = []
    results = []
    # Implement your two-stack queue loop here
    return results
`,
    referenceSolution: `def simulate_queue(ops):
    in_stack = []
    out_stack = []
    results = []

    def shift():
        if not out_stack:
            while in_stack:
                out_stack.append(in_stack.pop())

    for op in ops:
        cmd = op[0]
        if cmd == "push":
            in_stack.append(op[1])
        elif cmd == "pop":
            shift()
            results.append(out_stack.pop() if out_stack else None)
        elif cmd == "peek":
            shift()
            results.append(out_stack[-1] if out_stack else None)
        elif cmd == "empty":
            results.append(not in_stack and not out_stack)

    return results
`,
    hints: [
      'Only move items from in_stack to out_stack when out_stack is empty.',
      'Reversing twice turns LIFO order into FIFO order.',
      'Do not append anything to results for "push" commands.',
    ],
    visibleTests: [
      { inputDisplay: 'push(1), push(2), peek, pop, empty', argsJson: '[[["push",1],["push",2],["peek"],["pop"],["empty"]]]', expectedJson: '[1,1,false]' },
      { inputDisplay: 'pop, empty', argsJson: '[[["pop"],["empty"]]]', expectedJson: '[null,true]' },
      { inputDisplay: 'push(1), push(2), pop, push(3), pop, pop', argsJson: '[[["push",1],["push",2],["pop"],["push",3],["pop"],["pop"]]]', expectedJson: '[1,2,3]' },
      { inputDisplay: '[]', argsJson: '[[]]', expectedJson: '[]' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[["push",5],["pop"],["push",6],["peek"],["pop"],["empty"]]]', expectedJson: '[5,6,6,true]' },
      { inputDisplay: 'hidden', argsJson: '[[["peek"],["push",9],["peek"]]]', expectedJson: '[null,9]' },
      { inputDisplay: 'hidden', argsJson: '[[["push",10],["push",10],["pop"],["pop"],["pop"]]]', expectedJson: '[10,10,null]' },
      { inputDisplay: 'hidden', argsJson: '[[["push",-4],["push",0],["push",4],["pop"],["empty"],["pop"],["pop"],["empty"]]]', expectedJson: '[-4,false,0,4,true]' },
    ],
    relatedTopics: ['Queues', 'Stacks', 'Amortized Analysis'],
  },
};
