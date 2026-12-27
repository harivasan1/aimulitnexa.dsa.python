import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { DSA_MODULES } from '../src/data/modules';
import { PROBLEM_EXTRAS } from '../src/data/problemExtras';
import { ACTIVE_CHALLENGES, ALL_CHALLENGES } from '../src/data/challenges';
import {
  generateDfsFrames,
  generateTreeTraversalFrames,
} from '../src/lib/visualizerSteps';

interface JudgeRunResult {
  verdict: 'Accepted' | 'Wrong Answer' | 'Runtime Error' | 'Time Limit Exceeded';
  passed: number;
  total: number;
  error: string;
}

const PY_HARNESS = `
import json, sys, traceback

payload = json.loads(sys.stdin.read())
code = payload["code"]
harness = payload.get("harnessSetup") or ""
entry = payload["entryFunction"]
tests = payload["tests"]

ns = {}
try:
    if harness:
        exec(harness, ns)
    exec(code, ns)
except Exception:
    print(json.dumps({"verdict": "Runtime Error", "passed": 0, "total": len(tests), "error": traceback.format_exc()}))
    sys.exit(0)

fn = ns.get(entry)
if not callable(fn):
    print(json.dumps({"verdict": "Runtime Error", "passed": 0, "total": len(tests), "error": f"Missing callable {entry}"}))
    sys.exit(0)

passed = 0
errors = []
for idx, tc in enumerate(tests):
    args = json.loads(tc["argsJson"])
    expected = json.loads(tc["expectedJson"])
    try:
        actual = fn(*args)
        actual_norm = json.loads(json.dumps(actual))
        if actual_norm == expected:
            passed += 1
        else:
            errors.append(f"Test {idx+1}: exp={expected!r} got={actual_norm!r}")
    except Exception as e:
        errors.append(f"Test {idx+1} error: {e}")

verdict = "Accepted" if passed == len(tests) else ("Runtime Error" if any("error:" in e for e in errors) else "Wrong Answer")
print(json.dumps({"verdict": verdict, "passed": passed, "total": len(tests), "error": "; ".join(errors[:3])}))
`;

function runPythonJudge(
  code: string,
  entryFunction: string,
  tests: { argsJson: string; expectedJson: string }[],
  harnessSetup?: string
): JudgeRunResult {
  const res = spawnSync('python3', ['-c', PY_HARNESS], {
    input: JSON.stringify({ code, entryFunction, tests, harnessSetup }),
    encoding: 'utf8',
    timeout: 15000,
  });
  assert.equal(res.status, 0, `Python harness exited ${res.status}: ${res.stderr}`);
  return JSON.parse(res.stdout.trim()) as JudgeRunResult;
}

function runPythonSnippet(code: string, label: string) {
  const res = spawnSync('python3', ['-c', code], {
    encoding: 'utf8',
    timeout: 10000,
  });
  assert.equal(res.status, 0, `Snippet "${label}" failed: ${res.stderr}`);
}

let failures = 0;
function check(label: string, fn: () => void) {
  try {
    fn();
    console.log(`PASS  ${label}`);
  } catch (err) {
    failures++;
    console.error(`FAIL  ${label}:`, err instanceof Error ? err.message : err);
  }
}

console.log('\n=== 1. DSA Modules Judge Suite ===');
let totalModuleTests = 0;
let passedModuleTests = 0;
for (const mod of DSA_MODULES) {
  const allTests = [...mod.problem.visibleTests, ...mod.problem.extraTests];
  totalModuleTests += allTests.length;
  check(`module:${mod.id} (${allTests.length} tests)`, () => {
    assert.ok(mod.problem.visibleTests.length >= 4, 'Expected >= 4 visible tests');
    assert.ok(mod.problem.extraTests.length >= 4, 'Expected >= 4 extra tests');
    const result = runPythonJudge(
      mod.problem.referenceSolution,
      mod.problem.entryFunction,
      allTests,
      mod.problem.harnessSetup
    );
    passedModuleTests += result.passed;
    assert.equal(result.verdict, 'Accepted', result.error);
    assert.equal(result.passed, allTests.length, result.error);
  });
  if (mod.realWorldStory) {
    check(`story:${mod.id}`, () => {
      runPythonSnippet(mod.realWorldStory!.pythonAnswer, `story:${mod.id}`);
    });
  }
}
console.log(`Modules summary: ${passedModuleTests}/${totalModuleTests} individual tests passed across ${DSA_MODULES.length} modules.`);

