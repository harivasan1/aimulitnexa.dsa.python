export type VisualizerAlgoId =
  | 'linear-search'
  | 'binary-search'
  | 'bubble-sort'
  | 'insertion-sort'
  | 'merge-sort'
  | 'quick-sort'
  | 'selection-sort'
  | 'heap-sort'
  | 'stack'
  | 'queue'
  | 'bfs'
  | 'dfs'
  | 'tree-preorder'
  | 'tree-inorder'
  | 'tree-postorder'
  | 'tree-level-order';

export interface ArrayFrame {
  kind: 'array';
  array: number[];
  comparing?: number[];
  swapping?: number[];
  sorted?: number[];
  found?: number | null;
  activeRange?: [number, number] | null;
  pivot?: number | null;
  message: string;
}

export interface LinearStructFrame {
  kind: 'linear';
  struct: 'stack' | 'queue';
  items: string[];
  highlightIndex?: number | null;
  opLabel: string;
  message: string;
}

export interface BfsFrame {
  kind: 'graph';
  nodes: string[];
  edges: [string, string][];
  positions: Record<string, { x: number; y: number }>;
  visited: string[];
  queue: string[];
  frontierLabel?: string;
  current: string | null;
  exploringEdge?: [string, string] | null;
  order: string[];
  message: string;
}

export interface TreeFrame {
  kind: 'tree';
  nodes: string[];
  edges: [string, string][];
  positions: Record<string, { x: number; y: number }>;
  visited: string[];
  frontier: string[];
  frontierLabel: string;
  current: string | null;
  order: string[];
  message: string;
}

export type VisualizerFrame = ArrayFrame | LinearStructFrame | BfsFrame | TreeFrame;

export function parseNumberList(raw: string, fallback: number[]): number[] {
  const nums = raw
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n));
  return nums.length > 0 ? nums.slice(0, 20) : fallback;
}

export function validateNumberListInput(raw: string, maxItems = 20): {
  values: number[];
  error: string | null;
  warning: string | null;
} {
  const tokens = raw
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (tokens.length === 0) {
    return { values: [], error: 'Enter at least one number (comma-separated).', warning: null };
  }
  const invalid = tokens.filter((t) => !Number.isFinite(Number(t)));
  if (invalid.length > 0) {
    return {
      values: [],
      error: `Invalid number${invalid.length > 1 ? 's' : ''}: ${invalid.slice(0, 3).join(', ')}. Use numbers only.`,
      warning: null,
    };
  }
  const nums = tokens.map(Number);
  if (nums.length > maxItems) {
    return {
      values: nums.slice(0, maxItems),
      error: null,
      warning: `Input capped at ${maxItems} elements for clear step-by-step display.`,
    };
  }
  return { values: nums, error: null, warning: null };
}

export function generateLinearSearchFrames(arr: number[], target: number): ArrayFrame[] {
  const frames: ArrayFrame[] = [
    {
      kind: 'array',
      array: [...arr],
      message: `Start linear scan for target ${target}.`,
    },
  ];
  for (let i = 0; i < arr.length; i++) {
    frames.push({
      kind: 'array',
      array: [...arr],
      comparing: [i],
      message: `Compare index ${i} (${arr[i]}) with target ${target}.`,
    });
    if (arr[i] === target) {
      frames.push({
        kind: 'array',
        array: [...arr],
        found: i,
        message: `Match found! arr[${i}] == ${target}. Return ${i}.`,
      });
      return frames;
    }
  }
  frames.push({
    kind: 'array',
    array: [...arr],
    found: null,
    message: `Target ${target} not found after checking all ${arr.length} elements. Return -1.`,
  });
  return frames;
}

