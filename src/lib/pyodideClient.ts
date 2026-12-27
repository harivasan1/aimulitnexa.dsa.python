import { JudgeTestCase, Verdict, BenchmarkEntry } from '../types/dsa';

export interface RunResult {
  stdout: string;
  stderr: string;
  error: string;
  runtimeMs: number;
  timedOut?: boolean;
}

export interface VisibleTestResult {
  passed: boolean;
  actual: string;
  expected: string;
  inputDisplay: string;
  runtimeMs: number;
  error: string;
}

export interface JudgeResult {
  verdict: Verdict;
  passed: number;
  total: number;
  runtimeMs: number;
  error: string;
  stdout: string;
  visibleResults: VisibleTestResult[];
  extraPassed: number;
  extraTotal: number;
}

export interface BenchmarkRunResult {
  pythonVersion: string;
  results: BenchmarkEntry[];
  timedOut?: boolean;
  cancelled?: boolean;
}

export interface CompareResult {
  brute: { medianMs: number; peakBytes: number; resultMatchPreview: string };
  optimized: { medianMs: number; peakBytes: number; resultMatchPreview: string };
  outputsMatch: boolean;
  repeats: number;
}

type StatusCallback = (message: string) => void;

class PyodideWorkerManager {
  private worker: Worker | null = null;
  private ready = false;
  private pythonVersion = '3.12 (Pyodide 0.27.5)';
  private counter = 0;
  private statusListeners = new Set<StatusCallback>();
  private pending = new Map<
    number,
    {
      resolve: (val: unknown) => void;
      reject: (err: Error) => void;
      timeoutId: number;
    }
  >();

  onStatus(cb: StatusCallback): () => void {
    this.statusListeners.add(cb);
    return () => this.statusListeners.delete(cb);
  }

  private emitStatus(msg: string) {
    this.statusListeners.forEach((cb) => cb(msg));
  }

  private getWorker(): Worker {
    if (this.worker) return this.worker;
    const worker = new Worker('/pyodide-worker.js');
    worker.onmessage = (event) => {
      const data = event.data || {};
      if (data.type === 'status') {
        this.emitStatus(data.message || 'Loading Python runtime...');
        return;
      }
      if (data.type === 'ready') {
        this.ready = true;
        if (typeof data.pythonVersion === 'string' && data.pythonVersion) {
          this.pythonVersion = `${data.pythonVersion} (Pyodide ${data.version || '0.27.5'})`;
        }
        this.emitStatus('');
      }
      const entry = this.pending.get(data.id);
      if (!entry) return;
      window.clearTimeout(entry.timeoutId);
      this.pending.delete(data.id);

      if (data.type === 'error') {
        entry.reject(new Error(data.error || 'Worker execution error.'));
      } else {
        entry.resolve(data);
      }
    };
    worker.onerror = (err) => {
      this.emitStatus('');
      this.pending.forEach((entry) => {
        window.clearTimeout(entry.timeoutId);
        entry.reject(new Error(err.message || 'Python worker crashed.'));
      });
      this.pending.clear();
      this.resetWorker();
    };
    this.worker = worker;
    return worker;
  }

  resetWorker() {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.ready = false;
  }

  cancelActive() {
    this.emitStatus('');
    this.pending.forEach((entry) => {
      window.clearTimeout(entry.timeoutId);
      entry.reject(new Error('CANCELLED'));
    });
    this.pending.clear();
    this.resetWorker();
    // Pre-start a clean idle worker in background
    this.getWorker();
  }

  private request<T>(payload: Record<string, unknown>, timeoutMs: number): Promise<T> {
    const worker = this.getWorker();
    const id = ++this.counter;

    return new Promise<T>((resolve, reject) => {
      const timeoutId = window.setTimeout(() => {
        this.pending.delete(id);
        this.resetWorker();
        // Start a fresh idle worker immediately
        this.getWorker();
        reject(new Error('TIMEOUT'));
      }, timeoutMs);

      this.pending.set(id, {
        resolve: resolve as (val: unknown) => void,
        reject,
        timeoutId,
      });
      worker.postMessage({ ...payload, id });
    });
  }

  getRuntimeLabel(): string {
    return `Python ${this.pythonVersion}`;
  }