console.log('\n=== 2. Real-World Challenges Suite ===');
assert.equal(ALL_CHALLENGES.length, 13, 'Expected 13 total challenges listed');
assert.equal(ACTIVE_CHALLENGES.length, 13, 'Expected all 13 active challenges');
let totalChallengeTests = 0;
let passedChallengeTests = 0;
for (const ch of ACTIVE_CHALLENGES) {
  const allTests = [...ch.visibleTests, ...ch.extraTests];
  totalChallengeTests += allTests.length;
  check(`challenge:${ch.id} (${allTests.length} tests)`, () => {
    assert.ok(ch.visibleTests.length >= 2, 'Expected visible tests');
    assert.ok(ch.extraTests.length >= 2, 'Expected extra tests');
    const result = runPythonJudge(ch.pythonCode, ch.entryFunction, allTests);
    passedChallengeTests += result.passed;
    assert.equal(result.verdict, 'Accepted', result.error);
    assert.equal(result.passed, allTests.length, result.error);
  });
  check(`challenge-bench:${ch.id}`, () => {
    runPythonSnippet(`${ch.pythonCode}\n\n${ch.benchmarkSnippet}`, `challenge-bench:${ch.id}`);
  });
}
console.log(`Challenges summary: ${passedChallengeTests}/${totalChallengeTests} individual tests passed across ${ACTIVE_CHALLENGES.length} active challenges.`);

console.log('\n=== 3. Judge Negative / Error Handling Checks ===');
check('judge detects Wrong Answer', () => {
  const res = runPythonJudge(
    'def add_one(x):\n    return x + 2\n',
    'add_one',
    [{ argsJson: '[3]', expectedJson: '4' }]
  );
  assert.equal(res.verdict, 'Wrong Answer');
  assert.equal(res.passed, 0);
});
check('judge detects Runtime Error', () => {
  const res = runPythonJudge(
    'def boom(x):\n    return 1 / 0\n',
    'boom',
    [{ argsJson: '[1]', expectedJson: '1' }]
  );
  assert.equal(res.verdict, 'Runtime Error');
  assert.equal(res.passed, 0);
});
check('judge detects missing entryFunction', () => {
  const res = runPythonJudge(
    'def wrong_name(x):\n    return x\n',
    'expected_name',
    [{ argsJson: '[1]', expectedJson: '1' }]
  );
  assert.equal(res.verdict, 'Runtime Error');
});

console.log('\n=== 4. Visualizer Step-Recording Checks ===');
check('tree preorder order matches BST', () => {
  const frames = generateTreeTraversalFrames('preorder');
  assert.deepEqual(frames[frames.length - 1].order, ['10', '5', '2', '7', '15', '12', '20']);
});
check('tree inorder order is sorted BST', () => {
  const frames = generateTreeTraversalFrames('inorder');
  assert.deepEqual(frames[frames.length - 1].order, ['2', '5', '7', '10', '12', '15', '20']);
});
check('tree postorder order matches BST', () => {
  const frames = generateTreeTraversalFrames('postorder');
  assert.deepEqual(frames[frames.length - 1].order, ['2', '7', '5', '12', '20', '15', '10']);
});
check('tree level-order visits depth by depth', () => {
  const frames = generateTreeTraversalFrames('level');
  assert.deepEqual(frames[frames.length - 1].order, ['10', '5', '15', '2', '7', '12', '20']);
});
check('graph DFS visits all reachable nodes once', () => {
  const frames = generateDfsFrames('A');
  const order = frames[frames.length - 1].order;
  assert.equal(order.length, 7);
  assert.equal(new Set(order).size, 7);
  assert.equal(order[0], 'A');
});

console.log('\n=== 5. Progress Logic Unit Checks (Mirrored from progressStore.tsx) ===');
function computeNextStreak(lastActiveDate: string, currentStreak: number, today: string, yesterday: string): number {
  if (!lastActiveDate) return 1;
  if (lastActiveDate === today) return Math.max(1, currentStreak);
  if (lastActiveDate === yesterday) return Math.max(1, currentStreak + 1);
  return 1;
}
function mergeModuleProgress(
  cloud: { lessonCompleted: boolean; solved: boolean; attempts: number; accepted: number } | undefined,
  guest: { lessonCompleted: boolean; solved: boolean; attempts: number; accepted: number }
) {
  const attempts = Math.max(cloud?.attempts || 0, guest.attempts || 0);
  const accepted = Math.min(attempts, Math.max(cloud?.accepted || 0, guest.accepted || 0));
  return {
    lessonCompleted: Boolean(cloud?.lessonCompleted || guest.lessonCompleted),
    solved: Boolean(cloud?.solved || guest.solved),
    attempts,
    accepted,
  };
}