export function generateBinarySearchFrames(input: number[], target: number): ArrayFrame[] {
  const arr = [...input].sort((a, b) => a - b);
  const frames: ArrayFrame[] = [
    {
      kind: 'array',
      array: [...arr],
      activeRange: arr.length ? [0, arr.length - 1] : null,
      message: `Sorted array ready. Search for ${target} in range [0, ${arr.length - 1}].`,
    },
  ];
  let lo = 0;
  let hi = arr.length - 1;
  while (lo <= hi) {
    const mid = lo + Math.floor((hi - lo) / 2);
    frames.push({
      kind: 'array',
      array: [...arr],
      activeRange: [lo, hi],
      comparing: [mid],
      message: `Inspect mid=${mid} (value ${arr[mid]}) within [${lo}, ${hi}].`,
    });
    if (arr[mid] === target) {
      frames.push({
        kind: 'array',
        array: [...arr],
        activeRange: [lo, hi],
        found: mid,
        message: `Found target ${target} at index ${mid}! Return ${mid}.`,
      });
      return frames;
    }
    if (arr[mid] < target) {
      lo = mid + 1;
      frames.push({
        kind: 'array',
        array: [...arr],
        activeRange: lo <= hi ? [lo, hi] : null,
        message: `${arr[mid]} < ${target}: discard left half, new range [${lo}, ${hi}].`,
      });
    } else {
      hi = mid - 1;
      frames.push({
        kind: 'array',
        array: [...arr],
        activeRange: lo <= hi ? [lo, hi] : null,
        message: `${arr[mid]} > ${target}: discard right half, new range [${lo}, ${hi}].`,
      });
    }
  }
  frames.push({
    kind: 'array',
    array: [...arr],
    activeRange: null,
    found: null,
    message: `Search interval exhausted. ${target} not found; return -1.`,
  });
  return frames;
}

export function generateBubbleSortFrames(input: number[]): ArrayFrame[] {
  const a = [...input];
  const n = a.length;
  const sortedSet = new Set<number>();
  const frames: ArrayFrame[] = [
    { kind: 'array', array: [...a], sorted: [], message: `Initial array of ${n} elements.` },
  ];

  for (let i = 0; i < n; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      frames.push({
        kind: 'array',
        array: [...a],
        comparing: [j, j + 1],
        sorted: Array.from(sortedSet),
        message: `Pass ${i + 1}: compare a[${j}]=${a[j]} and a[${j + 1}]=${a[j + 1]}.`,
      });
      if (a[j] > a[j + 1]) {
        const tmp = a[j];
        a[j] = a[j + 1];
        a[j + 1] = tmp;
        swapped = true;
        frames.push({
          kind: 'array',
          array: [...a],
          swapping: [j, j + 1],
          sorted: Array.from(sortedSet),
          message: `Swap ${a[j + 1]} and ${a[j]} because left > right.`,
        });
      }
    }
    sortedSet.add(n - i - 1);
    frames.push({
      kind: 'array',
      array: [...a],
      sorted: Array.from(sortedSet),
      message: swapped
        ? `End of pass ${i + 1}: index ${n - i - 1} (${a[n - i - 1]}) is settled.`
        : `No swaps during pass ${i + 1}: early exit!`,
    });
    if (!swapped) {
      for (let k = 0; k < n; k++) sortedSet.add(k);
      break;
    }
  }
  frames.push({
    kind: 'array',
    array: [...a],
    sorted: a.map((_, idx) => idx),
    message: 'Bubble Sort complete.',
  });
  return frames;
}

export function generateInsertionSortFrames(input: number[]): ArrayFrame[] {
  const a = [...input];
  const n = a.length;
  const frames: ArrayFrame[] = [
    { kind: 'array', array: [...a], sorted: n > 0 ? [0] : [], message: 'Prefix [0] starts sorted.' },
  ];

  for (let i = 1; i < n; i++) {
    const key = a[i];
    let j = i - 1;
    frames.push({
      kind: 'array',
      array: [...a],
      comparing: [i],
      sorted: Array.from({ length: i }, (_, k) => k),
      message: `Pick key = a[${i}] = ${key} to insert into sorted prefix [0..${i - 1}].`,
    });
    while (j >= 0 && a[j] > key) {
      frames.push({
        kind: 'array',
        array: [...a],
        comparing: [j, j + 1],
        sorted: Array.from({ length: i }, (_, k) => k),
        message: `a[${j}]=${a[j]} > key (${key}): shift ${a[j]} right.`,
      });
      a[j + 1] = a[j];
      frames.push({
        kind: 'array',
        array: [...a],
        swapping: [j, j + 1],
        sorted: Array.from({ length: i }, (_, k) => k),
        message: `Shifted ${a[j + 1]} to index ${j + 1}.`,
      });
      j--;
    }
    a[j + 1] = key;
    frames.push({
      kind: 'array',
      array: [...a],
      swapping: [j + 1],
      sorted: Array.from({ length: i + 1 }, (_, k) => k),
      message: `Insert key (${key}) at index ${j + 1}. Prefix [0..${i}] is now sorted.`,
    });
  }
  frames.push({
    kind: 'array',
    array: [...a],
    sorted: a.map((_, idx) => idx),
    message: 'Insertion Sort complete.',
  });
  return frames;
}

