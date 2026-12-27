import { DSAModule } from '../../types/dsa';

export const reverseLinkedListModule: DSAModule = {
  id: 'reverse-linked-list',
  order: 10,
  title: 'Reverse Linked List',
  categoryId: 'linked-lists',
  categoryName: 'Linked Lists',
  difficulty: 'Easy',
  estimatedMinutes: 18,
  summary: 'Reverse a singly linked list in place by flipping each node’s next pointer with three references.',
  concept:
    'Because singly linked list nodes only point forward, reversing a list requires flipping each next pointer to point to the previous node. Saving next_node before reassigning curr.next = prev prevents losing the remainder of the chain.',
  realWorldApplication:
    'Reversing undo/redo command histories, flipping log chains stored as singly linked blocks, and building sub-operations for palindrome checks and k-group list reversals.',
  howItWorksSteps: [
    'Initialize prev = None and curr = head.',
    'While curr is not None:',
    'Save nxt = curr.next before breaking the link.',
    'Reverse the pointer: curr.next = prev.',
    'Advance prev = curr and curr = nxt.',
    'Return prev, which is now the new head.',
  ],
  pseudocode: `FUNCTION reverse_list(head):
  prev = NULL
  curr = head
  WHILE curr != NULL:
    nxt = curr.next
    curr.next = prev
    prev = curr
    curr = nxt
  RETURN prev`,
  pythonImplementation: `class ListNode:
    def __init__(self, val: int = 0, next: 'ListNode | None' = None):
        self.val = val
        self.next = next

def reverse_list(head: ListNode | None) -> ListNode | None:
    prev: ListNode | None = None
    curr: ListNode | None = head

    while curr is not None:
        nxt = curr.next      # Preserve the rest of the list
        curr.next = prev     # Reverse the link direction
        prev = curr          # Advance prev forward
        curr = nxt           # Advance curr forward

    # When curr hits None, prev points to the new head
    return prev`,
  timeComplexity: {
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    explanation:
      'Each node is visited and re-linked exactly once.',
  },
  spaceComplexity: {
    auxiliary: 'O(1)',
    explanation:
      'Only three pointer variables (prev, curr, nxt) are used; nodes are reversed strictly in place.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '[1, 2, 3, 4, 5]', expected: '[5, 4, 3, 2, 1]', note: 'Standard chain reversal.' },
    { kind: 'Empty', input: '[]', expected: '[]', note: 'head = None returns None.' },
    { kind: 'Boundary', input: '[9]', expected: '[9]', note: 'Single node remains unchanged.' },
    { kind: 'Duplicate', input: '[2, 2, 1, 2]', expected: '[2, 1, 2, 2]', note: 'Order reverses cleanly with duplicates.' },
    { kind: 'Boundary', input: '[10, 20]', expected: '[20, 10]', note: 'Two-node swap.' },
  ],
  optimizedAlternative: {
    title: 'Recursive Reversal vs Iterative',
    description:
      'Recursive reversal is concise but uses O(n) call stack frames, risking RecursionError on long lists (> 1000 nodes in Python). The iterative three-pointer approach is always preferred in production.',
    complexity: 'O(n) time, O(1) space (iterative)',
  },
  practiceLinks: [
    { label: 'LeetCode 206: Reverse Linked List', url: 'https://leetcode.com/problems/reverse-linked-list/' },
    { label: 'LeetCode 92: Reverse Linked List II', url: 'https://leetcode.com/problems/reverse-linked-list-ii/' },
  ],
  problem: {
    title: 'Pointer Chain Reversal',
    scenario:
      'You are given a Python list representing values of a singly linked list in order. Build the linked list using ListNode, reverse it strictly by rewiring next pointers (do not call list.reverse() or slicing [::-1]), and return the reversed values as a list.',
    difficulty: 'Easy',
    inputFormat: 'values: list[int]',
    outputFormat: 'list[int] — values after reversing the linked list pointers.',
    constraints: ['0 <= len(values) <= 10^4', '-10^6 <= values[i] <= 10^6'],
    examples: [
      {
        input: 'values = [1, 2, 3, 4, 5]',
        output: '[5, 4, 3, 2, 1]',
        explanation: 'Nodes are re-linked so 5 -> 4 -> 3 -> 2 -> 1 -> None.',
      },
      {
        input: 'values = []',
        output: '[]',
        explanation: 'Empty linked list stays empty.',
      },
    ],
    entryFunction: 'reverse_linked_list',
    harnessSetup: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def build_list(values):
    dummy = ListNode()
    curr = dummy
    for v in values:
        curr.next = ListNode(v)
        curr = curr.next
    return dummy.next

def to_array(head):
    out = []
    curr = head
    while curr is not None:
        out.append(curr.val)
        curr = curr.next
    return out
`,
    starterCode: `def reverse_linked_list(values):
    """Build a ListNode chain, reverse pointers in place, and return values.
    Helpers available in judge: ListNode, build_list(values), to_array(head).
    """
    head = build_list(values)
    # Reverse the linked list starting at head
    prev = None
    curr = head
    # Write your pointer-rewiring loop here
    return to_array(prev)
`,
    referenceSolution: `def reverse_linked_list(values):
    head = build_list(values)
    prev = None
    curr = head
    while curr is not None:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return to_array(prev)
`,
    hints: [
      'Save nxt = curr.next BEFORE overwriting curr.next.',
      'Reassign curr.next = prev to flip the arrow backward.',
      'Move both pointers one step forward: prev = curr, then curr = nxt.',
    ],
    visibleTests: [
      { inputDisplay: '[1, 2, 3, 4, 5]', argsJson: '[[1,2,3,4,5]]', expectedJson: '[5,4,3,2,1]' },
      { inputDisplay: '[]', argsJson: '[[]]', expectedJson: '[]' },
      { inputDisplay: '[9]', argsJson: '[[9]]', expectedJson: '[9]' },
      { inputDisplay: '[10, 20]', argsJson: '[[10,20]]', expectedJson: '[20,10]' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[2,2,1,2]]', expectedJson: '[2,1,2,2]' },
      { inputDisplay: 'hidden', argsJson: '[[-5,0,5]]', expectedJson: '[5,0,-5]' },
      { inputDisplay: 'hidden', argsJson: '[[1,2,3,4,5,6,7,8]]', expectedJson: '[8,7,6,5,4,3,2,1]' },
      { inputDisplay: 'hidden', argsJson: '[[7,7,7]]', expectedJson: '[7,7,7]' },
    ],
    relatedTopics: ['Linked Lists', 'Pointers', 'Iteration'],
  },
};
