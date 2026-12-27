import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { ALL_CASE_STUDIES, CASE_STUDY_TRACKS } from '../src/data/caseStudies';

const BATCH_HARNESS = `
import json, sys, traceback

cases = json.loads(sys.stdin.read())
failures = []
passed_cases = 0
passed_tests = 0
total_tests = 0

for c in cases:
    ns = {}
    cid = c["id"]
    tests = c["tests"]
    total_tests += len(tests)
    try:
        exec(c["code"], ns)
    except Exception as e:
        failures.append(f"{cid} compile error: {e}")
        continue
    fn = ns.get(c["entryFunction"])
    if not callable(fn):
        failures.append(f"{cid} missing callable {c['entryFunction']}")
        continue
    case_ok = True
    for idx, tc in enumerate(tests):
        try:
            args = json.loads(tc["argsJson"])
            expected = json.loads(tc["expectedJson"])
        except Exception as e:
            failures.append(f"{cid} test {idx+1} bad JSON: {e} args={tc['argsJson']!r} exp={tc['expectedJson']!r}")
            case_ok = False
            continue
        try:
            actual = fn(*args)
            actual_norm = json.loads(json.dumps(actual))
            if actual_norm == expected:
                passed_tests += 1
            else:
                case_ok = False
                failures.append(f"{cid} ({c['title']}) test {idx+1}: exp={expected!r} got={actual_norm!r} args={args!r}")
        except Exception as e:
            case_ok = False
            failures.append(f"{cid} ({c['title']}) test {idx+1} runtime error: {e}")
    if case_ok:
        passed_cases += 1

print(json.dumps({
    "total_cases": len(cases),
    "passed_cases": passed_cases,
    "total_tests": total_tests,
    "passed_tests": passed_tests,
    "failures": failures,
}))
`;

// 1. Metadata & uniqueness checks
assert.equal(CASE_STUDY_TRACKS.length, 10, 'Expected exactly 10 tracks');
assert.equal(ALL_CASE_STUDIES.length, 200, `Expected 200 case studies, got ${ALL_CASE_STUDIES.length}`);

const ids = new Set<string>();
const orders = new Set<number>();
const trackCounts = new Map<string, number>();
for (const c of ALL_CASE_STUDIES) {
  assert.ok(!ids.has(c.id), `Duplicate id: ${c.id}`);
  assert.ok(!orders.has(c.order), `Duplicate order: ${c.order}`);
  ids.add(c.id);
  orders.add(c.order);
  trackCounts.set(c.trackId, (trackCounts.get(c.trackId) ?? 0) + 1);
  assert.ok(c.visibleTests.length >= 2, `${c.id} needs >= 2 visible tests`);
  assert.ok(c.extraTests.length >= 2, `${c.id} needs >= 2 hidden tests`);
}
for (let i = 1; i <= 200; i++) {
  assert.ok(orders.has(i), `Missing order ${i}`);
}
for (const t of CASE_STUDY_TRACKS) {
  assert.equal(trackCounts.get(t.id), 20, `Track ${t.id} should have 20 cases`);
}

// 2. Execute all 200 Python solutions & tests in one batch subprocess
const payload = ALL_CASE_STUDIES.map((c) => ({
  id: c.id,
  title: c.title,
  entryFunction: c.entryFunction,
  code: c.pythonCode,
  tests: [...c.visibleTests, ...c.extraTests].map((t) => ({
    argsJson: t.argsJson,
    expectedJson: t.expectedJson,
  })),
}));

const res = spawnSync('python3', ['-c', BATCH_HARNESS], {
  input: JSON.stringify(payload),
  encoding: 'utf8',
  timeout: 30000,
  maxBuffer: 10 * 1024 * 1024,
});

assert.equal(res.status, 0, `Python batch harness exited ${res.status}: ${res.stderr}`);
const summary = JSON.parse(res.stdout.trim()) as {
  total_cases: number;
  passed_cases: number;
  total_tests: number;
  passed_tests: number;
  failures: string[];
};

console.log(
  `Case Studies Verified: ${summary.passed_cases}/${summary.total_cases} cases, ${summary.passed_tests}/${summary.total_tests} tests passed.`
);
if (summary.failures.length > 0) {
  console.error('FAILURES:');
  for (const f of summary.failures) console.error(' -', f);
  process.exit(1);
}
console.log('ALL 200 ENGINEERING CASE STUDIES PASSED WITH 0 FAILURES.');