  async ensureLoaded(): Promise<string> {
    if (this.ready) return this.pythonVersion;
    const res = await this.request<{ version: string; pythonVersion?: string }>({ type: 'init' }, 45000);
    this.ready = true;
    if (res.pythonVersion) {
      this.pythonVersion = `${res.pythonVersion} (Pyodide ${res.version || '0.27.5'})`;
    }
    return this.pythonVersion;
  }

  async runCode(code: string, stdinText = '', timeoutMs = 4000): Promise<RunResult> {
    // Give extra initial load budget if Pyodide hasn't downloaded yet
    if (!this.ready) {
      await this.ensureLoaded();
    }
    try {
      const res = await this.request<RunResult>(
        { type: 'run', code, stdinText },
        timeoutMs
      );
      return res;
    } catch (err) {
      if (err instanceof Error && err.message === 'TIMEOUT') {
        return {
          stdout: '',
          stderr: '',
          error: `Time Limit Exceeded (${(timeoutMs / 1000).toFixed(1)}s). Execution was terminated and the Python worker was restarted.`,
          runtimeMs: timeoutMs,
          timedOut: true,
        };
      }
      throw err;
    }
  }

  async judgeSolution(params: {
    code: string;
    entryFunction: string;
    harnessSetup?: string;
    visibleTests: JudgeTestCase[];
    extraTests: JudgeTestCase[];
    timeoutMs?: number;
  }): Promise<JudgeResult> {
    const timeoutMs = params.timeoutMs ?? 4000;
    if (!this.ready) {
      await this.ensureLoaded();
    }
    try {
      return await this.request<JudgeResult>(
        {
          type: 'judge',
          code: params.code,
          entryFunction: params.entryFunction,
          harnessSetup: params.harnessSetup || '',
          visibleTests: params.visibleTests,
          extraTests: params.extraTests,
        },
        timeoutMs
      );
    } catch (err) {
      if (err instanceof Error && err.message === 'TIMEOUT') {
        const total = params.visibleTests.length + params.extraTests.length;
        return {
          verdict: 'Time Limit Exceeded',
          passed: 0,
          total,
          runtimeMs: timeoutMs,
          error: `Time Limit Exceeded (${(timeoutMs / 1000).toFixed(1)}s). The worker was terminated and restarted.`,
          stdout: '',
          visibleResults: [],
          extraPassed: 0,
          extraTotal: params.extraTests.length,
        };
      }
      throw err;
    }
  }

  async runBenchmark(params: {
    suite: 'sorting' | 'searching';
    algorithms: string[];
    inputSizes: number[];
    repeats?: number;
    timeoutMs?: number;
  }): Promise<BenchmarkRunResult> {
    const timeoutMs = params.timeoutMs ?? 20000;
    if (!this.ready) {
      await this.ensureLoaded();
    }
    try {
      return await this.request<BenchmarkRunResult>(
        {
          type: 'benchmark',
          suite: params.suite,
          algorithms: params.algorithms,
          inputSizes: params.inputSizes,
          repeats: params.repeats ?? 5,
        },
        timeoutMs
      );
    } catch (err) {
      if (err instanceof Error && err.message === 'CANCELLED') {
        return {
          pythonVersion: '0.27.5',
          results: [],
          cancelled: true,
        };
      }
      if (err instanceof Error && err.message === 'TIMEOUT') {
        return {
          pythonVersion: '0.27.5',
          results: [],
          timedOut: true,
        };
      }
      throw err;
    }
  }
  async compareSolutions(params: {
    bruteCode: string;
    optCode: string;
    entryFunction: string;
    argsJson: string;
    repeats?: number;
    timeoutMs?: number;
  }): Promise<CompareResult> {
    const timeoutMs = params.timeoutMs ?? 12000;
    if (!this.ready) {
      await this.ensureLoaded();
    }
    return this.request<CompareResult>(
      {
        type: 'compare',
        bruteCode: params.bruteCode,
        optCode: params.optCode,
        entryFunction: params.entryFunction,
        argsJson: params.argsJson,
        repeats: params.repeats ?? 5,
      },
      timeoutMs
    );
  }
}

export const pyodideClient = new PyodideWorkerManager();
