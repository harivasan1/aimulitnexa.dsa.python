import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Play, AlertCircle, Square } from 'lucide-react';
import { pyodideClient } from '../lib/pyodideClient';
import { useProgress } from '../lib/progressStore';
import { BenchmarkEntry } from '../types/dsa';

const ALGO_META: Record<string, { label: string; complexity: string; color: string }> = {
  bubble_sort: { label: 'Bubble Sort', complexity: 'O(n²)', color: '#e11d48' },
  insertion_sort: { label: 'Insertion Sort', complexity: 'O(n²)', color: '#f59e0b' },
  selection_sort: { label: 'Selection Sort', complexity: 'O(n²)', color: '#8b5cf6' },
  merge_sort: { label: 'Merge Sort', complexity: 'O(n log n)', color: '#0284c7' },
  quick_sort: { label: 'Quick Sort', complexity: 'O(n log n) avg', color: '#059669' },
  heap_sort: { label: 'Heap Sort', complexity: 'O(n log n)', color: '#0d9488' },
  linear_search: { label: 'Linear Search', complexity: 'O(n)', color: '#e11d48' },
  binary_search: { label: 'Binary Search', complexity: 'O(log n)', color: '#0284c7' },
};

const INPUT_SIZES = [100, 1000, 10000];

export function BenchmarkLabPage() {
  const { saveBenchmark, isGuest } = useProgress();
  const [suite, setSuite] = useState<'sorting' | 'searching'>('sorting');
  const [repeats, setRepeats] = useState(5);
  const [running, setRunning] = useState(false);
  const [workerStatus, setWorkerStatus] = useState('');
  const [results, setResults] = useState<BenchmarkEntry[] | null>(null);
  const [pythonVersion, setPythonVersion] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    return pyodideClient.onStatus(setWorkerStatus);
  }, []);

  const selectedAlgos =
    suite === 'sorting'
      ? ['bubble_sort', 'insertion_sort', 'selection_sort', 'merge_sort', 'quick_sort', 'heap_sort']
      : ['linear_search', 'binary_search'];

  const handleCancel = () => {
    pyodideClient.cancelActive();
    setRunning(false);
    setErrorMsg('Benchmark cancelled. Python worker was terminated and restarted.');
  };

  const handleRun = async () => {
    setRunning(true);
    setErrorMsg('');
    setSavedNotice('');
    try {
      const res = await pyodideClient.runBenchmark({
        suite,
        algorithms: selectedAlgos,
        inputSizes: INPUT_SIZES,
        repeats,
        timeoutMs: 30000,
      });
      if (res.cancelled) {
        setErrorMsg('Benchmark cancelled. Python worker was restarted.');
        return;
      }
      if (res.timedOut) {
        setErrorMsg('Benchmark timed out and the worker was restarted. Try fewer repeats.');
        return;
      }
      setResults(res.results);
      setPythonVersion(res.pythonVersion);

      await saveBenchmark({
        algorithms: selectedAlgos,
        inputSizes: INPUT_SIZES,
        results: res.results,
      });
      setSavedNotice(isGuest ? 'Saved locally in browser.' : 'Saved to your Firestore account.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Benchmark failed.');
    } finally {
      setRunning(false);
    }
  };

  // Build chart data grouped by input size
  const chartData = INPUT_SIZES.map((size) => {
    const row: Record<string, string | number> = { size: `n = ${size.toLocaleString()}` };
    if (results) {
      for (const r of results) {
        if (r.size === size && !r.skipped && r.medianMs !== null) {
          row[ALGO_META[r.algorithm]?.label || r.algorithm] = Number(r.medianMs.toFixed(4));
        }
      }
    }
    return row;
  });

  return (
    <div className="space-y-8">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Empirical measurement · time.perf_counter() median + tracemalloc
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Benchmark Lab
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Compare algorithms on identical seeded Python inputs at sizes 100, 1,000, and 10,000. Memory reports Python-traced allocations only.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {running && (
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors whitespace-nowrap"
            >
              <Square className="w-3.5 h-3.5" />
              <span>Cancel</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleRun()}
            disabled={running}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors disabled:opacity-60 whitespace-nowrap"
          >
            <Play className="w-4 h-4" />
            <span>{running ? 'Running benchmark...' : 'Run benchmark'}</span>
          </button>
        </div>
      </header>

      {/* Suite selector & repeats */}
      <div className="flex flex-wrap items-center gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          <button
            type="button"
            onClick={() => {
              setSuite('sorting');
              setResults(null);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              suite === 'sorting'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Sorting (6 algorithms)
          </button>
          <button
            type="button"
            onClick={() => {
              setSuite('searching');
              setResults(null);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              suite === 'searching'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Searching (2 algorithms)
          </button>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span>Repeats per size:</span>
          <select
            value={repeats}
            onChange={(e) => setRepeats(Number(e.target.value))}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 text-xs font-mono text-slate-900 dark:text-slate-100"
          >
            <option value={3}>3</option>
            <option value={5}>5</option>
            <option value={7}>7</option>
          </select>
        </label>

        {suite === 'sorting' && (
          <span className="text-xs text-amber-700 dark:text-amber-400 inline-flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            O(n²) sorts are skipped at n = 10,000 to keep the browser responsive.
          </span>
        )}
      </div>

      {workerStatus && (
        <div className="text-xs text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 rounded-lg px-4 py-2.5">
          {workerStatus}
        </div>
      )}

      {errorMsg && (
        <div className="text-xs text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-lg px-4 py-3">
          {errorMsg}
        </div>
      )}

      {!results && !running && (
        <div className="bg-white dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-10 text-center space-y-2">
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            No measurements yet
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click Run benchmark to execute real Python code inside the Pyodide Web Worker and plot the median timings.
          </p>
        </div>
      )}

      {results && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Python {pythonVersion || '3.12 (Pyodide 0.27.5)'} · Median of {repeats} runs per size
            </span>
            {savedNotice && (
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                {savedNotice}
              </span>
            )}
          </div>

          {/* Chart */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100 mb-4">
              Median runtime (ms) — lower is faster
            </h2>
            <div className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" strokeOpacity={0.35} />
                  <XAxis dataKey="size" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} unit=" ms" />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  {selectedAlgos.map((algoId) => {
                    const meta = ALGO_META[algoId];
                    return (
                      <Bar
                        key={algoId}
                        dataKey={meta.label}
                        fill={meta.color}
                        radius={[4, 4, 0, 0]}
                      />
                    );
                  })}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Measured table beside theoretical complexity */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-3 px-4 font-medium">Algorithm</th>
                  <th className="py-3 px-4 font-medium">Theoretical</th>
                  <th className="py-3 px-4 font-medium text-right">Size (n)</th>
                  <th className="py-3 px-4 font-medium text-right">Median (ms)</th>
                  <th className="py-3 px-4 font-medium text-right">Python-traced allocations</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {results.map((r, i) => {
                  const meta = ALGO_META[r.algorithm];
                  return (
                    <tr key={`${r.algorithm}-${r.size}-${i}`}>
                      <td className="py-2.5 px-4 font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {meta ? meta.label : r.algorithm}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {meta ? meta.complexity : '—'}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right tabular-nums text-slate-700 dark:text-slate-300">
                        {r.size.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right tabular-nums text-slate-900 dark:text-slate-100">
                        {r.skipped
                          ? 'Skipped'
                          : r.medianMs !== null
                            ? r.medianMs.toFixed(4)
                            : '—'}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-right tabular-nums text-slate-600 dark:text-slate-400">
                        {r.skipped
                          ? r.skipReason || 'Too slow'
                          : r.peakBytes !== null
                            ? `${(r.peakBytes / 1024).toFixed(1)} KB`
                            : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Required caveat note */}
      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
        Note: Measured runtime and Python-traced allocations depend on your device hardware, browser JavaScript/WebAssembly engine, background tabs, and the pinned Python/Pyodide version.
      </p>
    </div>
  );
}
