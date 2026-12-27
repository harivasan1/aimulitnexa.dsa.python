import { useEffect, useState } from 'react';
import { Play, RotateCcw, Terminal } from 'lucide-react';
import { CodeEditor } from '../components/CodeEditor';
import { pyodideClient, RunResult } from '../lib/pyodideClient';
import { DSA_MODULES } from '../data/modules';

const DEFAULT_CODE = `# Welcome to aimultinexa.dsa.learn Code Playground
# Runs real Python in your browser using Pyodide inside a Web Worker.

def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

numbers = [2, 5, 8, 12, 16, 23, 38, 56]
target = 23
print("Array:", numbers)
print(f"Found {target} at index:", binary_search(numbers, target))
`;

interface PlaygroundPageProps {
  initialCode?: string | null;
}

export function PlaygroundPage({ initialCode }: PlaygroundPageProps) {
  const [code, setCode] = useState(initialCode || DEFAULT_CODE);
  const [stdinText, setStdinText] = useState('');
  const [running, setRunning] = useState(false);
  const [workerStatus, setWorkerStatus] = useState('');
  const [result, setResult] = useState<RunResult | null>(null);
  const [runtimeErr, setRuntimeErr] = useState('');
  const [runtimeLabel, setRuntimeLabel] = useState(() => pyodideClient.getRuntimeLabel());

  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
      setResult(null);
      setRuntimeErr('');
    }
  }, [initialCode]);

  useEffect(() => {
    return pyodideClient.onStatus(setWorkerStatus);
  }, []);

  const handleRun = async () => {
    setRunning(true);
    setRuntimeErr('');
    try {
      const res = await pyodideClient.runCode(code, stdinText, 4000);
      setRuntimeLabel(pyodideClient.getRuntimeLabel());
      setResult(res);
    } catch (err) {
      setRuntimeErr(err instanceof Error ? err.message : 'Failed to execute Python code.');
    } finally {
      setRunning(false);
    }
  };

  const handleLoadExample = (moduleId: string) => {
    const mod = DSA_MODULES.find((m) => m.id === moduleId);
    if (!mod) return;
    setCode(`${mod.pythonImplementation}\n\n# Quick check\n# print(...)`);
    setResult(null);
    setRuntimeErr('');
  };

  const handleReset = () => {
    setCode(DEFAULT_CODE);
    setStdinText('');
    setResult(null);
    setRuntimeErr('');
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
            Practice mode: runs in your browser · {runtimeLabel} · Network disabled
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Code Playground
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Experiment freely with Python algorithms off the main thread. Execution stops automatically after 4 seconds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <select
            aria-label="Load algorithm snippet"
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) handleLoadExample(e.target.value);
            }}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
          >
            <option value="" disabled>
              Load snippet...
            </option>
            {DSA_MODULES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={() => void handleRun()}
            disabled={running}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors disabled:opacity-60"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{running ? 'Running...' : 'Run Python'}</span>
          </button>
        </div>
      </header>

      {workerStatus && (
        <div className="text-xs text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 rounded-lg px-4 py-2.5">
          {workerStatus}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        <div className="xl:col-span-3 space-y-2">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            playground.py
          </div>
          <CodeEditor value={code} onChange={setCode} height="430px" />
        </div>

        <div className="xl:col-span-2 flex flex-col gap-4">
          <div className="space-y-2">
            <label
              htmlFor="custom-stdin"
              className="text-xs font-medium text-slate-500 dark:text-slate-400 block"
            >
              Custom input (stdin)
            </label>
            <textarea
              id="custom-stdin"
              value={stdinText}
              onChange={(e) => setStdinText(e.target.value)}
              rows={4}
              placeholder="Lines passed to input() or sys.stdin..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-mono text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />
          </div>

          <div className="flex-1 bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3 min-h-[260px]">
            <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-2">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <Terminal className="w-3.5 h-3.5" />
                Output &amp; errors
              </span>
              {result && (
                <span className="tabular-nums">
                  {result.timedOut ? 'Timed out' : `${result.runtimeMs.toFixed(1)} ms`}
                </span>
              )}
            </div>

            {runtimeErr && (
              <pre className="text-xs font-mono text-rose-400 whitespace-pre-wrap break-words">
                {runtimeErr}
              </pre>
            )}

            {!result && !runtimeErr && (
              <p className="text-xs text-slate-500">
                Click Run Python to execute your script in the browser sandbox. Output is capped at 64 KB.
              </p>
            )}

            {result && (
              <div className="space-y-3 overflow-y-auto max-h-[320px]">
                {result.stdout && (
                  <pre className="text-xs font-mono text-emerald-300 whitespace-pre-wrap break-words">
                    {result.stdout}
                  </pre>
                )}
                {result.stderr && (
                  <pre className="text-xs font-mono text-amber-300 whitespace-pre-wrap break-words">
                    {result.stderr}
                  </pre>
                )}
                {result.error && (
                  <pre className="text-xs font-mono text-rose-400 whitespace-pre-wrap break-words">
                    {result.error}
                  </pre>
                )}
                {!result.stdout && !result.stderr && !result.error && (
                  <p className="text-xs text-slate-400">Program finished with no output.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
