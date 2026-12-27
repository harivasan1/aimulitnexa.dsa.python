import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Code2,
  Play,
  Send,
  XCircle,
  AlertTriangle,
  Clock,
  RotateCcw,
  Search,
  Layers,
  Sparkles,
  Lock,
} from 'lucide-react';
import { ALL_CHALLENGES, getChallengeById } from '../data/challenges';
import {
  ALL_CASE_STUDIES,
  CASE_STUDY_TRACKS,
  getCaseStudyById,
} from '../data/caseStudies';
import { RealWorldChallenge } from '../types/challenge';
import { Difficulty } from '../types/dsa';
import { CodeEditor } from '../components/CodeEditor';
import { ProgressionRoadmapStrip, TierLockScreen } from '../components/TierLockScreen';
import {
  getFeaturedChallengeDifficulty,
  getSolvedCountsByDifficulty,
  getTierStatus,
} from '../lib/progression';
import { useProgress } from '../lib/progressStore';
import { JudgeResult, pyodideClient } from '../lib/pyodideClient';

interface ChallengesPageProps {
  onOpenInPlayground: (code: string) => void;
  initialChallengeId?: string | null;
}

type LibraryView = 'case-studies' | 'featured';

const DIFFICULTY_OPTIONS: Array<'All' | Difficulty> = ['All', 'Easy', 'Medium', 'Hard'];

const DIFFICULTY_BADGE: Record<Difficulty, string> = {
  Easy: 'text-emerald-700 dark:text-emerald-400',
  Medium: 'text-amber-700 dark:text-amber-400',
  Hard: 'text-rose-700 dark:text-rose-400',
  Expert: 'text-purple-700 dark:text-purple-400',
};

