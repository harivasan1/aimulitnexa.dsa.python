import { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  ArrayFrame,
  BfsFrame,
  DEFAULT_BFS_GRAPH,
  generateBfsFrames,
  generateBinarySearchFrames,
  generateBubbleSortFrames,
  generateDfsFrames,
  generateHeapSortFrames,
  generateInsertionSortFrames,
  generateLinearSearchFrames,
  generateMergeSortFrames,
  generateQueueFrames,
  generateQuickSortFrames,
  generateSelectionSortFrames,
  generateStackFrames,
  generateTreeTraversalFrames,
  LinearStructFrame,
  TreeFrame,
  validateNumberListInput,
  VisualizerAlgoId,
  VisualizerFrame,
} from '../lib/visualizerSteps';

interface VisualizerPageProps {
  initialAlgoId?: string | null;
}

const ALGO_OPTIONS: { id: VisualizerAlgoId; label: string; group: string }[] = [
  { id: 'linear-search', label: 'Linear Search', group: 'Searching' },
  { id: 'binary-search', label: 'Binary Search', group: 'Searching' },
  { id: 'bubble-sort', label: 'Bubble Sort', group: 'Sorting' },
  { id: 'insertion-sort', label: 'Insertion Sort', group: 'Sorting' },
  { id: 'selection-sort', label: 'Selection Sort', group: 'Sorting' },
  { id: 'merge-sort', label: 'Merge Sort', group: 'Sorting' },
  { id: 'quick-sort', label: 'Quick Sort', group: 'Sorting' },
  { id: 'heap-sort', label: 'Heap Sort', group: 'Sorting' },
  { id: 'stack', label: 'Stack (LIFO)', group: 'Linear Structures' },
  { id: 'queue', label: 'Queue (FIFO)', group: 'Linear Structures' },
  { id: 'tree-preorder', label: 'Tree Preorder', group: 'Trees' },
  { id: 'tree-inorder', label: 'Tree Inorder', group: 'Trees' },
  { id: 'tree-postorder', label: 'Tree Postorder', group: 'Trees' },
  { id: 'tree-level-order', label: 'Tree Level Order', group: 'Trees' },
  { id: 'bfs', label: 'Graph BFS', group: 'Graphs' },
  { id: 'dfs', label: 'Graph DFS', group: 'Graphs' },
];

const DEFAULT_NUMBERS = [34, 12, 48, 7, 25, 19, 41, 15];

