import { RealWorldChallenge } from '../../types/challenge';

export const databaseIndexingChallenge: RealWorldChallenge = {
  id: 'database-indexing',
  order: 8,
  title: 'Database Indexing Demo (B-Tree, B+ Tree)',
  domain: 'Trees & Storage',
  summary: 'Insert keys into a miniature B+ Tree with linked leaves and perform fast sorted range scans.',
  ready: true,
  businessStory:
    'Relational databases like PostgreSQL and MySQL avoid full-table scans using B+ Trees: internal nodes only route searches down to leaf blocks, and leaves are linked together in sorted order so BETWEEN queries glide straight across pages.',
  requirements: [
    'Build a miniature B+ Tree (order m = 4, max 3 keys per leaf before splitting).',
    'Insert all integer keys (deduplicating duplicates to keep index entries clean).',
    'Return all keys satisfying low <= key <= high in sorted ascending order.',
    'If low > high or no keys fall in the range, return [].',
  ],
  constraints: [
    '0 <= len(keys) <= 5000',
    'Keys may arrive unsorted and contain duplicates.',
  ],
  dataStructures: [
    {
      name: 'B+ Tree with Linked Leaf Nodes',
      why: 'Searching jumps down the balanced tree in O(log_m n) steps, and linked leaves read k range items in O(k) without backtracking to internal nodes.',
    },
  ],
  solutionSteps: [
    'Define LeafNode (sorted keys + next pointer) and InternalNode (separator keys + child pointers).',
    'Insert keys descending from root to the appropriate leaf; skip duplicates.',
    'When a leaf reaches 4 keys, split it into left/right leaves, link left.next -> right, and promote right.keys[0] upward.',
    'For range query [low, high]: descend directly to the leaf containing low, then walk .next pointers collecting keys until key > high.',
  ],
  pythonCode: `def bplus_range_query(keys: list[int], low: int, high: int) -> list[int]:
    """Build a miniature order-4 B+ Tree and answer inclusive range query [low, high]."""
    if not keys or low > high:
        return []

    ORDER = 4  # Split node once it reaches ORDER keys (max 3 stored normally)

    class Leaf:
        def __init__(self) -> None:
            self.keys: list[int] = []
            self.next: Leaf | None = None

    class Internal:
        def __init__(self) -> None:
            self.keys: list[int] = []
            self.children: list = []

    root: Leaf | Internal = Leaf()

    def split_child(parent: Internal, idx: int) -> None:
        child = parent.children[idx]
        mid = len(child.keys) // 2
        if isinstance(child, Leaf):
            right = Leaf()
            right.keys = child.keys[mid:]
            child.keys = child.keys[:mid]
            right.next = child.next
            child.next = right
            parent.keys.insert(idx, right.keys[0])
            parent.children.insert(idx + 1, right)
        else:
            promote = child.keys[mid]
            right = Internal()
            right.keys = child.keys[mid + 1:]
            right.children = child.children[mid + 1:]
            child.keys = child.keys[:mid]
            child.children = child.children[:mid + 1]
            parent.keys.insert(idx, promote)
            parent.children.insert(idx + 1, right)

    def insert_rec(node: Leaf | Internal, key: int) -> None:
        if isinstance(node, Leaf):
            pos = 0
            while pos < len(node.keys) and node.keys[pos] < key:
                pos += 1
            if pos < len(node.keys) and node.keys[pos] == key:
                return  # Deduplicate existing key
            node.keys.insert(pos, key)
            return

        idx = 0
        while idx < len(node.keys) and key >= node.keys[idx]:
            idx += 1
        insert_rec(node.children[idx], key)
        if len(node.children[idx].keys) >= ORDER:
            split_child(node, idx)

    for key in keys:
        insert_rec(root, key)
        if len(root.keys) >= ORDER:
            new_root = Internal()
            new_root.children.append(root)
            split_child(new_root, 0)
            root = new_root

    # Descend to the leaf that can contain low
    curr: Leaf | Internal = root
    while isinstance(curr, Internal):
        idx = 0
        while idx < len(curr.keys) and low >= curr.keys[idx]:
            idx += 1
        curr = curr.children[idx]

    # Walk linked leaf blocks linearly until exceeding high
    result: list[int] = []
    while curr is not None:
        for k in curr.keys:
            if k > high:
                return result
            if k >= low:
                result.append(k)
        curr = curr.next
    return result
`,
  sampleInput: 'keys=[40,10,25,15,30,5,50,20], low=12, high=35',
  sampleOutput: '[15, 20, 25, 30]',
  entryFunction: 'bplus_range_query',
  visibleTests: [
    {
      inputDisplay: 'Range [12, 35] on 8 unsorted keys',
      argsJson: '[[40,10,25,15,30,5,50,20],12,35]',
      expectedJson: '[15,20,25,30]',
    },
    {
      inputDisplay: 'Duplicates deduplicated',
      argsJson: '[[5,5,1,9,1,3,3],1,5]',
      expectedJson: '[1,3,5]',
    },
    {
      inputDisplay: 'Inverted range low > high',
      argsJson: '[[1,2,3,4],5,2]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'Empty key list',
      argsJson: '[[],0,10]',
      expectedJson: '[]',
    },
  ],
  extraTests: [
    {
      inputDisplay: 'hidden',
      argsJson: '[[100,200,300],10,50]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[9,8,7,6,5,4,3,2,1,0],3,7]',
      expectedJson: '[3,4,5,6,7]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[-10,-5,0,5,10],-5,5]',
      expectedJson: '[-5,0,5]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[42],42,42]',
      expectedJson: '[42]',
    },
  ],
  performanceNote:
    'Range queries run in O(log n + k) where k is the number of matched keys—avoiding full table scans and eliminating repeated tree descents.',
  benchmarkSnippet: `import time
keys = [(i * 37) % 1000 for i in range(1000)]
t0 = time.perf_counter()
res = bplus_range_query(keys, 200, 260)
print(f"Found {len(res)} indexed rows in {(time.perf_counter() - t0)*1000:.2f} ms")`,
  optimizationExplanation:
    'Unlike a classic B-Tree that stores record pointers in every internal node, a B+ Tree keeps internal nodes small (keys + child pointers only), boosting branching factor so millions of rows fit in just 3–4 disk pages.',
};
