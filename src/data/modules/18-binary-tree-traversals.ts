import { DSAModule } from '../../types/dsa';

export const binaryTreeTraversalsModule: DSAModule = {
  id: 'binary-tree-traversals',
  order: 18,
  title: 'Binary Tree Traversals',
  categoryId: 'trees',
  categoryName: 'Trees',
  difficulty: 'Medium',
  estimatedMinutes: 22,
  summary: 'Visit every node of a binary tree in Preorder, Inorder, and Postorder depth-first orders.',
  concept:
    'Unlike linear arrays, binary trees branch into left and right subtrees, so there are three classic depth-first visitation orders determined by when you record the current node: Preorder (Root → Left → Right), Inorder (Left → Root → Right), and Postorder (Left → Right → Root). Inorder traversal of a Binary Search Tree yields values in sorted ascending order.',
  realWorldApplication:
    'Cloning or serializing syntax trees (Preorder), evaluating or printing sorted BST contents (Inorder), and safely deleting or freeing child resources before parent nodes (Postorder).',
  howItWorksSteps: [
    'Construct the binary tree from its level-order list (where null/None marks missing nodes).',
    'Define iterative or recursive DFS traversals for each order.',
    'Preorder records node before descending left then right.',
    'Inorder descends left, records node, then descends right.',
    'Postorder descends left and right before recording node.',
    'Return all three lists in a dictionary {"preorder", "inorder", "postorder"}.',
  ],
  pseudocode: `FUNCTION preorder(node, out):
  IF node == NULL: RETURN
  append node.val to out
  preorder(node.left, out)
  preorder(node.right, out)

FUNCTION inorder(node, out):
  IF node == NULL: RETURN
  inorder(node.left, out)
  append node.val to out
  inorder(node.right, out)

FUNCTION postorder(node, out):
  IF node == NULL: RETURN
  postorder(node.left, out)
  postorder(node.right, out)
  append node.val to out`,
  pythonImplementation: `class TreeNode:
    def __init__(self, val: int, left: 'TreeNode | None' = None, right: 'TreeNode | None' = None):
        self.val = val
        self.left = left
        self.right = right

def binary_tree_traversals(root: TreeNode | None) -> dict[str, list[int]]:
    preorder: list[int] = []
    inorder: list[int] = []
    postorder: list[int] = []

    def dfs(node: TreeNode | None) -> None:
        if node is None:
            return
        preorder.append(node.val)   # Root before children
        dfs(node.left)
        inorder.append(node.val)    # Root between left and right
        dfs(node.right)
        postorder.append(node.val)  # Root after both subtrees

    dfs(root)
    return {
        "preorder": preorder,
        "inorder": inorder,
        "postorder": postorder,
    }`,
  timeComplexity: {
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    explanation:
      'Every node in the binary tree is visited once and appended to each traversal list in O(1) time.',
  },
  spaceComplexity: {
    auxiliary: 'O(h) stack + O(n) output',
    explanation:
      'Call stack depth equals tree height h: O(log n) for balanced trees, O(n) for skewed chains.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '[1, 2, 3, 4, 5]', expected: 'pre:[1,2,4,5,3], in:[4,2,5,1,3], post:[4,5,2,3,1]', note: 'Balanced 5-node tree.' },
    { kind: 'Empty', input: '[]', expected: 'pre:[], in:[], post:[]', note: 'Empty tree produces empty lists.' },
    { kind: 'Boundary', input: '[10]', expected: 'pre:[10], in:[10], post:[10]', note: 'Single root node.' },
    { kind: 'Boundary', input: '[1, null, 2, null, 3]', expected: 'pre:[1,2,3], in:[1,2,3], post:[3,2,1]', note: 'Right-skewed chain.' },
    { kind: 'Normal', input: '[4, 2, 6, 1, 3, 5, 7]', expected: 'in:[1,2,3,4,5,6,7]', note: 'BST inorder is strictly sorted.' },
  ],
  optimizedAlternative: {
    title: 'Morris Traversal (O(1) Extra Space)',
    description:
      'Morris traversal temporarily threads predecessor right pointers back to the current node, eliminating the recursion stack and explicit stack for O(1) auxiliary space while still running in O(n) time.',
    complexity: 'O(n) time, O(1) auxiliary space',
  },
  practiceLinks: [
    { label: 'LeetCode 94: Binary Tree Inorder Traversal', url: 'https://leetcode.com/problems/binary-tree-inorder-traversal/' },
    { label: 'LeetCode 144: Preorder Traversal', url: 'https://leetcode.com/problems/binary-tree-preorder-traversal/' },
    { label: 'LeetCode 145: Postorder Traversal', url: 'https://leetcode.com/problems/binary-tree-postorder-traversal/' },
  ],
  problem: {
    title: 'Three-Order Tree Walk',
    scenario:
      'Given a level-order list encoding a binary tree (with None/null for absent children), build the tree using the provided helper build_tree(level_order) and return a dictionary containing "preorder", "inorder", and "postorder" traversal lists.',
    difficulty: 'Medium',
    inputFormat: 'level_order: list[int | None]',
    outputFormat: 'dict[str, list[int]] with keys "preorder", "inorder", "postorder".',
    constraints: ['0 <= len(level_order) <= 10^4', '-10^6 <= node.val <= 10^6'],
    examples: [
      {
        input: 'level_order = [1, 2, 3, 4, 5]',
        output: '{"preorder":[1,2,4,5,3],"inorder":[4,2,5,1,3],"postorder":[4,5,2,3,1]}',
        explanation: 'Root is 1 with left child 2 (children 4, 5) and right child 3.',
      },
      {
        input: 'level_order = []',
        output: '{"preorder":[],"inorder":[],"postorder":[]}',
        explanation: 'Empty tree yields three empty arrays.',
      },
    ],
    entryFunction: 'tree_traversals',
    harnessSetup: `from collections import deque

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def build_tree(level):
    if not level or level[0] is None:
        return None
    root = TreeNode(level[0])
    q = deque([root])
    i = 1
    while q and i < len(level):
        node = q.popleft()
        if i < len(level) and level[i] is not None:
            node.left = TreeNode(level[i])
            q.append(node.left)
        i += 1
        if i < len(level) and level[i] is not None:
            node.right = TreeNode(level[i])
            q.append(node.right)
        i += 1
    return root
`,
    starterCode: `def tree_traversals(level_order):
    """Build tree using build_tree(level_order) and return preorder, inorder, postorder."""
    root = build_tree(level_order)
    preorder, inorder, postorder = [], [], []
    # Write your DFS traversal here
    return {"preorder": preorder, "inorder": inorder, "postorder": postorder}
`,
    referenceSolution: `def tree_traversals(level_order):
    root = build_tree(level_order)
    preorder, inorder, postorder = [], [], []

    def dfs(node):
        if node is None:
            return
        preorder.append(node.val)
        dfs(node.left)
        inorder.append(node.val)
        dfs(node.right)
        postorder.append(node.val)

    dfs(root)
    return {"preorder": preorder, "inorder": inorder, "postorder": postorder}
`,
    hints: [
      'All three traversals can be collected inside a single DFS recursion.',
      'Append before left recursion (preorder), between left and right (inorder), and after right (postorder).',
      'Always handle node is None as the base case.',
    ],
    visibleTests: [
      { inputDisplay: '[1, 2, 3, 4, 5]', argsJson: '[[1,2,3,4,5]]', expectedJson: '{"preorder":[1,2,4,5,3],"inorder":[4,2,5,1,3],"postorder":[4,5,2,3,1]}' },
      { inputDisplay: '[]', argsJson: '[[]]', expectedJson: '{"preorder":[],"inorder":[],"postorder":[]}' },
      { inputDisplay: '[10]', argsJson: '[[10]]', expectedJson: '{"preorder":[10],"inorder":[10],"postorder":[10]}' },
      { inputDisplay: '[1, null, 2, null, 3]', argsJson: '[[1,null,2,null,3]]', expectedJson: '{"preorder":[1,2,3],"inorder":[1,2,3],"postorder":[3,2,1]}' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[4,2,6,1,3,5,7]]', expectedJson: '{"preorder":[4,2,1,3,6,5,7],"inorder":[1,2,3,4,5,6,7],"postorder":[1,3,2,5,7,6,4]}' },
      { inputDisplay: 'hidden', argsJson: '[[5,4,null,3,null,2]]', expectedJson: '{"preorder":[5,4,3,2],"inorder":[2,3,4,5],"postorder":[2,3,4,5]}' },
      { inputDisplay: 'hidden', argsJson: '[[null]]', expectedJson: '{"preorder":[],"inorder":[],"postorder":[]}' },
      { inputDisplay: 'hidden', argsJson: '[[1,2,2,3,null,null,3]]', expectedJson: '{"preorder":[1,2,3,2,3],"inorder":[3,2,1,2,3],"postorder":[3,2,3,2,1]}' },
    ],
    relatedTopics: ['Trees', 'Depth-First Search', 'Recursion'],
  },
};