export function generateMergeSortFrames(input: number[]): ArrayFrame[] {
  const a = [...input];
  const frames: ArrayFrame[] = [
    { kind: 'array', array: [...a], message: 'Start Merge Sort: split array recursively.' },
  ];

  function mergeSort(lo: number, hi: number) {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    mergeSort(lo, mid);
    mergeSort(mid + 1, hi);

    frames.push({
      kind: 'array',
      array: [...a],
      activeRange: [lo, hi],
      message: `Merge sorted subarrays [${lo}..${mid}] and [${mid + 1}..${hi}].`,
    });

    const left = a.slice(lo, mid + 1);
    const right = a.slice(mid + 1, hi + 1);
    let i = 0;
    let j = 0;
    let k = lo;

    while (i < left.length && j < right.length) {
      frames.push({
        kind: 'array',
        array: [...a],
        activeRange: [lo, hi],
        comparing: [lo + i, mid + 1 + j],
        message: `Compare left ${left[i]} and right ${right[j]}.`,
      });
      if (left[i] <= right[j]) {
        a[k] = left[i++];
      } else {
        a[k] = right[j++];
      }
      frames.push({
        kind: 'array',
        array: [...a],
        activeRange: [lo, hi],
        swapping: [k],
        message: `Place ${a[k]} into position ${k}.`,
      });
      k++;
    }
    while (i < left.length) {
      a[k] = left[i++];
      frames.push({
        kind: 'array',
        array: [...a],
        activeRange: [lo, hi],
        swapping: [k],
        message: `Copy remaining left value ${a[k]} to index ${k}.`,
      });
      k++;
    }
    while (j < right.length) {
      a[k] = right[j++];
      frames.push({
        kind: 'array',
        array: [...a],
        activeRange: [lo, hi],
        swapping: [k],
        message: `Copy remaining right value ${a[k]} to index ${k}.`,
      });
      k++;
    }
  }

  mergeSort(0, a.length - 1);
  frames.push({
    kind: 'array',
    array: [...a],
    sorted: a.map((_, idx) => idx),
    message: 'Merge Sort complete.',
  });
  return frames;
}

export function generateQuickSortFrames(input: number[]): ArrayFrame[] {
  const a = [...input];
  const settled = new Set<number>();
  const frames: ArrayFrame[] = [
    { kind: 'array', array: [...a], message: 'Start Quick Sort with middle-element pivot.' },
  ];

  function sort(lo: number, hi: number) {
    if (lo > hi) return;
    if (lo === hi) {
      settled.add(lo);
      return;
    }
    const mid = Math.floor((lo + hi) / 2);
    const pivot = a[mid];
    frames.push({
      kind: 'array',
      array: [...a],
      activeRange: [lo, hi],
      pivot: mid,
      sorted: Array.from(settled),
      message: `Range [${lo}..${hi}]: choose pivot ${pivot} at index ${mid}.`,
    });

    [a[mid], a[hi]] = [a[hi], a[mid]];
    let store = lo;
    for (let j = lo; j < hi; j++) {
      frames.push({
        kind: 'array',
        array: [...a],
        activeRange: [lo, hi],
        pivot: hi,
        comparing: [j, hi],
        sorted: Array.from(settled),
        message: `Compare a[${j}]=${a[j]} with pivot ${pivot}.`,
      });
      if (a[j] <= pivot) {
        if (store !== j) {
          [a[store], a[j]] = [a[j], a[store]];
          frames.push({
            kind: 'array',
            array: [...a],
            activeRange: [lo, hi],
            pivot: hi,
            swapping: [store, j],
            sorted: Array.from(settled),
            message: `Swap ${a[j]} and ${a[store]} (moved <= pivot left).`,
          });
        }
        store++;
      }
    }
    [a[store], a[hi]] = [a[hi], a[store]];
    settled.add(store);
    frames.push({
      kind: 'array',
      array: [...a],
      activeRange: [lo, hi],
      pivot: store,
      swapping: [store, hi],
      sorted: Array.from(settled),
      message: `Pivot ${pivot} settled permanently at index ${store}.`,
    });

    sort(lo, store - 1);
    sort(store + 1, hi);
  }

  sort(0, a.length - 1);
  frames.push({
    kind: 'array',
    array: [...a],
    sorted: a.map((_, idx) => idx),
    message: 'Quick Sort complete.',
  });
  return frames;
}

