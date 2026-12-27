import {
  ArrowRight,
  BookOpen,
  Code2,
  Eye,
  Gauge,
  Home,
} from 'lucide-react';
import { DSA_MODULES } from '../data/modules';
import { DSA_CATEGORIES } from '../data/categories';
import { useProgress } from '../lib/progressStore';
import { PageRoute } from '../types/dsa';
import { formatLearningTime } from '../lib/learningTimer';
import { ProgressionRoadmapStrip } from '../components/TierLockScreen';
import { getNextUnlockedModule, getSolvedCountsByDifficulty } from '../lib/progression';

interface DashboardPageProps {
  onNavigate: (page: PageRoute) => void;
  onOpenModule: (moduleId: string) => void;
  onOpenProblem: (moduleId: string) => void;
  learningSeconds: number;
}

export function DashboardPage({
  onNavigate,
  onOpenModule,
  onOpenProblem,
  learningSeconds,
}: DashboardPageProps) {
  const { profile, progress, submissions, benchmarks, loadingData } = useProgress();

  const totalModules = DSA_MODULES.length;
  const lessonsCompleted = DSA_MODULES.filter((m) => progress[m.id]?.lessonCompleted).length;
  const problemsSolved = DSA_MODULES.filter((m) => progress[m.id]?.solved).length;
  const totalAttempts = submissions.length;
  const acceptedCount = submissions.filter((s) => s.verdict === 'Accepted').length;
  const accuracy = totalAttempts > 0 ? Math.round((acceptedCount / totalAttempts) * 100) : 0;

  const solvedCounts = getSolvedCountsByDifficulty(progress);
  const nextModule = getNextUnlockedModule(progress);

  const categoriesWithContent = new Set(DSA_MODULES.map((m) => m.categoryId)).size;
  const recentSubmissions = submissions.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Focused Workspace Dashboard Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
            aimultinexa.dsa.python · Signed in as {profile.displayName}
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Learning Dashboard
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Track completed Python lessons, judged submissions, streaks, and benchmarks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home Page</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenModule(nextModule.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-gradient-to-r from-indigo-700 to-sky-600 hover:from-indigo-800 hover:to-sky-700 text-white shadow-sm transition-all whitespace-nowrap"
          >
            <span>
              {lessonsCompleted === 0 ? 'Start first lesson' : `Continue: ${nextModule.title}`}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Progressive Mastery Roadmap */}
      <section aria-label="Difficulty progression roadmap" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Easy → Intermediate → Strong Unlock Path
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Solve earlier tiers to unlock harder lessons, problems, and case studies
          </span>
        </div>
        <ProgressionRoadmapStrip solvedCounts={solvedCounts} compact />
      </section>

      {/* Real Stats Grid */}
      <section aria-label="Learning statistics">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Lessons completed</div>
            <div className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {loadingData ? '—' : `${lessonsCompleted} / ${totalModules}`}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {categoriesWithContent} of {DSA_CATEGORIES.length} topics active
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Problems solved</div>
            <div className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {loadingData ? '—' : `${problemsSolved} / ${totalModules}`}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {totalAttempts === 0 ? 'No submissions yet' : `${accuracy}% acceptance rate`}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Daily streak</div>
            <div className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {loadingData ? '—' : `${profile.streak} ${profile.streak === 1 ? 'day' : 'days'}`}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Synced to Firestore
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">Time spent learning</div>
            <div className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
              {loadingData ? '—' : formatLearningTime(learningSeconds)}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {benchmarks.length} benchmarks · {totalAttempts} runs
            </div>
          </div>
        </div>
      </section>

      {/* Main Split: Recommended Path & Recent Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('learn')}
            className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 rounded-xl p-5 space-y-3 transition-colors"
          >
            <BookOpen className="w-5 h-5 text-indigo-700 dark:text-indigo-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Learn DSA
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                {DSA_CATEGORIES.length} structured curriculum categories with {totalModules} full Python lessons, stories, pseudocode, and complexity guides.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('playground')}
            className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-500 rounded-xl p-5 space-y-3 transition-colors"
          >
            <Code2 className="w-5 h-5 text-sky-700 dark:text-sky-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Code Playground
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Write and execute Python 3.12 directly in a sandboxed Pyodide Web Worker with custom stdin.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('visualizer')}
            className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-violet-400 dark:hover:border-violet-500 rounded-xl p-5 space-y-3 transition-colors"
          >
            <Eye className="w-5 h-5 text-violet-700 dark:text-violet-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Algorithm Visualizer
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Step through searches, 6 sorts, stacks, queues, binary tree traversals, and graph BFS/DFS with live highlights.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('benchmark')}
            className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-500 rounded-xl p-5 space-y-3 transition-colors"
          >
            <Gauge className="w-5 h-5 text-sky-700 dark:text-sky-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                Benchmark Lab
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                Measure median runtime and Python-traced allocations across sizes 100, 1,000, and 10,000.
              </p>
            </div>
          </button>
        </div>

        {/* Recent Activity (Real data, honest empty state) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent submissions
            </h2>
            {recentSubmissions.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('progress')}
                className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline"
              >
                View all
              </button>
            )}
          </div>

          {recentSubmissions.length === 0 ? (
            <div className="py-6 text-center space-y-3">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                You have not submitted any problem solutions yet.
              </p>
              <button
                type="button"
                onClick={() => onOpenProblem(nextModule.id)}
                className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline"
              >
                Try {nextModule.problem.title}
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentSubmissions.map((sub) => {
                const mod = DSA_MODULES.find((m) => m.id === sub.moduleId);
                return (
                  <li key={sub.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenProblem(sub.moduleId)}
                        className="font-medium text-slate-900 dark:text-slate-100 hover:text-sky-700 dark:hover:text-sky-400 truncate block"
                      >
                        {mod ? mod.title : sub.moduleId}
                      </button>
                      <span className="text-slate-500 dark:text-slate-400 tabular-nums">
                        {sub.passed}/{sub.total} tests · {Math.round(sub.runtimeMs)} ms
                      </span>
                    </div>
                    <span
                      className={`font-medium whitespace-nowrap ${
                        sub.verdict === 'Accepted'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : sub.verdict === 'Time Limit Exceeded'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {sub.verdict}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
