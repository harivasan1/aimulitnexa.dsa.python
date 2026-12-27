import { Award, CheckCircle2, Lock, ArrowRight } from 'lucide-react';
import { DSA_MODULES } from '../data/modules';
import { useProgress } from '../lib/progressStore';
import { formatLearningTime } from '../lib/learningTimer';
import { ProgressionRoadmapStrip } from '../components/TierLockScreen';
import {
  getNextUnlockedModule,
  getSolvedCountsByDifficulty,
  TIER_META,
  TIER_ORDER,
} from '../lib/progression';

interface ProgressPageProps {
  onOpenModule: (moduleId: string) => void;
  onOpenProblem: (moduleId: string) => void;
  learningSeconds: number;
}

export function ProgressPage({
  onOpenModule,
  onOpenProblem,
  learningSeconds,
}: ProgressPageProps) {
  const { profile, progress, submissions, benchmarks } = useProgress();

  const totalModules = DSA_MODULES.length;
  const lessonsCompleted = DSA_MODULES.filter((m) => progress[m.id]?.lessonCompleted).length;
  const problemsSolved = DSA_MODULES.filter((m) => progress[m.id]?.solved).length;
  const totalAttempts = submissions.length;
  const acceptedSubs = submissions.filter((s) => s.verdict === 'Accepted').length;
  const accuracy = totalAttempts > 0 ? Math.round((acceptedSubs / totalAttempts) * 100) : 0;

  // Difficulty breakdown (all 4 tiers including Expert; counts core DSA modules)
  const solvedCounts = getSolvedCountsByDifficulty(progress);
  const difficulties = TIER_ORDER.map((level) => {
    const group = DSA_MODULES.filter((m) => m.problem.difficulty === level);
    const solved = group.filter((m) => progress[m.id]?.solved).length;
    return { level, label: TIER_META[level].label, solved, total: group.length };
  });

  // Topic mastery breakdown
  const topicMap = new Map<string, { name: string; total: number; done: number; solved: number }>();
  for (const mod of DSA_MODULES) {
    const prev = topicMap.get(mod.categoryId) || {
      name: mod.categoryName,
      total: 0,
      done: 0,
      solved: 0,
    };
    prev.total += 1;
    if (progress[mod.id]?.lessonCompleted) prev.done += 1;
    if (progress[mod.id]?.solved) prev.solved += 1;
    topicMap.set(mod.categoryId, prev);
  }
  const topics = Array.from(topicMap.values());

  // Next recommended unlocked lesson (never recommends a locked tier)
  const nextModule = getNextUnlockedModule(progress);

  // Achievements
  const arrayModules = ['two-sum', 'kadanes-algorithm'];
  const achievements = [
    {
      id: 'first-algo',
      title: 'First Algorithm',
      description: 'Complete at least one lesson or solve one problem.',
      unlocked: lessonsCompleted >= 1 || problemsSolved >= 1,
    },
    {
      id: 'array-master',
      title: 'Array Master',
      description: 'Solve both Two Sum and Kadane’s Algorithm.',
      unlocked: arrayModules.every((id) => progress[id]?.solved),
    },
    {
      id: 'graph-explorer',
      title: 'Graph Explorer',
      description: 'Complete the BFS lesson or solve Network Broadcast Order.',
      unlocked: Boolean(progress['bfs']?.lessonCompleted || progress['bfs']?.solved),
    },
    {
      id: 'all-solved',
      title: `All ${totalModules} Solved`,
      description: `Receive an Accepted verdict on all ${totalModules} problems.`,
      unlocked: problemsSolved === totalModules,
    },
    {
      id: 'hundred-solved',
      title: '100 Problems Solved',
      description: `Solve 100 real problems across the curriculum (${problemsSolved}/100 so far).`,
      unlocked: problemsSolved >= 100,
    },
  ];

  return (
    <div className="space-y-8">
      <header className="space-y-1.5 max-w-2xl">
        <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
          Real analytics · Computed from your saved lessons and submissions
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Progress
        </h1>
      </header>

      {/* Core KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Lessons completed</div>
          <div className="font-display text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {lessonsCompleted} / {totalModules}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Problems solved</div>
          <div className="font-display text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {problemsSolved} / {totalModules}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Submission accuracy</div>
          <div className="font-display text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {totalAttempts === 0 ? '—' : `${accuracy}%`}
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Daily streak</div>
          <div className="font-display text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {profile.streak} {profile.streak === 1 ? 'day' : 'days'}
          </div>
        </div>
        <div className="col-span-2 lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-1">
          <div className="text-xs text-slate-500 dark:text-slate-400">Time spent learning</div>
          <div className="font-display text-2xl font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {formatLearningTime(learningSeconds)}
          </div>
        </div>
      </div>

      {/* Progressive Mastery Roadmap */}
      <section aria-label="Difficulty unlock progression" className="space-y-3">
        <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
          Unlock Progression (Modules, Case Studies &amp; Featured Challenges)
        </h2>
        <ProgressionRoadmapStrip solvedCounts={solvedCounts} compact />
      </section>

      {/* Recommended Next Lesson */}
      {nextModule && (
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
              Recommended next step
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              {nextModule.title}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {nextModule.categoryName} · {nextModule.difficulty} · {nextModule.summary}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenModule(nextModule.id)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white whitespace-nowrap shrink-0"
          >
            <span>Open lesson</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </section>
      )}

      {/* Difficulty & Topic Mastery */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Difficulty-wise progress
          </h2>
          <div className="space-y-4">
            {difficulties.map((d) => {
              const pct = d.total > 0 ? Math.round((d.solved / d.total) * 100) : 0;
              return (
                <div key={d.level} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200">
                      {d.label}
                    </span>
                    <span className="tabular-nums text-slate-500 dark:text-slate-400">
                      {d.total > 0 ? `${d.solved} / ${d.total} modules solved` : `${solvedCounts[d.level]} solved`}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        d.level === 'Easy'
                          ? 'bg-emerald-600'
                          : d.level === 'Medium'
                            ? 'bg-amber-500'
                            : d.level === 'Hard'
                              ? 'bg-rose-600'
                              : 'bg-violet-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Topic mastery
          </h2>
          <div className="space-y-3">
            {topics.map((t) => {
              const pct = Math.round(((t.done + t.solved) / (t.total * 2)) * 100);
              return (
                <div key={t.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-800 dark:text-slate-200">{t.name}</span>
                    <span className="tabular-nums text-slate-500 dark:text-slate-400">
                      {t.done}/{t.total} lessons · {t.solved}/{t.total} solved
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-sky-600 dark:bg-sky-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Achievements */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Achievements
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`border rounded-xl p-4 space-y-2 ${
                ach.unlocked
                  ? 'bg-white dark:bg-slate-900 border-emerald-300 dark:border-emerald-800'
                  : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-75'
              }`}
            >
              <div className="flex items-center justify-between">
                {ach.unlocked ? (
                  <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Lock className="w-4 h-4 text-slate-400" />
                )}
                <span
                  className={`text-xs font-medium ${
                    ach.unlocked
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {ach.unlocked ? 'Unlocked' : 'Locked'}
                </span>
              </div>
              <div>
                <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {ach.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {ach.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Histories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Submission history
          </h2>
          {submissions.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
              No submissions recorded yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
              {submissions.slice(0, 20).map((s) => {
                const mod = DSA_MODULES.find((m) => m.id === s.moduleId);
                return (
                  <li key={s.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenProblem(s.moduleId)}
                        className="font-medium text-slate-900 dark:text-slate-100 hover:text-sky-700 dark:hover:text-sky-400 truncate block"
                      >
                        {mod ? mod.problem.title : s.moduleId}
                      </button>
                      <span className="text-slate-500 tabular-nums">
                        {s.passed}/{s.total} · {Math.round(s.runtimeMs)} ms ·{' '}
                        {new Date(s.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <span
                      className={`font-medium whitespace-nowrap ${
                        s.verdict === 'Accepted'
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : s.verdict === 'Time Limit Exceeded'
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {s.verdict === 'Accepted' && (
                        <CheckCircle2 className="w-3.5 h-3.5 inline mr-1 -mt-0.5" />
                      )}
                      {s.verdict}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Benchmark history
          </h2>
          {benchmarks.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
              No benchmark runs saved yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
              {benchmarks.slice(0, 15).map((b) => (
                <li key={b.id} className="py-2.5 text-xs space-y-0.5">
                  <div className="font-medium text-slate-900 dark:text-slate-100">
                    {b.algorithms.join(', ')}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400 tabular-nums">
                    Sizes: {b.inputSizes.join(', ')} · {b.results.length} measurements ·{' '}
                    {new Date(b.createdAt).toLocaleDateString()}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