export function generateSelectionSortFrames(input: number[]): ArrayFrame[] {
  const a = [...input];
  const n = a.length;
  const sortedSet = new Set<number>();
  const frames: ArrayFrame[] = [
    { kind: 'array', array: [...a], sorted: [], message: `Start Selection Sort on ${n} elements.` },
  ];

  for (let i = 0; i < n; i++) {
    let minIdx = i;
    frames.push({
      kind: 'array',
      array: [...a],
      pivot: minIdx,
      sorted: Array.from(sortedSet),
      message: `Pass ${i + 1}: assume minimum is at index ${i} (${a[i]}).`,
    });
    for (let j = i + 1; j < n; j++) {
      frames.push({
        kind: 'array',
        array: [...a],
        pivot: minIdx,
        comparing: [j],
        sorted: Array.from(sortedSet),
        message: `Compare candidate a[${j}]=${a[j]} with current min a[${minIdx}]=${a[minIdx]}.`,
      });
      if (a[j] < a[minIdx]) {
        minIdx = j;
        frames.push({
          kind: 'array',
          array: [...a],
          pivot: minIdx,
          sorted: Array.from(sortedSet),
          message: `New minimum found at index ${minIdx} (${a[minIdx]}).`,
        });
      }
    }
    if (minIdx !== i) {
      [a[i], a[minIdx]] = [a[minIdx], a[i]];
      frames.push({
        kind: 'array',
        array: [...a],
        swapping: [i, minIdx],
        sorted: Array.from(sortedSet),
        message: `Swap minimum ${a[i]} into slot ${i}.`,
      });
    }
    sortedSet.add(i);
    frames.push({
      kind: 'array',
      array: [...a],
      sorted: Array.from(sortedSet),
      message: `Index ${i} (${a[i]}) is settled.`,
    });
  }

  frames.push({
    kind: 'array',
    array: [...a],
    sorted: a.map((_, idx) => idx),
    message: 'Selection Sort complete.',
  });
  return frames;
}

