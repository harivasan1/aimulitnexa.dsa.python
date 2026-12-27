import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Play,
  RotateCcw,
  Send,
  XCircle,
  AlertTriangle,
  Clock,
  BookOpen,
  Search,
  Gauge,
  Lock,
} from 'lucide-react';
import { DSA_CATEGORIES } from '../data/categories';
import { DSA_MODULES, getModuleById } from '../data/modules';
import { PROBLEM_EXTRAS } from '../data/problemExtras';
import { CategoryId, Difficulty, DSAModule } from '../types/dsa';
import { CodeEditor } from '../components/CodeEditor';
import { ProgressionRoadmapStrip, TierLockScreen } from '../components/TierLockScreen';
import {
  getNextUnlockedModule,
  getSolvedCountsByDifficulty,
  getTierStatus,
} from '../lib/progression';
import { CompareResult, JudgeResult, pyodideClient } from '../lib/pyodideClient';
import { useProgress } from '../lib/progressStore';

interface ProblemBankPageProps {
  selectedProblemId: string | null;
  onSelectProblem: (id: string | null) => void;
  onOpenLesson: (moduleId: string) => void;
}

export function ProblemBankPage({
  selectedProblemId,
  onSelectProblem,
  onOpenLesson,
}: ProblemBankPageProps) {
  const { progress, recordSubmission } = useProgress();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | CategoryId>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | Difficulty>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'solved' | 'attempted' | 'unsolved'>('all');

  const activeModule = selectedProblemId ? getModuleById(selectedProblemId) : undefined;
  const solvedCounts = getSolvedCountsByDifficulty(progress);

  if (activeModule) {
    const tierStatus = getTierStatus(activeModule.problem.difficulty, solvedCounts);
    if (!tierStatus.unlocked) {
      const recommended = getNextUnlockedModule(progress);
      return (
        <TierLockScreen
          targetDifficulty={activeModule.problem.difficulty}
          itemTitle={activeModule.problem.title}
          solvedCounts={solvedCounts}
          backLabel="Problem Bank"
          onBack={() => onSelectProblem(null)}
          onGoToEasy={() => onSelectProblem(recommended.id)}
        />
      );
    }

    return (
      <ProblemJudgeWorkspace
        module={activeModule}
        onBack={() => onSelectProblem(null)}
        onOpenLesson={() => onOpenLesson(activeModule.id)}
        onRecord={recordSubmission}
      />
    );
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filtered = DSA_MODULES.filter((m) => {
    if (difficultyFilter !== 'All' && m.problem.difficulty !== difficultyFilter) {
      return false;
    }
    if (categoryFilter !== 'all' && m.categoryId !== categoryFilter) {
      return false;
    }
    const p = progress[m.id];
    const solved = Boolean(p?.solved);
    const attempts = p?.attempts || 0;
    if (statusFilter === 'solved' && !solved) return false;
    if (statusFilter === 'attempted' && (solved || attempts === 0)) return false;
    if (statusFilter === 'unsolved' && (solved || attempts > 0)) return false;

    if (normalizedQuery) {
      const hay = [
        m.problem.title,
        m.title,
        m.categoryName,
        ...m.problem.relatedTopics,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(normalizedQuery)) return false;
    }
    return true;
  });

  const activeCategories = DSA_CATEGORIES.filter((c) =>
    DSA_MODULES.some((m) => m.categoryId === c.id)
  );
  const difficultyHasAny =
    difficultyFilter === 'All' ||
    DSA_MODULES.some((m) => m.problem.difficulty === difficultyFilter);

  const hasFilters =
    Boolean(normalizedQuery) ||
    categoryFilter !== 'all' ||
    difficultyFilter !== 'All' ||
    statusFilter !== 'all';

  return (
    <div className="space-y-6">
      <header className="space-y-2 max-w-2xl">
        <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
          Practice mode: runs in your browser · {DSA_MODULES.length} coding problems
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Problem Bank
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Every problem includes visible sample tests plus hidden extra edge cases judged inside an isolated Pyodide Web Worker. Solve Easy problems first to unlock Intermediate (Medium), Strong (Hard), and Expert tiers.
        </p>
      </header>

      <ProgressionRoadmapStrip solvedCounts={solvedCounts} />

      {/* Search & Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="sm:col-span-2 lg:col-span-2 relative">
            <label htmlFor="problem-search" className="sr-only">
              Search problems
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="problem-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, module, or topic..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sky-600"
            />
          </div>

          <div>
            <label htmlFor="problem-category" className="sr-only">
              Filter by category
            </label>
            <select
              id="problem-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'all' | CategoryId)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sky-600"
            >
              <option value="all">All categories</option>
              {activeCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="problem-status" className="sr-only">
              Filter by solved status
            </label>
            <select
              id="problem-status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'all' | 'solved' | 'attempted' | 'unsolved')
              }
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-sky-600"
            >
              <option value="all">All statuses</option>
              <option value="solved">Solved</option>
              <option value="attempted">Attempted</option>
              <option value="unsolved">Unsolved</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by difficulty">
            {(['All', 'Easy', 'Medium', 'Hard', 'Expert'] as const).map((level) => {
              const count =
                level === 'All'
                  ? DSA_MODULES.length
                  : DSA_MODULES.filter((m) => m.problem.difficulty === level).length;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficultyFilter(level)}
                  aria-pressed={difficultyFilter === level}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap tabular-nums ${
                    difficultyFilter === level
                      ? 'bg-sky-700 dark:bg-sky-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {level} ({count})
                </button>
              );
            })}
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('all');
                setDifficultyFilter('All');
                setStatusFilter('all');
              }}
              className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <tr>
              <th className="py-3 px-4 font-medium">Problem</th>
              <th className="py-3 px-4 font-medium">Topic</th>
              <th className="py-3 px-4 font-medium">Difficulty</th>
              <th className="py-3 px-4 font-medium">Status</th>
              <th className="py-3 px-4 font-medium text-right">Attempts</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-10 px-4 text-center space-y-1">
                  <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {!difficultyHasAny
                      ? `No ${difficultyFilter} problems found.`
                      : 'No problems match your current filters.'}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Try clearing your search or adjusting category, difficulty, or status filters.
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((mod) => {
                const p = progress[mod.id];
                const solved = Boolean(p?.solved);
                const attempts = p?.attempts || 0;
                const tier = getTierStatus(mod.problem.difficulty, solvedCounts);
                const locked = !tier.unlocked;
                return (
                  <tr
                    key={mod.id}
                    className={`transition-colors ${
                      locked
                        ? 'bg-slate-50/70 dark:bg-slate-950/30 opacity-80'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="py-3 px-4">
                      {locked ? (
                        <div className="text-left">
                          <div className="font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                            <span>{mod.problem.title}</span>
                          </div>
                          <div className="text-xs text-amber-700 dark:text-amber-400">
                            {tier.requirementText}
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSelectProblem(mod.id)}
                          className="text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 rounded"
                        >
                          <div className="font-medium text-slate-900 dark:text-slate-100 group-hover:text-sky-700 dark:group-hover:text-sky-400">
                            {mod.problem.title}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {mod.title}
                          </div>
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {mod.categoryName}
                    </td>
                    <td className="py-3 px-4 text-xs font-medium whitespace-nowrap">
                      <span
                        className={
                          mod.problem.difficulty === 'Easy'
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : mod.problem.difficulty === 'Medium'
                              ? 'text-amber-700 dark:text-amber-400'
                              : mod.problem.difficulty === 'Hard'
                                ? 'text-rose-700 dark:text-rose-400'
                                : 'text-indigo-700 dark:text-indigo-400'
                        }
                      >
                        {mod.problem.difficulty}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs whitespace-nowrap">
                      {locked ? (
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-medium">
                          <Lock className="w-3.5 h-3.5" />
                          Locked
                        </span>
                      ) : solved ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Solved
                        </span>
                      ) : attempts > 0 ? (
                        <span className="text-amber-700 dark:text-amber-400">Attempted</span>
                      ) : (
                        <span className="text-slate-400">Unsolved</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400 text-right tabular-nums">
                      {attempts}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface WorkspaceProps {
  module: DSAModule;
  onBack: () => void;
  onOpenLesson: () => void;
  onRecord: (params: {
    moduleId: string;
    code: string;
    verdict: 'Accepted' | 'Wrong Answer' | 'Runtime Error' | 'Time Limit Exceeded';
    passed: number;
    total: number;
    runtimeMs: number;
  }) => Promise<void>;
}

const SUBMIT_COOLDOWN_SEC = 3;

function ProblemJudgeWorkspace({ module, onBack, onOpenLesson, onRecord }: WorkspaceProps) {
  const { problem } = module;
  const extras = PROBLEM_EXTRAS[module.id];
  const [code, setCode] = useState(problem.starterCode);
  const [revealedHints, setRevealedHints] = useState(0);
  const [runningMode, setRunningMode] = useState<'sample' | 'submit' | null>(null);
  const [workerStatus, setWorkerStatus] = useState('');
  const [judgeResult, setJudgeResult] = useState<JudgeResult | null>(null);
  const [isSubmitResult, setIsSubmitResult] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [cooldownLeft, setCooldownLeft] = useState(0);
  const [comparing, setComparing] = useState(false);
  const [compareResult, setCompareResult] = useState<CompareResult | null>(null);
  const [compareError, setCompareError] = useState('');

  useEffect(() => {
    setCode(problem.starterCode);
    setRevealedHints(0);
    setJudgeResult(null);
    setErrorMsg('');
    setCompareResult(null);
    setCompareError('');
    setCooldownLeft(0);
  }, [module.id, problem.starterCode]);

  useEffect(() => {
    return pyodideClient.onStatus(setWorkerStatus);
  }, []);

  useEffect(() => {
    if (cooldownLeft <= 0) return;
    const t = window.setTimeout(() => setCooldownLeft((prev) => Math.max(0, prev - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [cooldownLeft]);

  const execute = async (mode: 'sample' | 'submit') => {
    if (mode === 'submit' && cooldownLeft > 0) return;
    setRunningMode(mode);
    setErrorMsg('');
    setIsSubmitResult(mode === 'submit');
    try {
      const res = await pyodideClient.judgeSolution({
        code,
        entryFunction: problem.entryFunction,
        harnessSetup: problem.harnessSetup,
        visibleTests: problem.visibleTests,
        extraTests: mode === 'submit' ? problem.extraTests : [],
        timeoutMs: 4000,
      });
      setJudgeResult(res);
      if (mode === 'submit') {
        setCooldownLeft(SUBMIT_COOLDOWN_SEC);
        await onRecord({
          moduleId: module.id,
          code,
          verdict: res.verdict,
          passed: res.passed,
          total: res.total,
          runtimeMs: res.runtimeMs,
        });
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Execution failed.');
    } finally {
      setRunningMode(null);
    }
  };

  const runComparison = async () => {
    if (!extras?.bruteForce) return;
    setComparing(true);
    setCompareError('');
    try {
      const res = await pyodideClient.compareSolutions({
        bruteCode: extras.bruteForce.code,
        optCode: problem.referenceSolution,
        entryFunction: problem.entryFunction,
        argsJson: extras.bruteForce.benchmarkArgsJson,
        repeats: 5,
        timeoutMs: 12000,
      });
      setCompareResult(res);
    } catch (err) {
      setCompareError(err instanceof Error ? err.message : 'Benchmark comparison failed.');
    } finally {
      setComparing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Problem Bank</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
            Practice mode: runs in your browser
          </span>
          <button
            type="button"
            onClick={onOpenLesson}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Read lesson</span>
          </button>
        </div>
      </div>

      {workerStatus && (
        <div className="text-xs text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 rounded-lg px-4 py-2">
          {workerStatus}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Problem Statement */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-5">
          <div className="space-y-1.5 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {module.categoryName} · {problem.difficulty} · {module.title}
            </div>
            <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
              {problem.title}
            </h1>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed pt-1">
              {problem.scenario}
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <div>
              <span className="font-semibold text-slate-900 dark:text-slate-100">Input: </span>
              <span className="font-mono text-slate-700 dark:text-slate-300">{problem.inputFormat}</span>
            </div>
            <div>
              <span className="font-semibold text-slate-900 dark:text-slate-100">Output: </span>
              <span className="font-mono text-slate-700 dark:text-slate-300">{problem.outputFormat}</span>
            </div>
            <div>
              <span className="font-semibold text-slate-900 dark:text-slate-100">Entry function: </span>
              <span className="font-mono text-sky-700 dark:text-sky-400">{problem.entryFunction}</span>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Constraints
            </h2>
            <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-400 space-y-1 font-mono">
              {problem.constraints.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              Examples
            </h2>
            {problem.examples.map((ex, i) => (
              <div
                key={i}
                className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3 text-xs space-y-1"
              >
                <div className="font-mono text-slate-800 dark:text-slate-200">
                  <span className="text-slate-500">In:</span> {ex.input}
                </div>
                <div className="font-mono text-sky-800 dark:text-sky-300">
                  <span className="text-slate-500">Out:</span> {ex.output}
                </div>
                <div className="text-slate-600 dark:text-slate-400 pt-0.5">{ex.explanation}</div>
              </div>
            ))}
          </div>

          {/* Progressive hints */}
          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() =>
                setRevealedHints((prev) =>
                  prev < problem.hints.length ? prev + 1 : 0
                )
              }
              className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline"
            >
              {revealedHints > 0 ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
              <span>
                {revealedHints === 0
                  ? `Show hint (1/${problem.hints.length})`
                  : revealedHints < problem.hints.length
                    ? `Show next hint (${revealedHints}/${problem.hints.length})`
                    : 'Hide hints'}
              </span>
            </button>
            {revealedHints > 0 && (
              <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
                {problem.hints.slice(0, revealedHints).map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ol>
            )}
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 pt-1">
            Related topics: {problem.relatedTopics.join(' · ')}
          </div>
        </section>

        {/* Right: Editor & Judge Results */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Practice mode: runs in your browser · {problem.visibleTests.length} visible + {problem.extraTests.length} hidden tests
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setCode(problem.starterCode);
                  setJudgeResult(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
              <button
                type="button"
                onClick={() => void execute('sample')}
                disabled={runningMode !== null}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-sky-600 dark:border-sky-500 text-sky-800 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/60 disabled:opacity-60"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{runningMode === 'sample' ? 'Running...' : 'Run sample tests'}</span>
              </button>
              <button
                type="button"
                onClick={() => void execute('submit')}
                disabled={runningMode !== null || cooldownLeft > 0}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white disabled:opacity-60 tabular-nums"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {runningMode === 'submit'
                    ? 'Judging...'
                    : cooldownLeft > 0
                      ? `Wait ${cooldownLeft}s`
                      : 'Submit'}
                </span>
              </button>
            </div>
          </div>

          <CodeEditor value={code} onChange={setCode} height="360px" />

          {errorMsg && (
            <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl p-4 text-xs text-rose-800 dark:text-rose-300">
              {errorMsg}
            </div>
          )}

          {judgeResult && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  {judgeResult.verdict === 'Accepted' && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  )}
                  {judgeResult.verdict === 'Wrong Answer' && (
                    <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                  )}
                  {judgeResult.verdict === 'Runtime Error' && (
                    <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />
                  )}
                  {judgeResult.verdict === 'Time Limit Exceeded' && (
                    <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  )}
                  <span
                    className={`font-display text-lg font-semibold ${
                      judgeResult.verdict === 'Accepted'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : judgeResult.verdict === 'Time Limit Exceeded'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {judgeResult.verdict}
                  </span>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                  Passed {judgeResult.passed} / {judgeResult.total} tests · {judgeResult.runtimeMs.toFixed(1)} ms
                </div>
              </div>

              {judgeResult.error && (
                <pre className="p-3 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 rounded-lg text-xs font-mono text-rose-800 dark:text-rose-300 overflow-x-auto whitespace-pre-wrap">
                  {judgeResult.error}
                </pre>
              )}

              {/* Visible tests breakdown */}
              {judgeResult.visibleResults.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Visible sample tests
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {judgeResult.visibleResults.map((vr, i) => (
                      <div
                        key={i}
                        className={`rounded-lg border p-3 text-xs space-y-1 ${
                          vr.passed
                            ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/30'
                            : 'border-rose-200 dark:border-rose-900 bg-rose-50/50 dark:bg-rose-950/30'
                        }`}
                      >
                        <div className="flex items-center justify-between font-medium">
                          <span
                            className={
                              vr.passed
                                ? 'text-emerald-800 dark:text-emerald-300'
                                : 'text-rose-800 dark:text-rose-300'
                            }
                          >
                            Test {i + 1}: {vr.passed ? 'Passed' : 'Failed'}
                          </span>
                          <span className="text-slate-500 tabular-nums">{vr.runtimeMs} ms</span>
                        </div>
                        <div className="font-mono text-slate-700 dark:text-slate-300 truncate">
                          In: {vr.inputDisplay}
                        </div>
                        <div className="font-mono text-slate-700 dark:text-slate-300">
                          Exp: {vr.expected} · Got: {vr.actual}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Extra hidden tests — NEVER show inputs or expected outputs */}
              {isSubmitResult && judgeResult.extraTotal > 0 && (
                <div className="text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-3 flex items-center justify-between">
                  <span>Hidden extra tests (inputs and expected outputs omitted)</span>
                  <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {judgeResult.extraPassed} / {judgeResult.extraTotal} passed
                  </span>
                </div>
              )}

              {judgeResult.stdout && (
                <div className="space-y-1">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Captured stdout
                  </div>
                  <pre className="p-3 bg-slate-900 rounded-lg text-xs font-mono text-emerald-300 overflow-x-auto whitespace-pre-wrap">
                    {judgeResult.stdout}
                  </pre>
                </div>
              )}

              {/* Post-submission reference complexity & problem-specific improvement suggestions */}
              {isSubmitResult && (
                <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                      <div className="text-slate-500 dark:text-slate-400">
                        Reference approach time
                      </div>
                      <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                        {module.timeComplexity.average} avg · {module.timeComplexity.worst} worst
                      </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                      <div className="text-slate-500 dark:text-slate-400">
                        Reference approach space
                      </div>
                      <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                        {module.spaceComplexity.auxiliary}
                      </div>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Note: Complexity shown above describes the reference approach — this judge does not automatically analyze the Big-O complexity of your submitted code.
                  </p>
                  {extras && extras.improvementSuggestions.length > 0 && (
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        Improvement suggestions for {problem.title}
                      </h3>
                      <ul className="list-disc list-inside space-y-1 text-xs text-slate-600 dark:text-slate-400">
                        {extras.improvementSuggestions.map((tip, i) => (
                          <li key={i} className="leading-relaxed">
                            {tip}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Brute-force vs Optimized side-by-side + live benchmark */}
          {extras?.bruteForce && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    Brute-force vs. Optimized
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Benchmark input: {extras.bruteForce.benchmarkLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void runComparison()}
                  disabled={comparing}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-sky-600 dark:border-sky-500 text-sky-800 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/60 disabled:opacity-60 whitespace-nowrap"
                >
                  <Gauge className="w-3.5 h-3.5" />
                  <span>{comparing ? 'Benchmarking...' : 'Benchmark both on same input'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-slate-700 dark:text-slate-300 font-medium">
                    <span>{extras.bruteForce.label}</span>
                    <span className="font-mono text-[11px] text-rose-700 dark:text-rose-400">
                      {extras.bruteForce.timeComplexity} · {extras.bruteForce.spaceComplexity}
                    </span>
                  </div>
                  <pre className="p-3 bg-slate-900 rounded-lg text-[11px] font-mono text-rose-100 overflow-x-auto leading-relaxed max-h-52">
                    {extras.bruteForce.code.trim()}
                  </pre>
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-slate-700 dark:text-slate-300 font-medium">
                    <span>Optimized Reference</span>
                    <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                      {module.timeComplexity.average} · {module.spaceComplexity.auxiliary}
                    </span>
                  </div>
                  <pre className="p-3 bg-slate-900 rounded-lg text-[11px] font-mono text-emerald-100 overflow-x-auto leading-relaxed max-h-52">
                    {problem.referenceSolution.trim()}
                  </pre>
                </div>
              </div>

              {compareError && (
                <p className="text-xs text-rose-700 dark:text-rose-400">{compareError}</p>
              )}

              {compareResult && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Brute-force median</div>
                    <div className="font-mono font-semibold text-rose-700 dark:text-rose-400 tabular-nums mt-0.5">
                      {compareResult.brute.medianMs.toFixed(4)} ms
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums">
                      {(compareResult.brute.peakBytes / 1024).toFixed(1)} KB traced
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Optimized median</div>
                    <div className="font-mono font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                      {compareResult.optimized.medianMs.toFixed(4)} ms
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums">
                      {(compareResult.optimized.peakBytes / 1024).toFixed(1)} KB traced
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Speedup &amp; match</div>
                    <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                      {compareResult.optimized.medianMs > 0
                        ? `${(compareResult.brute.medianMs / compareResult.optimized.medianMs).toFixed(1)}x faster`
                        : 'Instant'}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {compareResult.outputsMatch ? 'Identical outputs verified' : 'Output mismatch'} · median of {compareResult.repeats}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Follow-up challenges */}
          {extras && extras.followUpChallenges.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2.5">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Follow-up challenges
              </h2>
              <ul className="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {extras.followUpChallenges.map((fc, i) => (
                  <li key={i} className="leading-relaxed">
                    {fc}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
