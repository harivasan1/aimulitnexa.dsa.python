/* eslint-disable no-restricted-globals */
// Dedicated Web Worker for running Python via Pyodide off the main thread.
// Pinned stable version for reproducible browser execution.
const PYODIDE_VERSION = '0.27.5';
const PYODIDE_BASE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const MAX_OUTPUT_CHARS = 65536; // 64 KB output cap

let pyodide = null;
let initPromise = null;
let sandboxInstalled = false;

function truncateOutput(text) {
  if (typeof text !== 'string') return '';
  if (text.length <= MAX_OUTPUT_CHARS) return text;
  return text.slice(0, MAX_OUTPUT_CHARS) + '\n[Output truncated at 64 KB]';
}

function blockWorkerNetworkAPIs() {
  if (sandboxInstalled) return;
  sandboxInstalled = true;

  const blocked = () => {
    throw new Error('Network access is disabled in the browser practice sandbox.');
  };

  try {
    self.fetch = blocked;
  } catch (_) {}
  try {
    self.XMLHttpRequest = function BlockedXHR() {
      throw new Error('Network access is disabled in the browser practice sandbox.');
    };
  } catch (_) {}
  try {
    self.WebSocket = function BlockedWS() {
      throw new Error('Network access is disabled in the browser practice sandbox.');
    };
  } catch (_) {}
  try {
    self.EventSource = function BlockedES() {
      throw new Error('Network access is disabled in the browser practice sandbox.');
    };
  } catch (_) {}
  try {
    if (self.navigator && typeof self.navigator.sendBeacon === 'function') {
      self.navigator.sendBeacon = () => false;
    }
  } catch (_) {}
  try {
    self.importScripts = blocked;
  } catch (_) {}
}

async function ensurePyodide() {
  if (pyodide) return pyodide;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    self.postMessage({ type: 'status', message: `Loading Python runtime (Pyodide ${PYODIDE_VERSION})...` });
    importScripts(`${PYODIDE_BASE_URL}pyodide.js`);
    const instance = await self.loadPyodide({
      indexURL: PYODIDE_BASE_URL,
    });

    // Install Python-level network blocking inside stdlib modules
    await instance.runPythonAsync(`
import sys, types

def _blocked_network(*args, **kwargs):
    raise PermissionError("Network access is disabled in Practice Mode.")

for _mod_name in ("urllib.request", "http.client", "socket", "ftplib", "smtplib"):
    _m = types.ModuleType(_mod_name)
    _m.urlopen = _blocked_network
    _m.HTTPConnection = _blocked_network
    _m.HTTPSConnection = _blocked_network
    _m.socket = _blocked_network
    _m.create_connection = _blocked_network
    sys.modules[_mod_name] = _m
`);

    // Block worker JS network APIs after runtime assets are fetched
    blockWorkerNetworkAPIs();
    pyodide = instance;
    return pyodide;
  })();

  return initPromise;
}