export function ChallengesPage({ onOpenInPlayground, initialChallengeId }: ChallengesPageProps) {
  const { progress, recordSubmission } = useProgress();
  const [selectedId, setSelectedId] = useState<string | null>(initialChallengeId ?? null);
  const [viewMode, setViewMode] = useState<LibraryView>(() =>
    initialChallengeId && getChallengeById(initialChallengeId) ? 'featured' : 'case-studies'
  );
  const [activeTrackId, setActiveTrackId] = useState<string>('track-01');
  const [difficulty, setDifficulty] = useState<'All' | Difficulty>('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    setSelectedId(initialChallengeId ?? null);
    if (initialChallengeId && getChallengeById(initialChallengeId)) {
      setViewMode('featured');
    } else if (initialChallengeId && getCaseStudyById(initialChallengeId)) {
      setViewMode('case-studies');
    }
  }, [initialChallengeId]);

  const solvedCounts = useMemo(() => getSolvedCountsByDifficulty(progress), [progress]);

  const activeFeatured = selectedId ? getChallengeById(selectedId) : undefined;
  const activeCaseStudy = selectedId ? getCaseStudyById(selectedId) : undefined;
  const activeChallenge = activeFeatured ?? activeCaseStudy;
  const activeDifficulty: Difficulty | undefined = activeCaseStudy
    ? activeCaseStudy.difficulty
    : activeFeatured
      ? getFeaturedChallengeDifficulty(activeFeatured.order)
      : undefined;

  const activeTrackMeta = useMemo(
    () => CASE_STUDY_TRACKS.find((t) => t.id === activeTrackId) ?? null,
    [activeTrackId]
  );

  const filteredCaseStudies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ALL_CASE_STUDIES.filter((cs) => {
      if (activeTrackId !== 'all' && cs.trackId !== activeTrackId) return false;
      if (difficulty !== 'All' && cs.difficulty !== difficulty) return false;
      if (!q) return true;
      const num = String(cs.order).padStart(3, '0');
      return (
        num.includes(q) ||
        cs.title.toLowerCase().includes(q) ||
        cs.pattern.toLowerCase().includes(q) ||
        cs.summary.toLowerCase().includes(q)
      );
    });
  }, [activeTrackId, difficulty, query]);

  if (activeChallenge && activeDifficulty) {
    const tier = getTierStatus(activeDifficulty, solvedCounts);
    if (!tier.unlocked) {
      return (
        <TierLockScreen
          targetDifficulty={activeDifficulty}
          itemTitle={activeChallenge.title}
          solvedCounts={solvedCounts}
          backLabel="All challenges"
          onBack={() => setSelectedId(null)}
          onGoToEasy={() => {
            setSelectedId(null);
            setViewMode('case-studies');
            setActiveTrackId('all');
            setDifficulty('Easy');
          }}
        />
      );
    }

    return (
      <ChallengeDetailView
        challenge={activeChallenge}
        onBack={() => setSelectedId(null)}
        onOpenInPlayground={onOpenInPlayground}
        onRecordSubmission={recordSubmission}
      />
    );
  }

  const readyFeaturedCount = ALL_CHALLENGES.filter((c) => c.ready).length;

  return (
    <div className="space-y-7">
      <header className="space-y-3 max-w-3xl">
        <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
          {ALL_CASE_STUDIES.length} engineering case studies across {CASE_STUDY_TRACKS.length} tracks · {readyFeaturedCount} featured systems open
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          Real-World Challenges &amp; Case Studies
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          Apply data structures and algorithms to realistic software engineering scenarios. Solve Easy cases first to unlock Intermediate (Medium) and Strong (Hard) levels—no skipping straight to harder tiers.
        </p>

        {/* View switcher */}
        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-slate-900 p-1 gap-1">
          <button
            type="button"
            onClick={() => setViewMode('case-studies')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              viewMode === 'case-studies'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Case Studies ({ALL_CASE_STUDIES.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('featured')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              viewMode === 'featured'
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Featured Systems ({readyFeaturedCount})</span>
          </button>
        </div>
      </header>

      <ProgressionRoadmapStrip solvedCounts={solvedCounts} />

      {viewMode === 'case-studies' ? (
        <div className="space-y-5">
          {/* Track selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => setActiveTrackId('all')}
              className={`text-left px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors ${
                activeTrackId === 'all'
                  ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-200'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              All 10 Tracks (001–200)
            </button>
            {CASE_STUDY_TRACKS.map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => setActiveTrackId(track.id)}
                className={`text-left px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors ${
                  activeTrackId === track.id
                    ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-200'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                {track.label}
              </button>
            ))}
          </div>

          {/* Search & difficulty toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by #ID, title, pattern, or summary..."
                className="w-full pl-9 pr-3 py-1.5 text-xs sm:text-sm rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {DIFFICULTY_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDifficulty(opt)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                    difficulty === opt
                      ? 'border-sky-600 bg-sky-700 text-white dark:bg-sky-600'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {opt}
                </button>
              ))}
              <span className="ml-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {filteredCaseStudies.length} shown
              </span>
            </div>
          </div>

          {activeTrackMeta && (
            <div className="border-l-2 border-sky-600 pl-3.5 py-0.5 space-y-0.5">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                {activeTrackMeta.label}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {activeTrackMeta.description}
              </p>
            </div>
          )}

          {filteredCaseStudies.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">
              No case studies match your current filter. Try clearing the search or switching tracks.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {filteredCaseStudies.map((cs) => {
                const tier = getTierStatus(cs.difficulty, solvedCounts);
                const locked = !tier.unlocked;
                const solved = Boolean(progress[cs.id]?.solved);
                return (
                  <section
                    key={cs.id}
                    className={`border rounded-xl p-4 flex flex-col justify-between gap-3 transition-colors ${
                      locked
                        ? 'bg-slate-50/80 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-85'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-600'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-mono tabular-nums">
                          #{String(cs.order).padStart(3, '0')} · {cs.pattern}
                        </span>
                        <span className={`font-semibold whitespace-nowrap ${DIFFICULTY_BADGE[cs.difficulty]}`}>
                          {cs.difficulty}
                        </span>
                      </div>
                      <h3 className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                        {cs.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                        {cs.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      {locked ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                          <span>{tier.requirementText}</span>
                        </span>
                      ) : (
                        <>
                          {solved ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Solved
                            </span>
                          ) : (
                            <span className="font-mono text-[11px] text-slate-500 dark:text-slate-500 truncate max-w-[150px]">
                              {cs.entryFunction}()
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => setSelectedId(cs.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                          >
                            <span>{solved ? 'Review' : 'Solve'}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ALL_CHALLENGES.map((item) => {
            const diff = getFeaturedChallengeDifficulty(item.order);
            const tier = getTierStatus(diff, solvedCounts);
            const locked = !tier.unlocked;
            const solved = Boolean(progress[item.id]?.solved);
            return (
              <section
                key={item.id}
                className={`border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                  locked
                    ? 'bg-slate-50/80 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-85'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-600'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="tabular-nums">
                      {String(item.order).padStart(2, '0')} · {item.domain}
                    </span>
                    <span className={`font-semibold whitespace-nowrap ${DIFFICULTY_BADGE[diff]}`}>
                      {diff}
                    </span>
                  </div>
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.summary}
                  </p>
                </div>

                {locked ? (
                  <div className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 dark:text-amber-400 pt-1">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>{tier.requirementText}</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
                    >
                      <span>{solved ? 'Review challenge' : 'Open challenge'}</span>
                    </button>
                    {solved && (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Solved
                      </span>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

interface ChallengeDetailViewProps {
  challenge: RealWorldChallenge;
  onBack: () => void;
  onOpenInPlayground: (code: string) => void;
  onRecordSubmission: (params: {
    moduleId: string;
    code: string;
    verdict: 'Accepted' | 'Wrong Answer' | 'Runtime Error' | 'Time Limit Exceeded';
    passed: number;
    total: number;
    runtimeMs: number;
  }) => Promise<void>;
}

function ChallengeDetailView({
  challenge,
  onBack,
  onOpenInPlayground,
  onRecordSubmission,
}: ChallengeDetailViewProps) {
  const [code, setCode] = useState(challenge.pythonCode);
  const [runningMode, setRunningMode] = useState<'sample' | 'submit' | null>(null);
  const [workerStatus, setWorkerStatus] = useState('');
  const [judgeResult, setJudgeResult] = useState<JudgeResult | null>(null);
  const [isSubmitResult, setIsSubmitResult] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setCode(challenge.pythonCode);
    setJudgeResult(null);
    setErrorMsg('');
  }, [challenge.id, challenge.pythonCode]);

  useEffect(() => {
    return pyodideClient.onStatus(setWorkerStatus);
  }, []);

  const runJudge = async (mode: 'sample' | 'submit') => {
    setRunningMode(mode);
    setErrorMsg('');
    setIsSubmitResult(mode === 'submit');
    try {
      const res = await pyodideClient.judgeSolution({
        code,
        entryFunction: challenge.entryFunction,
        visibleTests: challenge.visibleTests,
        extraTests: mode === 'submit' ? challenge.extraTests : [],
        timeoutMs: 4000,
      });
      setJudgeResult(res);
      if (mode === 'submit') {
        await onRecordSubmission({
          moduleId: challenge.id,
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

  return (
    <article className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 rounded"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All challenges</span>
        </button>

        <button
          type="button"
          onClick={() => onOpenInPlayground(code)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>Open in Playground</span>
        </button>
      </div>

      <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Challenge {challenge.order} · {challenge.domain} · Entry function:{' '}
          <span className="font-mono text-sky-700 dark:text-sky-400">{challenge.entryFunction}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
          {challenge.title}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-3xl">
          {challenge.businessStory}
        </p>
      </header>

      {/* Requirements & Constraints */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Requirements
          </h2>
          <ul className="list-disc list-inside space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
            {challenge.requirements.map((req, idx) => (
              <li key={idx} className="leading-relaxed">
                {req}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Constraints
          </h2>
          <ul className="list-disc list-inside space-y-1.5 text-xs font-mono text-slate-700 dark:text-slate-300">
            {challenge.constraints.map((c, idx) => (
              <li key={idx} className="leading-relaxed">
                {c}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Data Structures & Why */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Suggested data structures and why
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {challenge.dataStructures.map((ds, idx) => (
            <div
              key={idx}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1"
            >
              <h3 className="font-mono text-sm font-semibold text-sky-800 dark:text-sky-300">
                {ds.name}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {ds.why}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Step-by-step design & sample I/O */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Step-by-step solution
          </h2>
          <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 dark:text-slate-300">
            {challenge.solutionSteps.map((step, idx) => (
              <li key={idx} className="leading-relaxed">
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Sample input &amp; output
          </h2>
          <div className="space-y-2 text-xs font-mono">
            <div>
              <div className="font-sans text-slate-500 dark:text-slate-400 mb-1">Input</div>
              <pre className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 overflow-x-auto whitespace-pre-wrap">
                {challenge.sampleInput}
              </pre>
            </div>
            <div>
              <div className="font-sans text-slate-500 dark:text-slate-400 mb-1">Output</div>
              <pre className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sky-800 dark:text-sky-300 overflow-x-auto whitespace-pre-wrap">
                {challenge.sampleOutput}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Python Editor & Judge */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Complete Python implementation &amp; judge
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Practice mode: runs in your browser · {challenge.visibleTests.length} visible +{' '}
              {challenge.extraTests.length} hidden edge-case tests
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setCode(challenge.pythonCode);
                setJudgeResult(null);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => void runJudge('sample')}
              disabled={runningMode !== null}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-sky-600 dark:border-sky-500 text-sky-800 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/60 disabled:opacity-60"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{runningMode === 'sample' ? 'Running...' : 'Run sample tests'}</span>
            </button>
            <button
              type="button"
              onClick={() => void runJudge('submit')}
              disabled={runningMode !== null}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-medium rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{runningMode === 'submit' ? 'Judging...' : 'Run all tests'}</span>
            </button>
          </div>
        </div>

        {workerStatus && (
          <div className="text-xs text-sky-800 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 rounded-lg px-4 py-2">
            {workerStatus}
          </div>
        )}

        <CodeEditor value={code} onChange={setCode} height="380px" />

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

            {judgeResult.visibleResults.length > 0 && (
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
                    <div className="font-mono text-slate-700 dark:text-slate-300 break-words">
                      In: {vr.inputDisplay}
                    </div>
                    <div className="font-mono text-slate-700 dark:text-slate-300 break-words">
                      Exp: {vr.expected} · Got: {vr.actual}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {isSubmitResult && judgeResult.extraTotal > 0 && (
              <div className="text-xs text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-3 flex items-center justify-between">
                <span>Hidden edge-case tests (inputs and expected outputs omitted)</span>
                <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                  {judgeResult.extraPassed} / {judgeResult.extraTotal} passed
                </span>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Performance Measurement & Optimization */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
              Performance measurement
            </h2>
            <button
              type="button"
              onClick={() => onOpenInPlayground(`${challenge.pythonCode}\n\n${challenge.benchmarkSnippet}`)}
              className="text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
            >
              Run in Playground
            </button>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {challenge.performanceNote}
          </p>
          <pre className="p-3 bg-slate-900 rounded-lg text-xs font-mono text-sky-100 overflow-x-auto leading-relaxed">
            {challenge.benchmarkSnippet}
          </pre>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            Optimization explanation
          </h2>
          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            {challenge.optimizationExplanation}
          </p>
        </div>
      </section>
    </article>
  );
}