export function generateHeapSortFrames(input: number[]): ArrayFrame[] {
  const a = [...input];
  const n = a.length;
  const sortedSet = new Set<number>();
  const frames: ArrayFrame[] = [
    { kind: 'array', array: [...a], sorted: [], message: `Start Heap Sort: build max-heap of ${n} elements.` },
  ];

  function siftDown(size: number, root: number) {
    let curr = root;
    while (true) {
      let largest = curr;
      const left = 2 * curr + 1;
      const right = 2 * curr + 2;

      if (left < size) {
        frames.push({
          kind: 'array',
          array: [...a],
          activeRange: [0, size - 1],
          pivot: curr,
          comparing: [left],
          sorted: Array.from(sortedSet),
          message: `Compare parent a[${curr}]=${a[curr]} with left child a[${left}]=${a[left]}.`,
        });
        if (a[left] > a[largest]) largest = left;
      }
      if (right < size) {
        frames.push({
          kind: 'array',
          array: [...a],
          activeRange: [0, size - 1],
          pivot: largest,
          comparing: [right],
          sorted: Array.from(sortedSet),
          message: `Compare current largest a[${largest}]=${a[largest]} with right child a[${right}]=${a[right]}.`,
        });
        if (a[right] > a[largest]) largest = right;
      }
      if (largest === curr) break;

      [a[curr], a[largest]] = [a[largest], a[curr]];
      frames.push({
        kind: 'array',
        array: [...a],
        activeRange: [0, size - 1],
        swapping: [curr, largest],
        sorted: Array.from(sortedSet),
        message: `Sift down: swap a[${curr}] and a[${largest}] to restore max-heap.`,
      });
      curr = largest;
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    siftDown(n, i);
  }
  frames.push({
    kind: 'array',
    array: [...a],
    activeRange: n > 0 ? [0, n - 1] : null,
    pivot: n > 0 ? 0 : null,
    sorted: [],
    message: 'Max-heap built! Root index 0 holds the largest value.',
  });

  for (let end = n - 1; end > 0; end--) {
    [a[0], a[end]] = [a[end], a[0]];
    sortedSet.add(end);
    frames.push({
      kind: 'array',
      array: [...a],
      activeRange: [0, end - 1],
      swapping: [0, end],
      sorted: Array.from(sortedSet),
      message: `Extract max ${a[end]} to sorted position ${end}.`,
    });
    siftDown(end, 0);
  }

  if (n > 0) sortedSet.add(0);
  frames.push({
    kind: 'array',
    array: [...a],
    sorted: a.map((_, idx) => idx),
    message: 'Heap Sort complete.',
  });
  return frames;
}

export function generateStackFrames(tokens: string[]): LinearStructFrame[] {
  const stack: string[] = [];
  const frames: LinearStructFrame[] = [
    { kind: 'linear', struct: 'stack', items: [], opLabel: 'Init', message: 'Empty LIFO stack initialized.' },
  ];
  for (const raw of tokens) {
    const t = raw.trim();
    if (!t) continue;
    if (t.toLowerCase() === 'pop') {
      const removed = stack.pop();
      frames.push({
        kind: 'linear',
        struct: 'stack',
        items: [...stack],
        highlightIndex: stack.length > 0 ? stack.length - 1 : null,
        opLabel: 'pop()',
        message: removed !== undefined ? `Popped "${removed}" from the top.` : 'Stack is empty; nothing popped.',
      });
    } else {
      stack.push(t);
      frames.push({
        kind: 'linear',
        struct: 'stack',
        items: [...stack],
        highlightIndex: stack.length - 1,
        opLabel: `push(${t})`,
        message: `Pushed "${t}" onto the top (index ${stack.length - 1}).`,
      });
    }
  }
  return frames;
}

export function generateQueueFrames(tokens: string[]): LinearStructFrame[] {
  const queue: string[] = [];
  const frames: LinearStructFrame[] = [
    { kind: 'linear', struct: 'queue', items: [], opLabel: 'Init', message: 'Empty FIFO queue initialized.' },
  ];
  for (const raw of tokens) {
    const t = raw.trim();
    if (!t) continue;
    if (t.toLowerCase() === 'dequeue' || t.toLowerCase() === 'pop') {
      const removed = queue.shift();
      frames.push({
        kind: 'linear',
        struct: 'queue',
        items: [...queue],
        highlightIndex: queue.length > 0 ? 0 : null,
        opLabel: 'dequeue()',
        message: removed !== undefined ? `Dequeued "${removed}" from the front.` : 'Queue is empty; nothing removed.',
      });
    } else {
      queue.push(t);
      frames.push({
        kind: 'linear',
        struct: 'queue',
        items: [...queue],
        highlightIndex: queue.length - 1,
        opLabel: `enqueue(${t})`,
        message: `Enqueued "${t}" at the back.`,
      });
    }
  }
  return frames;
}

export const DEFAULT_BFS_GRAPH = {
  nodes: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
  adj: {
    A: ['B', 'C'],
    B: ['D', 'E'],
    C: ['F'],
    D: [],
    E: ['G'],
    F: ['G'],
    G: [],
  } as Record<string, string[]>,
  positions: {
    A: { x: 260, y: 46 },
    B: { x: 140, y: 126 },
    C: { x: 380, y: 126 },
    D: { x: 75, y: 215 },
    E: { x: 205, y: 215 },
    F: { x: 380, y: 215 },
    G: { x: 292, y: 290 },
  } as Record<string, { x: number; y: number }>,
};

export function generateBfsFrames(startNode = 'A'): BfsFrame[] {
  const { nodes, adj, positions } = DEFAULT_BFS_GRAPH;
  const edges: [string, string][] = [];
  for (const u of nodes) {
    for (const v of adj[u] || []) edges.push([u, v]);
  }
  const start = nodes.includes(startNode) ? startNode : 'A';
  const visited = new Set<string>([start]);
  const queue: string[] = [start];
  const order: string[] = [];

  const frames: BfsFrame[] = [
    {
      kind: 'graph',
      nodes,
      edges,
      positions,
      visited: Array.from(visited),
      queue: [...queue],
      current: null,
      order: [],
      message: `Enqueue start node "${start}" and mark it visited.`,
    },
  ];

  while (queue.length > 0) {
    const u = queue.shift()!;
    order.push(u);
    frames.push({
      kind: 'graph',
      nodes,
      edges,
      positions,
      visited: Array.from(visited),
      queue: [...queue],
      current: u,
      order: [...order],
      message: `Dequeue and visit node "${u}".`,
    });

    for (const v of adj[u] || []) {
      const already = visited.has(v);
      if (!already) {
        visited.add(v);
        queue.push(v);
      }
      frames.push({
        kind: 'graph',
        nodes,
        edges,
        positions,
        visited: Array.from(visited),
        queue: [...queue],
        current: u,
        exploringEdge: [u, v],
        order: [...order],
        message: already
          ? `Edge ${u} → ${v}: "${v}" was already visited; skip.`
          : `Edge ${u} → ${v}: discover "${v}", mark visited, and enqueue.`,
      });
    }
  }

  frames.push({
    kind: 'graph',
    nodes,
    edges,
    positions,
    visited: Array.from(visited),
    queue: [],
    frontierLabel: 'Queue',
    current: null,
    order: [...order],
    message: `BFS complete! Visit order: ${order.join(' → ')}.`,
  });

  return frames;
}

export function generateDfsFrames(startNode = 'A'): BfsFrame[] {
  const { nodes, adj, positions } = DEFAULT_BFS_GRAPH;
  const edges: [string, string][] = [];
  for (const u of nodes) {
    for (const v of adj[u] || []) edges.push([u, v]);
  }
  const start = nodes.includes(startNode) ? startNode : 'A';
  const visited = new Set<string>();
  const stack: string[] = [start];
  const order: string[] = [];

  const frames: BfsFrame[] = [
    {
      kind: 'graph',
      nodes,
      edges,
      positions,
      visited: [],
      queue: [...stack],
      frontierLabel: 'Stack',
      current: null,
      order: [],
      message: `Push start node "${start}" onto the DFS stack.`,
    },
  ];

  while (stack.length > 0) {
    const u = stack.pop()!;
    if (visited.has(u)) {
      frames.push({
        kind: 'graph',
        nodes,
        edges,
        positions,
        visited: Array.from(visited),
        queue: [...stack],
        frontierLabel: 'Stack',
        current: null,
        order: [...order],
        message: `Popped "${u}", which is already visited; skip.`,
      });
      continue;
    }
    visited.add(u);
    order.push(u);
    frames.push({
      kind: 'graph',
      nodes,
      edges,
      positions,
      visited: Array.from(visited),
      queue: [...stack],
      frontierLabel: 'Stack',
      current: u,
      order: [...order],
      message: `Pop and visit node "${u}" (depth-first).`,
    });

    // Push neighbors in reverse so left-to-right order matches recursive DFS
    const neighbors = [...(adj[u] || [])].reverse();
    for (const v of neighbors) {
      if (!visited.has(v)) {
        stack.push(v);
        frames.push({
          kind: 'graph',
          nodes,
          edges,
          positions,
          visited: Array.from(visited),
          queue: [...stack],
          frontierLabel: 'Stack',
          current: u,
          exploringEdge: [u, v],
          order: [...order],
          message: `Edge ${u} → ${v}: push unvisited neighbor "${v}" onto the stack.`,
        });
      } else {
        frames.push({
          kind: 'graph',
          nodes,
          edges,
          positions,
          visited: Array.from(visited),
          queue: [...stack],
          frontierLabel: 'Stack',
          current: u,
          exploringEdge: [u, v],
          order: [...order],
          message: `Edge ${u} → ${v}: "${v}" is already visited; ignore.`,
        });
      }
    }
  }

  frames.push({
    kind: 'graph',
    nodes,
    edges,
    positions,
    visited: Array.from(visited),
    queue: [],
    frontierLabel: 'Stack',
    current: null,
    order: [...order],
    message: `DFS complete! Visit order: ${order.join(' → ')}.`,
  });

  return frames;
}

interface BinaryTreeNode {
  val: string;
  left?: BinaryTreeNode;
  right?: BinaryTreeNode;
}

export const DEFAULT_BINARY_TREE: {
  root: BinaryTreeNode;
  nodes: string[];
  edges: [string, string][];
  positions: Record<string, { x: number; y: number }>;
} = {
  root: {
    val: '10',
    left: {
      val: '5',
      left: { val: '2' },
      right: { val: '7' },
    },
    right: {
      val: '15',
      left: { val: '12' },
      right: { val: '20' },
    },
  },
  nodes: ['10', '5', '15', '2', '7', '12', '20'],
  edges: [
    ['10', '5'],
    ['10', '15'],
    ['5', '2'],
    ['5', '7'],
    ['15', '12'],
    ['15', '20'],
  ],
  positions: {
    '10': { x: 260, y: 48 },
    '5': { x: 140, y: 142 },
    '15': { x: 380, y: 142 },
    '2': { x: 80, y: 242 },
    '7': { x: 200, y: 242 },
    '12': { x: 320, y: 242 },
    '20': { x: 440, y: 242 },
  },
};

export type TreeTraversalOrder = 'preorder' | 'inorder' | 'postorder' | 'level';

export function generateTreeTraversalFrames(orderType: TreeTraversalOrder): TreeFrame[] {
  const { root, nodes, edges, positions } = DEFAULT_BINARY_TREE;
  const visited: string[] = [];
  const order: string[] = [];
  const frames: TreeFrame[] = [];

  const labels: Record<TreeTraversalOrder, string> = {
    preorder: 'Preorder (Root → Left → Right)',
    inorder: 'Inorder (Left → Root → Right)',
    postorder: 'Postorder (Left → Right → Root)',
    level: 'Level Order (BFS Queue)',
  };

  const frontierLabel = orderType === 'level' ? 'Queue' : 'Call Stack';

  frames.push({
    kind: 'tree',
    nodes,
    edges,
    positions,
    visited: [],
    frontier: [],
    frontierLabel,
    current: null,
    order: [],
    message: `Start ${labels[orderType]} traversal from root "${root.val}".`,
  });

  if (orderType === 'level') {
    const queue: BinaryTreeNode[] = [root];
    frames.push({
      kind: 'tree',
      nodes,
      edges,
      positions,
      visited: [],
      frontier: queue.map((n) => n.val),
      frontierLabel,
      current: null,
      order: [],
      message: `Enqueue root "${root.val}".`,
    });
    while (queue.length > 0) {
      const node = queue.shift()!;
      visited.push(node.val);
      order.push(node.val);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
      frames.push({
        kind: 'tree',
        nodes,
        edges,
        positions,
        visited: [...visited],
        frontier: queue.map((n) => n.val),
        frontierLabel,
        current: node.val,
        order: [...order],
        message: `Dequeue & visit "${node.val}".${
          node.left || node.right
            ? ` Enqueued children: ${[node.left?.val, node.right?.val].filter(Boolean).join(', ')}.`
            : ' Leaf node (no children).'
        }`,
      });
    }
  } else {
    const stack: string[] = [];
    const dfs = (node?: BinaryTreeNode) => {
      if (!node) return;
      stack.push(node.val);
      frames.push({
        kind: 'tree',
        nodes,
        edges,
        positions,
        visited: [...visited],
        frontier: [...stack],
        frontierLabel,
        current: node.val,
        order: [...order],
        message: `Enter node "${node.val}" (pushed onto call stack).`,
      });

      if (orderType === 'preorder') {
        visited.push(node.val);
        order.push(node.val);
        frames.push({
          kind: 'tree',
          nodes,
          edges,
          positions,
          visited: [...visited],
          frontier: [...stack],
          frontierLabel,
          current: node.val,
          order: [...order],
          message: `Record "${node.val}" (Root before children).`,
        });
      }

      dfs(node.left);

      if (orderType === 'inorder') {
        visited.push(node.val);
        order.push(node.val);
        frames.push({
          kind: 'tree',
          nodes,
          edges,
          positions,
          visited: [...visited],
          frontier: [...stack],
          frontierLabel,
          current: node.val,
          order: [...order],
          message: `Record "${node.val}" (between Left and Right).`,
        });
      }

      dfs(node.right);

      if (orderType === 'postorder') {
        visited.push(node.val);
        order.push(node.val);
        frames.push({
          kind: 'tree',
          nodes,
          edges,
          positions,
          visited: [...visited],
          frontier: [...stack],
          frontierLabel,
          current: node.val,
          order: [...order],
          message: `Record "${node.val}" (after Left and Right subtrees).`,
        });
      }

      stack.pop();
    };
    dfs(root);
  }

  frames.push({
    kind: 'tree',
    nodes,
    edges,
    positions,
    visited: [...visited],
    frontier: [],
    frontierLabel,
    current: null,
    order: [...order],
    message: `${labels[orderType]} complete! Order: ${order.join(' → ')}.`,
  });

  return frames;
}