self.onmessage = async (event) => {
  const msg = event.data || {};
  const { id, type } = msg;

  try {
    const py = await ensurePyodide();

    if (type === 'init') {
      const pyVer = String(
        await py.runPythonAsync('import sys; sys.version.split()[0]')
      ).trim();
      self.postMessage({ id, type: 'ready', version: PYODIDE_VERSION, pythonVersion: pyVer });
      return;
    }

    if (type === 'run') {
      const { code = '', stdinText = '' } = msg;
      py.globals.set('__user_code__', String(code));
      py.globals.set('__stdin_text__', String(stdinText));

      const raw = await py.runPythonAsync(`
import io, sys, time, traceback

_stdout = io.StringIO()
_stderr = io.StringIO()
_old_in, _old_out, _old_err = sys.stdin, sys.stdout, sys.stderr
sys.stdin = io.StringIO(__stdin_text__)
sys.stdout = _stdout
sys.stderr = _stderr

_ns = {"__name__": "__main__"}
_error = ""
_t0 = time.perf_counter()
try:
    exec(compile(__user_code__, "<playground>", "exec"), _ns)
except SystemExit as _se:
    if _se.code not in (None, 0):
        _error = f"SystemExit: {_se.code}"
except BaseException:
    _error = traceback.format_exc()
finally:
    _elapsed_ms = (time.perf_counter() - _t0) * 1000.0
    sys.stdin, sys.stdout, sys.stderr = _old_in, _old_out, _old_err

import json as _json
_json.dumps({
    "stdout": _stdout.getvalue(),
    "stderr": _stderr.getvalue(),
    "error": _error,
    "runtimeMs": _elapsed_ms
})
`);
      const parsed = JSON.parse(raw);
      self.postMessage({
        id,
        type: 'run_result',
        stdout: truncateOutput(parsed.stdout),
        stderr: truncateOutput(parsed.stderr),
        error: truncateOutput(parsed.error),
        runtimeMs: parsed.runtimeMs,
      });
      return;
    }

    if (type === 'judge') {
      const {
        code = '',
        entryFunction = '',
        harnessSetup = '',
        visibleTests = [],
        extraTests = [],
      } = msg;

      py.globals.set('__user_code__', String(code));
      py.globals.set('__entry_fn__', String(entryFunction));
      py.globals.set('__harness_setup__', String(harnessSetup || ''));
      py.globals.set('__visible_json__', JSON.stringify(visibleTests));
      py.globals.set('__extra_json__', JSON.stringify(extraTests));

      const raw = await py.runPythonAsync(`
import io, sys, time, json, traceback, math

def _values_equal(a, b):
    if isinstance(a, bool) or isinstance(b, bool):
        return isinstance(a, bool) and isinstance(b, bool) and a == b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        if isinstance(a, float) or isinstance(b, float):
            return math.isclose(float(a), float(b), rel_tol=1e-6, abs_tol=1e-6)
        return a == b
    if isinstance(a, list) and isinstance(b, list):
        return len(a) == len(b) and all(_values_equal(x, y) for x, y in zip(a, b))
    if isinstance(a, tuple) and isinstance(b, list):
        return len(a) == len(b) and all(_values_equal(x, y) for x, y in zip(a, b))
    if isinstance(a, dict) and isinstance(b, dict):
        return a.keys() == b.keys() and all(_values_equal(a[k], b[k]) for k in a)
    return a == b

def _run_suite():
    visible = json.loads(__visible_json__)
    extra = json.loads(__extra_json__)
    _old_out, _old_err = sys.stdout, sys.stderr
    _stdout_cap = io.StringIO()
    _stderr_cap = io.StringIO()
    sys.stdout = _stdout_cap
    sys.stderr = _stderr_cap

    ns = {"__name__": "__main__"}
    t_total_0 = time.perf_counter()
    compile_error = ""
    try:
        if __harness_setup__:
            exec(compile(__harness_setup__, "<harness>", "exec"), ns)
        exec(compile(__user_code__, "<solution>", "exec"), ns)
    except BaseException:
        compile_error = traceback.format_exc()
    finally:
        sys.stdout, sys.stderr = _old_out, _old_err

    if compile_error:
        total_ms = (time.perf_counter() - t_total_0) * 1000.0
        return {
            "verdict": "Runtime Error",
            "passed": 0,
            "total": len(visible) + len(extra),
            "runtimeMs": total_ms,
            "error": compile_error,
            "stdout": _stdout_cap.getvalue(),
            "visibleResults": [],
            "extraPassed": 0,
            "extraTotal": len(extra),
        }

    fn = ns.get(__entry_fn__)
    if not callable(fn):
        total_ms = (time.perf_counter() - t_total_0) * 1000.0
        return {
            "verdict": "Runtime Error",
            "passed": 0,
            "total": len(visible) + len(extra),
            "runtimeMs": total_ms,
            "error": f"Function '{__entry_fn__}' was not found or is not callable.",
            "stdout": _stdout_cap.getvalue(),
            "visibleResults": [],
            "extraPassed": 0,
            "extraTotal": len(extra),
        }

    visible_results = []
    passed_count = 0
    extra_passed = 0
    first_verdict = "Accepted"
    first_error = ""

    def run_one(tc, is_extra):
        nonlocal passed_count, extra_passed, first_verdict, first_error
        args = json.loads(tc["argsJson"])
        expected = json.loads(tc["expectedJson"])
        call_out = io.StringIO()
        call_err = io.StringIO()
        sys.stdout, sys.stderr = call_out, call_err
        t0 = time.perf_counter()
        err = ""
        actual = None
        ok = False
        try:
            # Copy mutable inputs defensively if needed
            actual = fn(*args)
            if isinstance(actual, tuple):
                actual_cmp = list(actual)
            else:
                actual_cmp = actual
            ok = _values_equal(actual_cmp, expected)
            if ok:
                passed_count += 1
                if is_extra:
                    extra_passed += 1
            else:
                if first_verdict == "Accepted":
                    first_verdict = "Wrong Answer"
        except BaseException:
            err = traceback.format_exc()
            first_verdict = "Runtime Error"
            if not first_error:
                first_error = err if not is_extra else "Runtime error occurred on a hidden extra test case."
        finally:
            dt = (time.perf_counter() - t0) * 1000.0
            sys.stdout, sys.stderr = _old_out, _old_err
            _stdout_cap.write(call_out.getvalue())
            _stderr_cap.write(call_err.getvalue())

        if not is_extra:
            try:
                actual_repr = json.dumps(actual)
            except TypeError:
                actual_repr = repr(actual)
            visible_results.append({
                "passed": ok,
                "actual": actual_repr,
                "expected": tc["expectedJson"],
                "inputDisplay": tc.get("inputDisplay", ""),
                "runtimeMs": round(dt, 3),
                "error": err,
            })

    for tc in visible:
        run_one(tc, False)
    for tc in extra:
        run_one(tc, True)

    total_ms = (time.perf_counter() - t_total_0) * 1000.0
    total_tests = len(visible) + len(extra)
    if passed_count == total_tests and first_verdict == "Accepted":
        verdict = "Accepted"
    elif first_verdict == "Runtime Error":
        verdict = "Runtime Error"
    else:
        verdict = "Wrong Answer"

    return {
        "verdict": verdict,
        "passed": passed_count,
        "total": total_tests,
        "runtimeMs": total_ms,
        "error": first_error,
        "stdout": _stdout_cap.getvalue(),
        "visibleResults": visible_results,
        "extraPassed": extra_passed,
        "extraTotal": len(extra),
    }

json.dumps(_run_suite())
`);
      const parsed = JSON.parse(raw);
      self.postMessage({
        id,
        type: 'judge_result',
        verdict: parsed.verdict,
        passed: parsed.passed,
        total: parsed.total,
        runtimeMs: parsed.runtimeMs,
        error: truncateOutput(parsed.error || ''),
        stdout: truncateOutput(parsed.stdout || ''),
        visibleResults: parsed.visibleResults || [],
        extraPassed: parsed.extraPassed || 0,
        extraTotal: parsed.extraTotal || 0,
      });
      return;
    }

    if (type === 'benchmark') {
      const { suite = 'sorting', algorithms = [], inputSizes = [100, 1000, 10000], repeats = 5 } = msg;
      py.globals.set('__bench_suite__', String(suite));
      py.globals.set('__bench_algos__', JSON.stringify(algorithms));
      py.globals.set('__bench_sizes__', JSON.stringify(inputSizes));
      py.globals.set('__bench_repeats__', Number(repeats) || 5);

      const raw = await py.runPythonAsync(`
import json, random, statistics, time, tracemalloc, sys

sys.setrecursionlimit(25000)

def bubble_sort(arr):
    a = arr[:]
    n = len(a)
    for i in range(n):
        swapped = False
        for j in range(0, n - i - 1):
            if a[j] > a[j + 1]:
                a[j], a[j + 1] = a[j + 1], a[j]
                swapped = True
        if not swapped:
            break
    return a

def insertion_sort(arr):
    a = arr[:]
    for i in range(1, len(a)):
        key = a[i]
        j = i - 1
        while j >= 0 and a[j] > key:
            a[j + 1] = a[j]
            j -= 1
        a[j + 1] = key
    return a

def merge_sort(arr):
    if len(arr) <= 1:
        return arr[:]
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    res = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            res.append(left[i]); i += 1
        else:
            res.append(right[j]); j += 1
    res.extend(left[i:])
    res.extend(right[j:])
    return res

def quick_sort(arr):
    a = arr[:]
    if len(a) <= 1:
        return a
    stack = [(0, len(a) - 1)]
    while stack:
        lo, hi = stack.pop()
        if lo >= hi:
            continue
        mid = (lo + hi) // 2
        pivot = a[mid]
        a[mid], a[hi] = a[hi], a[mid]
        i = lo
        for j in range(lo, hi):
            if a[j] <= pivot:
                a[i], a[j] = a[j], a[i]
                i += 1
        a[i], a[hi] = a[hi], a[i]
        if i - 1 - lo > hi - (i + 1):
            stack.append((lo, i - 1))
            stack.append((i + 1, hi))
        else:
            stack.append((i + 1, hi))
            stack.append((lo, i - 1))
    return a

def selection_sort(arr):
    a = arr[:]
    n = len(a)
    for i in range(n):
        min_idx = i
        for j in range(i + 1, n):
            if a[j] < a[min_idx]:
                min_idx = j
        if min_idx != i:
            a[i], a[min_idx] = a[min_idx], a[i]
    return a

def heap_sort(arr):
    a = arr[:]
    n = len(a)

    def sift_down(size, root):
        while True:
            largest = root
            left = 2 * root + 1
            right = 2 * root + 2
            if left < size and a[left] > a[largest]:
                largest = left
            if right < size and a[right] > a[largest]:
                largest = right
            if largest == root:
                break
            a[root], a[largest] = a[largest], a[root]
            root = largest

    for i in range(n // 2 - 1, -1, -1):
        sift_down(n, i)
    for end in range(n - 1, 0, -1):
        a[0], a[end] = a[end], a[0]
        sift_down(end, 0)
    return a

def linear_search(arr, target):
    for i, v in enumerate(arr):
        if v == target:
            return i
    return -1

def binary_search(arr, target):
    lo, hi = 0, len(arr) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if arr[mid] == target:
            return mid
        elif arr[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

def _run_bench():
    suite = __bench_suite__
    algos = json.loads(__bench_algos__)
    sizes = json.loads(__bench_sizes__)
    repeats = max(3, min(11, int(__bench_repeats__)))
    results = []

    for size in sizes:
        rng = random.Random(42 + size)
        if suite == "sorting":
            base_data = [rng.randint(-100000, 100000) for _ in range(size)]
            for algo in algos:
                if algo in ("bubble_sort", "insertion_sort", "selection_sort") and size >= 10000:
                    results.append({
                        "algorithm": algo,
                        "size": size,
                        "medianMs": None,
                        "peakBytes": None,
                        "skipped": True,
                        "skipReason": "Skipped O(n²) sort at n=10,000 to keep browser responsive.",
                        "repeats": 0,
                    })
                    continue

                fn = {
                    "bubble_sort": bubble_sort,
                    "insertion_sort": insertion_sort,
                    "selection_sort": selection_sort,
                    "merge_sort": merge_sort,
                    "quick_sort": quick_sort,
                    "heap_sort": heap_sort,
                }.get(algo)
                if not fn:
                    continue

                # Warmup with a fresh copy
                fn(base_data[:min(size, 64)])
                times = []
                for _ in range(repeats):
                    sample = base_data[:]
                    t0 = time.perf_counter()
                    fn(sample)
                    times.append((time.perf_counter() - t0) * 1000.0)

                # Separate tracemalloc pass so tracing overhead does not distort runtime
                mem_sample = base_data[:]
                tracemalloc.start()
                fn(mem_sample)
                _, peak = tracemalloc.get_traced_memory()
                tracemalloc.stop()

                results.append({
                    "algorithm": algo,
                    "size": size,
                    "medianMs": round(statistics.median(times), 4),
                    "peakBytes": int(peak),
                    "skipped": False,
                    "skipReason": "",
                    "repeats": repeats,
                })
        elif suite == "searching":
            sorted_data = list(range(size))
            target = size - 1  # Worst-case target for linear search
            for algo in algos:
                fn = {
                    "linear_search": linear_search,
                    "binary_search": binary_search,
                }.get(algo)
                if not fn:
                    continue
                times = []
                loops = 50 if algo == "binary_search" else 1
                for _ in range(repeats):
                    t0 = time.perf_counter()
                    for __ in range(loops):
                        fn(sorted_data, target)
                    times.append(((time.perf_counter() - t0) * 1000.0) / loops)

                tracemalloc.start()
                fn(sorted_data, target)
                _, peak = tracemalloc.get_traced_memory()
                tracemalloc.stop()

                results.append({
                    "algorithm": algo,
                    "size": size,
                    "medianMs": round(statistics.median(times), 5),
                    "peakBytes": int(peak),
                    "skipped": False,
                    "skipReason": "",
                    "repeats": repeats,
                })
    return {
        "pythonVersion": sys.version.split()[0],
        "results": results,
    }

json.dumps(_run_bench())
`);
      const parsed = JSON.parse(raw);
      self.postMessage({
        id,
        type: 'benchmark_result',
        pythonVersion: parsed.pythonVersion,
        results: parsed.results,
      });
      return;
    }

    if (type === 'compare') {
      const {
        bruteCode = '',
        optCode = '',
        entryFunction = '',
        argsJson = '[]',
        repeats = 5,
      } = msg;
      py.globals.set('__cmp_brute__', String(bruteCode));
      py.globals.set('__cmp_opt__', String(optCode));
      py.globals.set('__cmp_entry__', String(entryFunction));
      py.globals.set('__cmp_args__', String(argsJson));
      py.globals.set('__cmp_repeats__', Number(repeats) || 5);

      const raw = await py.runPythonAsync(`
import copy, json, statistics, time, tracemalloc

def _bench_fn(code, entry, base_args, repeats):
    ns = {"__name__": "__main__"}
    exec(compile(code, "<compare>", "exec"), ns)
    fn = ns.get(entry)
    if not callable(fn):
        raise ValueError(f"Missing callable '{entry}'")
    # Warmup
    out = fn(*copy.deepcopy(base_args))
    times = []
    for _ in range(repeats):
        a = copy.deepcopy(base_args)
        t0 = time.perf_counter()
        fn(*a)
        times.append((time.perf_counter() - t0) * 1000.0)
    a_mem = copy.deepcopy(base_args)
    tracemalloc.start()
    fn(*a_mem)
    _, peak = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    return {
        "medianMs": round(statistics.median(times), 4),
        "peakBytes": int(peak),
        "resultMatchPreview": json.dumps(out)[:120],
    }

def _run_compare():
    base_args = json.loads(__cmp_args__)
    reps = max(3, min(9, int(__cmp_repeats__)))
    brute = _bench_fn(__cmp_brute__, __cmp_entry__, base_args, reps)
    opt = _bench_fn(__cmp_opt__, __cmp_entry__, base_args, reps)
    return {
        "brute": brute,
        "optimized": opt,
        "outputsMatch": brute["resultMatchPreview"] == opt["resultMatchPreview"],
        "repeats": reps,
    }

json.dumps(_run_compare())
`);
      const parsed = JSON.parse(raw);
      self.postMessage({ id, type: 'compare_result', ...parsed });
      return;
    }

    self.postMessage({ id, type: 'error', error: `Unknown worker message type: ${type}` });
  } catch (err) {
    self.postMessage({
      id,
      type: 'error',
      error: err && err.message ? err.message : String(err),
    });
  }
};