check('streak starts at 1 for new learner', () => {
  assert.equal(computeNextStreak('', 0, '2026-12-27', '2026-12-26'), 1);
});
check('streak stays same on same day', () => {
  assert.equal(computeNextStreak('2026-12-27', 5, '2026-12-27', '2026-12-26'), 5);
});
check('streak increments on consecutive day', () => {
  assert.equal(computeNextStreak('2026-12-26', 5, '2026-12-27', '2026-12-26'), 6);
});
check('streak resets after gap day', () => {
  assert.equal(computeNextStreak('2026-12-20', 9, '2026-12-27', '2026-12-26'), 1);
});
check('guest-cloud progress merge preserves completion, solved, and caps accepted <= attempts', () => {
  const merged = mergeModuleProgress(
    { lessonCompleted: false, solved: true, attempts: 3, accepted: 1 },
    { lessonCompleted: true, solved: false, attempts: 2, accepted: 5 }
  );
  assert.deepEqual(merged, { lessonCompleted: true, solved: true, attempts: 3, accepted: 3 });
});

console.log('\n=== 6. Firestore Rules Static Security Checks ===');
const rulesText = fs.readFileSync('firestore.rules', 'utf8');
check('firestore.rules denies everything by default', () => {
  assert.match(rulesText, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;/);
});
check('firestore.rules enforces owner check and email verification helper', () => {
  assert.match(rulesText, /function isOwner\(uid\)/);
  assert.match(rulesText, /function isVerifiedOwner\(uid\)/);
  assert.match(rulesText, /email_verified == true/);
});
check('firestore.rules validates document IDs, immutable createdAt, and hasOnly allowlists', () => {
  assert.match(rulesText, /function isValidId\(/);
  assert.match(rulesText, /keys\(\)\.hasOnly\(/);
  assert.match(rulesText, /request\.time/);
  assert.match(rulesText, /incoming\(\)\.createdAt == existing\(\)\.createdAt/);
});

console.log('\n=== 7. Problem Extras & Brute-Force vs Optimized Checks ===');
let bfChecked = 0;
for (const mod of DSA_MODULES) {
  const extra = PROBLEM_EXTRAS[mod.id];
  check(`extras:${mod.id}`, () => {
    assert.ok(extra, `Missing PROBLEM_EXTRAS entry for ${mod.id}`);
    assert.ok(extra.improvementSuggestions.length >= 1, 'Expected improvement suggestions');
    assert.ok(extra.followUpChallenges.length >= 1, 'Expected follow-up challenges');
  });
  if (extra?.bruteForce) {
    bfChecked++;
    check(`brute-vs-opt:${mod.id}`, () => {
      const comparePy = `
import copy, json
payload = json.loads(__import__('sys').stdin.read())
args = json.loads(payload['argsJson'])
entry = payload['entry']
ns_b = {}
exec(payload['brute'], ns_b)
ns_o = {}
exec(payload['opt'], ns_o)
out_b = json.loads(json.dumps(ns_b[entry](*copy.deepcopy(args))))
out_o = json.loads(json.dumps(ns_o[entry](*copy.deepcopy(args))))
assert out_b == out_o, f"Mismatch: brute={out_b!r} opt={out_o!r}"
`;
      const res = spawnSync('python3', ['-c', comparePy], {
        input: JSON.stringify({
          entry: mod.problem.entryFunction,
          brute: extra.bruteForce!.code,
          opt: mod.problem.referenceSolution,
          argsJson: extra.bruteForce!.benchmarkArgsJson,
        }),
        encoding: 'utf8',
        timeout: 15000,
      });
      assert.equal(res.status, 0, res.stderr || 'Compare failed');
    });
  }
}
console.log(`Extras summary: ${DSA_MODULES.length} modules covered, ${bfChecked} brute-force vs optimized pairs verified identical.`);

console.log(`\nTotal failures: ${failures}`);
process.exit(failures === 0 ? 0 : 1);