export function VisualizerPage({ initialAlgoId }: VisualizerPageProps) {
  const validInitial = ALGO_OPTIONS.find((a) => a.id === initialAlgoId)?.id || 'bubble-sort';
  const [algo, setAlgo] = useState<VisualizerAlgoId>(validInitial);
  const [rawArray, setRawArray] = useState(DEFAULT_NUMBERS.join(', '));
  const [targetInput, setTargetInput] = useState('25');
  const [rawOps, setRawOps] = useState('A, B, C, pop, D, pop');
  const [bfsStart, setBfsStart] = useState('A');

  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(550);

  useEffect(() => {
    if (initialAlgoId && ALGO_OPTIONS.some((a) => a.id === initialAlgoId)) {
      setAlgo(initialAlgoId as VisualizerAlgoId);
      setStepIndex(0);
      setPlaying(false);
    }
  }, [initialAlgoId]);

  const validation = useMemo(() => {
    return validateNumberListInput(rawArray, 20);
  }, [rawArray]);

  const opsValidation = useMemo(() => {
    const tokens = rawOps.split(',').map((s) => s.trim()).filter(Boolean);
    if (tokens.length === 0) {
      return { ops: [] as string[], error: 'Enter at least one command (e.g., A, B, pop).', warning: null as string | null };
    }
    if (tokens.length > 16) {
      return {
        ops: tokens.slice(0, 16),
        error: null,
        warning: 'Command sequence capped at 16 operations.',
      };
    }
    return { ops: tokens, error: null, warning: null };
  }, [rawOps]);

  const frames: VisualizerFrame[] = useMemo(() => {
    const nums = validation.values.length > 0 ? validation.values : DEFAULT_NUMBERS;
    const target = Number.isFinite(Number(targetInput)) ? Number(targetInput) : 25;
    const ops = opsValidation.ops.length > 0 ? opsValidation.ops : ['A', 'B', 'pop'];

    switch (algo) {
      case 'linear-search':
        return generateLinearSearchFrames(nums, target);
      case 'binary-search':
        return generateBinarySearchFrames(nums, target);
      case 'bubble-sort':
        return generateBubbleSortFrames(nums);
      case 'insertion-sort':
        return generateInsertionSortFrames(nums);
      case 'selection-sort':
        return generateSelectionSortFrames(nums);
      case 'merge-sort':
        return generateMergeSortFrames(nums);
      case 'quick-sort':
        return generateQuickSortFrames(nums);
      case 'heap-sort':
        return generateHeapSortFrames(nums);
      case 'stack':
        return generateStackFrames(ops);
      case 'queue':
        return generateQueueFrames(
          ops.map((o) => (o.toLowerCase() === 'pop' ? 'dequeue' : o))
        );
      case 'bfs':
        return generateBfsFrames(bfsStart);
      case 'dfs':
        return generateDfsFrames(bfsStart);
      case 'tree-preorder':
        return generateTreeTraversalFrames('preorder');
      case 'tree-inorder':
        return generateTreeTraversalFrames('inorder');
      case 'tree-postorder':
        return generateTreeTraversalFrames('postorder');
      case 'tree-level-order':
        return generateTreeTraversalFrames('level');
      default:
        return generateBubbleSortFrames(nums);
    }
  }, [algo, validation.values, targetInput, opsValidation.ops, bfsStart]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') {
        setPlaying(false);
        setStepIndex((p) => Math.max(0, p - 1));
      } else if (e.key === 'ArrowRight') {
        setPlaying(false);
        setStepIndex((p) => Math.min(frames.length - 1, p + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [frames.length]);

  useEffect(() => {
    setStepIndex(0);
    setPlaying(false);
  }, [frames]);

  useEffect(() => {
    if (!playing) return;
    if (stepIndex >= frames.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, frames.length - 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [playing, stepIndex, frames.length, speedMs]);

  const frame = frames[Math.min(stepIndex, frames.length - 1)];
  const isSearch = algo === 'linear-search' || algo === 'binary-search';
  const isLinear = algo === 'stack' || algo === 'queue';
  const isGraph = algo === 'bfs' || algo === 'dfs';
  const isTree =
    algo === 'tree-preorder' ||
    algo === 'tree-inorder' ||
    algo === 'tree-postorder' ||
    algo === 'tree-level-order';

  return (
    <div className="space-y-6">
      <header className="space-y-1.5 max-w-2xl">
        <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
          Interactive trace · Every frame recorded from the real algorithm
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Algorithm Visualizer
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Step through searching, sorting, stack/queue operations, binary tree traversals, and graph BFS/DFS at your own pace.
        </p>
      </header>

      {/* Algorithm Selector */}
      <div className="flex flex-wrap gap-1.5">
        {ALGO_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setAlgo(opt.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              algo === opt.id
                ? 'bg-sky-700 dark:bg-sky-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Two-zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main visual stage */}
        <section className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-3">
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {ALGO_OPTIONS.find((o) => o.id === algo)?.label}
            </span>
            <span className="tabular-nums">
              Step {stepIndex + 1} / {frames.length}
            </span>
          </div>

          {/* Stage canvas */}
          <div className="min-h-[300px] flex flex-col justify-center">
            {frame.kind === 'array' && <ArrayStage frame={frame} />}
            {frame.kind === 'linear' && <LinearStage frame={frame} />}
            {frame.kind === 'graph' && <BfsStage frame={frame} />}
            {frame.kind === 'tree' && <TreeStage frame={frame} />}
          </div>

          {/* Step narrative */}
          <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-3 text-sm text-slate-800 dark:text-slate-200 font-medium">
            {frame.message}
          </div>

          {/* Dual-coded legend */}
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
            {frame.kind === 'array' && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-amber-500" aria-hidden="true" />
                  Comparing
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-rose-500" aria-hidden="true" />
                  Swap / Write
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-indigo-500" aria-hidden="true" />
                  Pivot
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-sm bg-emerald-600" aria-hidden="true" />
                  Sorted / Found
                </span>
              </>
            )}
            {(frame.kind === 'graph' || frame.kind === 'tree') && (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-amber-500" aria-hidden="true" />
                  Active node
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-sky-600" aria-hidden="true" />
                  {frame.frontierLabel ? `In ${frame.frontierLabel.toLowerCase()}` : 'In queue'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-emerald-600" aria-hidden="true" />
                  Visited
                </span>
              </>
            )}
          </div>
        </section>

        {/* Controls & Custom Input Deck */}
        <aside className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Playback controls
          </h2>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIndex((p) => Math.max(0, p - 1));
              }}
              disabled={stepIndex === 0}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
              aria-label="Previous step"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (stepIndex >= frames.length - 1) setStepIndex(0);
                setPlaying((p) => !p);
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors"
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              <span>{playing ? 'Pause' : stepIndex >= frames.length - 1 ? 'Replay' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIndex((p) => Math.min(frames.length - 1, p + 1));
              }}
              disabled={stepIndex >= frames.length - 1}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
              aria-label="Next step"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setStepIndex(0);
              }}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Reset visualization"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2">
            <label htmlFor="speed-slider" className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>Step interval</span>
              <span className="font-mono tabular-nums">{speedMs} ms</span>
            </label>
            <input
              id="speed-slider"
              type="range"
              min={150}
              max={1500}
              step={50}
              value={speedMs}
              onChange={(e) => setSpeedMs(Number(e.target.value))}
              className="w-full accent-sky-700 dark:accent-sky-500"
            />
          </div>

          {/* Step scrubber */}
          <div className="space-y-2">
            <label htmlFor="step-slider" className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
              <span>Timeline</span>
              <span className="font-mono tabular-nums">
                {stepIndex + 1} / {frames.length}
              </span>
            </label>
            <input
              id="step-slider"
              type="range"
              min={0}
              max={Math.max(0, frames.length - 1)}
              value={stepIndex}
              onChange={(e) => {
                setPlaying(false);
                setStepIndex(Number(e.target.value));
              }}
              className="w-full accent-sky-700 dark:accent-sky-500"
            />
          </div>

          {/* Custom input section */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Custom input
            </h3>

            {!isLinear && !isGraph && !isTree && (
              <>
                <div className="space-y-1">
                  <label htmlFor="viz-array" className="text-xs text-slate-500 dark:text-slate-400 block">
                    Numbers (comma-separated, max 20)
                  </label>
                  <input
                    id="viz-array"
                    type="text"
                    value={rawArray}
                    onChange={(e) => setRawArray(e.target.value)}
                    aria-invalid={Boolean(validation.error)}
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                  />
                  {validation.error && (
                    <p className="text-[11px] text-rose-700 dark:text-rose-400">
                      {validation.error} Showing default sample until fixed.
                    </p>
                  )}
                  {validation.warning && (
                    <p className="text-[11px] text-amber-700 dark:text-amber-400">
                      {validation.warning}
                    </p>
                  )}
                </div>
                {isSearch && (
                  <div className="space-y-1">
                    <label htmlFor="viz-target" className="text-xs text-slate-500 dark:text-slate-400 block">
                      Target value
                    </label>
                    <input
                      id="viz-target"
                      type="number"
                      value={targetInput}
                      onChange={(e) => setTargetInput(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                    />
                  </div>
                )}
              </>
            )}

            {isLinear && (
              <div className="space-y-1">
                <label htmlFor="viz-ops" className="text-xs text-slate-500 dark:text-slate-400 block">
                  Commands (values to push/enqueue, or &quot;{algo === 'stack' ? 'pop' : 'dequeue'}&quot;)
                </label>
                <input
                  id="viz-ops"
                  type="text"
                  value={rawOps}
                  onChange={(e) => setRawOps(e.target.value)}
                  aria-invalid={Boolean(opsValidation.error)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
                {opsValidation.error && (
                  <p className="text-[11px] text-rose-700 dark:text-rose-400">
                    {opsValidation.error}
                  </p>
                )}
                {opsValidation.warning && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-400">
                    {opsValidation.warning}
                  </p>
                )}
              </div>
            )}

            {isGraph && (
              <div className="space-y-1">
                <label htmlFor="viz-bfs-start" className="text-xs text-slate-500 dark:text-slate-400 block">
                  Start node
                </label>
                <select
                  id="viz-bfs-start"
                  value={bfsStart}
                  onChange={(e) => setBfsStart(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100"
                >
                  {DEFAULT_BFS_GRAPH.nodes.map((n) => (
                    <option key={n} value={n}>
                      Node {n}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {isTree && (
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Tracing a 7-node Binary Search Tree (root <span className="font-mono">10</span>). Switch traversal buttons above to compare Preorder, Inorder, Postorder, and Level Order sequences.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function ArrayStage({ frame }: { frame: ArrayFrame }) {
  const maxVal = Math.max(1, ...frame.array.map((v) => Math.abs(v)));
  const comparing = new Set(frame.comparing || []);
  const swapping = new Set(frame.swapping || []);
  const sorted = new Set(frame.sorted || []);

  return (
    <div className="w-full flex items-end justify-center gap-1.5 sm:gap-2.5 h-64 px-2 pt-6 pb-2">
      {frame.array.map((val, idx) => {
        const heightPct = Math.max(14, Math.round((Math.abs(val) / maxVal) * 100));
        const inRange =
          !frame.activeRange ||
          (idx >= frame.activeRange[0] && idx <= frame.activeRange[1]);

        let barColor = 'bg-sky-600 dark:bg-sky-500';
        if (frame.found === idx || sorted.has(idx)) {
          barColor = 'bg-emerald-600 dark:bg-emerald-500';
        } else if (swapping.has(idx)) {
          barColor = 'bg-rose-500';
        } else if (frame.pivot === idx) {
          barColor = 'bg-indigo-500';
        } else if (comparing.has(idx)) {
          barColor = 'bg-amber-500';
        } else if (!inRange) {
          barColor = 'bg-slate-300 dark:bg-slate-700';
        }

        return (
          <div key={idx} className="flex-1 max-w-[52px] flex flex-col items-center gap-1.5 h-full justify-end">
            <span className="text-[11px] font-mono tabular-nums text-slate-700 dark:text-slate-300">
              {val}
            </span>
            <div
              className={`w-full rounded-t-md transition-colors duration-150 ${barColor}`}
              style={{ height: `${heightPct}%` }}
            />
            <span className="text-[10px] font-mono tabular-nums text-slate-400">
              {idx}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function LinearStage({ frame }: { frame: LinearStructFrame }) {
  const isStack = frame.struct === 'stack';
  return (
    <div className="space-y-4">
      <div className="text-xs font-mono text-slate-500 dark:text-slate-400 text-center">
        Last operation: {frame.opLabel}
      </div>
      {frame.items.length === 0 ? (
        <div className="h-44 flex items-center justify-center border border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-400">
          {isStack ? 'Stack is empty' : 'Queue is empty'}
        </div>
      ) : isStack ? (
        <div className="flex flex-col-reverse items-center gap-2 min-h-[180px] justify-start">
          {frame.items.map((item, idx) => (
            <div
              key={`${item}-${idx}`}
              className={`w-48 py-2.5 px-4 rounded-lg border text-center font-mono text-sm font-medium transition-colors ${
                frame.highlightIndex === idx
                  ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200'
                  : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200'
              }`}
            >
              {item}
              {idx === frame.items.length - 1 && (
                <span className="ml-2 text-[10px] font-sans text-sky-700 dark:text-sky-400">
                  (top)
                </span>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-center gap-2 min-h-[140px]">
          <span className="text-xs text-slate-400 mr-1">Front →</span>
          {frame.items.map((item, idx) => (
            <div
              key={`${item}-${idx}`}
              className={`min-w-[64px] py-3 px-4 rounded-lg border text-center font-mono text-sm font-medium transition-colors ${
                frame.highlightIndex === idx
                  ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200'
                  : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200'
              }`}
            >
              {item}
            </div>
          ))}
          <span className="text-xs text-slate-400 ml-1">← Back</span>
        </div>
      )}
    </div>
  );
}

function BfsStage({ frame }: { frame: BfsFrame }) {
  const visitedSet = new Set(frame.visited);
  const queueSet = new Set(frame.queue);

  return (
    <div className="space-y-4">
      <div className="w-full overflow-x-auto">
        <svg viewBox="0 0 520 330" className="w-full max-w-[520px] mx-auto block" role="img" aria-label="BFS Graph Visualization">
          {/* Edges */}
          {frame.edges.map(([u, v]) => {
            const p1 = frame.positions[u];
            const p2 = frame.positions[v];
            const isExploring =
              frame.exploringEdge &&
              frame.exploringEdge[0] === u &&
              frame.exploringEdge[1] === v;
            return (
              <line
                key={`${u}-${v}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke={isExploring ? '#f59e0b' : '#94a3b8'}
                strokeWidth={isExploring ? 3.5 : 2}
              />
            );
          })}

          {/* Nodes */}
          {frame.nodes.map((node) => {
            const pos = frame.positions[node];
            let fill = '#f1f5f9';
            let stroke = '#64748b';
            let textFill = '#0f172a';
            if (frame.current === node) {
              fill = '#f59e0b';
              stroke = '#b45309';
              textFill = '#ffffff';
            } else if (queueSet.has(node)) {
              fill = '#0284c7';
              stroke = '#0369a1';
              textFill = '#ffffff';
            } else if (visitedSet.has(node)) {
              fill = '#059669';
              stroke = '#047857';
              textFill = '#ffffff';
            }
            return (
              <g key={node}>
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={22}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={2}
                />
                <text
                  x={pos.x}
                  y={pos.y + 5}
                  textAnchor="middle"
                  fill={textFill}
                  className="font-mono text-sm font-semibold"
                >
                  {node}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap justify-between gap-4 text-xs font-mono text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-3">
        <div>
          <span className="font-sans font-medium text-slate-900 dark:text-slate-100">
            {frame.frontierLabel || 'Queue'}:{' '}
          </span>
          [{frame.queue.join(', ')}]
        </div>
        <div>
          <span className="font-sans font-medium text-slate-900 dark:text-slate-100">Order: </span>
          {frame.order.length ? frame.order.join(' → ') : '—'}
        </div>
      </div>
    </div>
  );
}

function TreeStage({ frame }: { frame: TreeFrame }) {
  const visitedSet = new Set(frame.visited);
  const frontierSet = new Set(frame.frontier);

  return (
    <div className="space-y-4">
      <div className="w-full overflow-x-auto">
        <svg viewBox="0 0 520 300" className="w-full max-w-[520px] mx-auto block" role="img" aria-label="Binary Tree Traversal Visualization">
          {frame.edges.map(([u, v]) => {
            const p1 = frame.positions[u];
            const p2 = frame.positions[v];
            return (
              <line
                key={`${u}-${v}`}
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#94a3b8"
                strokeWidth={2}
              />
            );
          })}

          {frame.nodes.map((node) => {
            const pos = frame.positions[node];
            let fill = '#f1f5f9';
            let stroke = '#64748b';
            let textFill = '#0f172a';
            if (frame.current === node) {
              fill = '#f59e0b';
              stroke = '#b45309';
              textFill = '#ffffff';
            } else if (visitedSet.has(node)) {
              fill = '#059669';
              stroke = '#047857';
              textFill = '#ffffff';
            } else if (frontierSet.has(node)) {
              fill = '#0284c7';
              stroke = '#0369a1';
              textFill = '#ffffff';
            }
            return (
              <g key={node}>
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={22}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={2}
                />
                <text
                  x={pos.x}
                  y={pos.y + 5}
                  textAnchor="middle"
                  fill={textFill}
                  className="font-mono text-sm font-semibold"
                >
                  {node}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap justify-between gap-4 text-xs font-mono text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-3">
        <div>
          <span className="font-sans font-medium text-slate-900 dark:text-slate-100">
            {frame.frontierLabel}:{' '}
          </span>
          [{frame.frontier.join(', ')}]
        </div>
        <div>
          <span className="font-sans font-medium text-slate-900 dark:text-slate-100">Order: </span>
          {frame.order.length ? frame.order.join(' → ') : '—'}
        </div>
      </div>
    </div>
  );
}
