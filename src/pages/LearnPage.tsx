import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Code2,
  ExternalLink,
  Eye,
  BookOpen,
  Lock,
} from 'lucide-react';
import { DSA_CATEGORIES } from '../data/categories';
import { DSA_MODULES, getModuleById, getModulesByCategory } from '../data/modules';
import { getStoryForCategory } from '../data/stories';
import { RealWorldStorySection } from '../components/RealWorldStorySection';
import { ProgressionRoadmapStrip, TierLockScreen } from '../components/TierLockScreen';
import {
  getNextUnlockedModule,
  getSolvedCountsByDifficulty,
  getTierStatus,
} from '../lib/progression';
import { useProgress } from '../lib/progressStore';
import { CategoryId } from '../types/dsa';

interface LearnPageProps {
  selectedModuleId: string | null;
  onSelectModule: (id: string | null) => void;
  onOpenProblem: (moduleId: string) => void;
  onOpenVisualizer: (algoId: string) => void;
  onOpenInPlayground: (code: string) => void;
}

export function LearnPage({
  selectedModuleId,
  onSelectModule,
  onOpenProblem,
  onOpenVisualizer,
  onOpenInPlayground,
}: LearnPageProps) {
  const { progress, setLessonCompleted } = useProgress();
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | 'all'>('all');
  const [savingComplete, setSavingComplete] = useState(false);

  const activeModule = selectedModuleId ? getModuleById(selectedModuleId) : undefined;
  const solvedCounts = getSolvedCountsByDifficulty(progress);

  if (activeModule) {
    const tierStatus = getTierStatus(activeModule.difficulty, solvedCounts);
    if (!tierStatus.unlocked) {
      const recommended = getNextUnlockedModule(progress);
      return (
        <TierLockScreen
          targetDifficulty={activeModule.difficulty}
          itemTitle={activeModule.title}
          solvedCounts={solvedCounts}
          backLabel="All categories"
          onBack={() => onSelectModule(null)}
          onGoToEasy={() => onOpenProblem(recommended.id)}
        />
      );
    }

    const modProgress = progress[activeModule.id];
    const isCompleted = Boolean(modProgress?.lessonCompleted);

    const handleToggleComplete = async () => {
      setSavingComplete(true);
      try {
        await setLessonCompleted(activeModule.id, !isCompleted);
      } finally {
        setSavingComplete(false);
      }
    };

    const currentIdx = DSA_MODULES.findIndex((m) => m.id === activeModule.id);
    const prevMod = currentIdx > 0 ? DSA_MODULES[currentIdx - 1] : null;
    const nextMod = currentIdx < DSA_MODULES.length - 1 ? DSA_MODULES[currentIdx + 1] : null;
    const prevUnlocked = prevMod ? getTierStatus(prevMod.difficulty, solvedCounts).unlocked : false;
    const nextUnlocked = nextMod ? getTierStatus(nextMod.difficulty, solvedCounts).unlocked : false;

    return (
      <article className="space-y-8 max-w-4xl">
        {/* Top bar inside lesson */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onSelectModule(null)}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All categories</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {activeModule.visualizerId && (
              <button
                type="button"
                onClick={() => onOpenVisualizer(activeModule.visualizerId!)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Visualize</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenProblem(activeModule.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Solve problem</span>
            </button>
            <button
              type="button"
              onClick={() => void handleToggleComplete()}
              disabled={savingComplete}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                isCompleted
                  ? 'bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white'
                  : 'bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white'
              }`}
            >
              {isCompleted ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <Circle className="w-3.5 h-3.5" />
              )}
              <span>{isCompleted ? 'Completed' : 'Mark lesson complete'}</span>
            </button>
          </div>
        </div>

        {/* Title & unboxed metadata */}
        <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Module {activeModule.order} · {activeModule.categoryName} · {activeModule.difficulty} · {activeModule.estimatedMinutes} min read
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
            {activeModule.title}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
            {activeModule.summary}
          </p>
        </header>

        {activeModule.realWorldStory && (
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
                  Real-World Story
                </div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  {activeModule.realWorldStory.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onOpenInPlayground(activeModule.realWorldStory!.pythonAnswer)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Open in Playground</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Story</h3>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeModule.realWorldStory.story}
                </p>
              </div>
              <div className="space-y-1">
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Problem</h3>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeModule.realWorldStory.problem}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                <div className="font-sans text-slate-500 dark:text-slate-400 mb-1">Sample input</div>
                <div className="text-slate-800 dark:text-slate-200 break-words">
                  {activeModule.realWorldStory.sampleInput}
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                <div className="font-sans text-slate-500 dark:text-slate-400 mb-1">Sample output</div>
                <div className="text-sky-800 dark:text-sky-300 break-words">
                  {activeModule.realWorldStory.sampleOutput}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Think step by step
              </h3>
              <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                {activeModule.realWorldStory.thinkingSteps.map((step, i) => (
                  <li key={i} className="leading-relaxed">
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
              <div className="px-4 py-2 border-b border-slate-800 text-xs text-slate-400">
                Commented Python answer
              </div>
              <pre className="p-4 text-xs font-mono text-sky-100 overflow-x-auto leading-relaxed">
                {activeModule.realWorldStory.pythonAnswer}
              </pre>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">Dry run</h3>
              <ul className="space-y-1 text-xs font-mono text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
                {activeModule.realWorldStory.dryRun.map((line, i) => (
                  <li key={i} className="leading-relaxed">
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Concept & Real-world */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Core concept
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeModule.concept}
            </p>
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Real-world application
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {activeModule.realWorldApplication}
            </p>
          </div>
        </section>

        {/* How it works + pseudocode */}
        <section className="space-y-4">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            How it works
          </h2>
          <ol className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
            {activeModule.howItWorksSteps.map((step, i) => (
              <li key={i} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>

          <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-2 border-b border-slate-800 text-xs font-medium text-slate-400">
              Pseudocode
            </div>
            <pre className="p-4 text-xs sm:text-sm font-mono text-slate-100 overflow-x-auto leading-relaxed">
              {activeModule.pseudocode}
            </pre>
          </div>
        </section>

        {/* Python implementation */}
        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Python implementation (from scratch)
          </h2>
          <div className="bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-xl overflow-hidden">
            <div className="px-4 py-2 border-b border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>solution.py</span>
              <span>Python 3</span>
            </div>
            <pre className="p-4 text-xs sm:text-sm font-mono text-sky-100 overflow-x-auto leading-relaxed">
              {activeModule.pythonImplementation}
            </pre>
          </div>
        </section>

        {/* Complexity */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Time complexity
            </h3>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm tabular-nums font-mono">
              <div>
                <span className="text-slate-500 dark:text-slate-400 font-sans text-xs block">Best</span>
                <span className="text-slate-900 dark:text-slate-100 font-medium">{activeModule.timeComplexity.best}</span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 font-sans text-xs block">Average</span>
                <span className="text-slate-900 dark:text-slate-100 font-medium">{activeModule.timeComplexity.average}</span>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400 font-sans text-xs block">Worst</span>
                <span className="text-slate-900 dark:text-slate-100 font-medium">{activeModule.timeComplexity.worst}</span>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {activeModule.timeComplexity.explanation}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Space complexity
            </h3>
            <div className="font-mono text-sm font-medium text-slate-900 dark:text-slate-100">
              {activeModule.spaceComplexity.auxiliary}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {activeModule.spaceComplexity.explanation}
            </p>
          </div>
        </section>

        {/* Test Cases Table */}
        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Edge &amp; test cases
          </h2>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-2.5 px-4 font-medium">Case</th>
                  <th className="py-2.5 px-4 font-medium">Input</th>
                  <th className="py-2.5 px-4 font-medium">Expected</th>
                  <th className="py-2.5 px-4 font-medium">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {activeModule.lessonTestCases.map((tc, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 px-4 font-medium text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {tc.kind}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs text-slate-700 dark:text-slate-300">
                      {tc.input}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs text-sky-800 dark:text-sky-300">
                      {tc.expected}
                    </td>
                    <td className="py-2.5 px-4 text-slate-600 dark:text-slate-400">
                      {tc.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Optimized alternative + practice links */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
            <div className="text-xs text-sky-700 dark:text-sky-400 font-medium">
              Optimized alternative · {activeModule.optimizedAlternative.complexity}
            </div>
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              {activeModule.optimizedAlternative.title}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {activeModule.optimizedAlternative.description}
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Practice links
            </h3>
            <ul className="space-y-2">
              {activeModule.practiceLinks.map((link) => (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-sky-700 dark:text-sky-400 hover:underline"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Bottom completion & problem CTA */}
        <section className="bg-slate-100/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-600 dark:text-slate-400">
            Finished reading <span className="font-medium text-slate-900 dark:text-slate-100">{activeModule.title}</span>? Mark it complete or test your understanding in the problem judge.
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenProblem(activeModule.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 transition-colors"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Solve {activeModule.problem.title}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleToggleComplete()}
              disabled={savingComplete}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                isCompleted
                  ? 'bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500 text-white'
                  : 'bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white'
              }`}
            >
              {isCompleted ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <Circle className="w-3.5 h-3.5" />
              )}
              <span>{isCompleted ? 'Completed' : 'Mark lesson complete'}</span>
            </button>
          </div>
        </section>

        {/* Bottom Prev/Next Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-200 dark:border-slate-800">
          {prevMod ? (
            prevUnlocked ? (
              <button
                type="button"
                onClick={() => onSelectModule(prevMod.id)}
                className="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
              >
                ← Previous: {prevMod.title}
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Lock className="w-3.5 h-3.5" />
                Previous locked ({prevMod.difficulty})
              </span>
            )
          ) : (
            <div />
          )}
          {nextMod && (
            nextUnlocked ? (
              <button
                type="button"
                onClick={() => onSelectModule(nextMod.id)}
                className="text-sm font-medium text-sky-700 dark:text-sky-400 hover:underline"
              >
                Next: {nextMod.title} →
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400">
                <Lock className="w-3.5 h-3.5" />
                Next locked: {nextMod.title} ({getTierStatus(nextMod.difficulty, solvedCounts).requirementText})
              </span>
            )
          )}
        </div>
      </article>
    );
  }

  // Category & module catalog view
  const filteredCategories =
    selectedCategory === 'all'
      ? DSA_CATEGORIES
      : DSA_CATEGORIES.filter((c) => c.id === selectedCategory);

  return (
    <div className="space-y-8">
      <header className="space-y-2 max-w-2xl">
        <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
          Curriculum · {DSA_CATEGORIES.length} categories · {DSA_MODULES.length} active lessons
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Learn DSA in Python
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Master foundational and advanced algorithms step by step across all 18 curriculum categories—solve Easy problems first to unlock Intermediate (Medium), Strong (Hard), and Expert levels.
        </p>
      </header>

      <ProgressionRoadmapStrip solvedCounts={solvedCounts} />

      {/* Filter control */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
            selectedCategory === 'all'
              ? 'bg-sky-700 dark:bg-sky-600 text-white'
              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          All (18)
        </button>
        {DSA_CATEGORIES.filter(
          (c) => getModulesByCategory(c.id).length > 0 || Boolean(getStoryForCategory(c.id))
        ).map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              selectedCategory === cat.id
                ? 'bg-sky-700 dark:bg-sky-600 text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Category grid */}
      <div className="space-y-6">
        {filteredCategories.map((cat) => {
          const mods = getModulesByCategory(cat.id);
          const story = getStoryForCategory(cat.id);
          const hasContent = mods.length > 0;
          return (
            <section
              key={cat.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {String(cat.order).padStart(2, '0')}. {mods.length} {mods.length === 1 ? 'module' : 'modules'}
                    {story ? ' · Story available' : ''}
                  </div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {cat.name}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                    {cat.description}
                  </p>
                </div>
              </div>

              {story && (
                <RealWorldStorySection
                  story={story}
                  defaultOpen={selectedCategory === cat.id}
                  onOpenInPlayground={onOpenInPlayground}
                />
              )}

              {hasContent && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  {mods.map((mod) => {
                    const done = Boolean(progress[mod.id]?.lessonCompleted);
                    const solved = Boolean(progress[mod.id]?.solved);
                    const modTier = getTierStatus(mod.difficulty, solvedCounts);
                    const locked = !modTier.unlocked;
                    return (
                      <div
                        key={mod.id}
                        className={`border rounded-lg p-4 flex flex-col justify-between gap-3 transition-colors ${
                          locked
                            ? 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 opacity-85'
                            : 'border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-600'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span>
                              {mod.difficulty} · {mod.estimatedMinutes} min
                            </span>
                            {locked ? (
                              <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400 font-medium">
                                <Lock className="w-3.5 h-3.5" />
                                Locked
                              </span>
                            ) : (done || solved) ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-medium">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                {done && solved ? 'Mastered' : done ? 'Lesson done' : 'Solved'}
                              </span>
                            ) : null}
                          </div>
                          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                            {mod.title}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {mod.summary}
                          </p>
                        </div>

                        {locked ? (
                          <div className="pt-1 text-[11px] font-medium text-amber-800 dark:text-amber-300">
                            {modTier.requirementText}
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => onSelectModule(mod.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors"
                            >
                              <BookOpen className="w-3.5 h-3.5" />
                              <span>Read lesson</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenProblem(mod.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                              <Code2 className="w-3.5 h-3.5" />
                              <span>Problem</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
