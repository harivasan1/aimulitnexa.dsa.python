import { ArrowLeft, ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import { Difficulty } from '../types/dsa';
import {
  DifficultyCounts,
  getTierStatus,
  TIER_META,
  TIER_ORDER,
} from '../lib/progression';

interface TierLockScreenProps {
  targetDifficulty: Difficulty;
  itemTitle: string;
  solvedCounts: DifficultyCounts;
  backLabel: string;
  onBack: () => void;
  onGoToEasy?: () => void;
}

export function TierLockScreen({
  targetDifficulty,
  itemTitle,
  solvedCounts,
  backLabel,
  onBack,
  onGoToEasy,
}: TierLockScreenProps) {
  const status = getTierStatus(targetDifficulty, solvedCounts);
  const reqDiff = status.requiredDifficulty ?? 'Easy';
  const reqLabel = TIER_META[reqDiff].label;
  const pct =
    status.requiredCount > 0
      ? Math.min(100, Math.round((status.requiredSolved / status.requiredCount) * 100))
      : 100;

  return (
    <div className="max-w-xl mx-auto py-8 space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{backLabel}</span>
      </button>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8 space-y-5 text-center">
        <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 flex items-center justify-center mx-auto">
          <Lock className="w-5 h-5 text-amber-700 dark:text-amber-400" />
        </div>

        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-400">
            {TIER_META[targetDifficulty].label} Locked
          </div>
          <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {itemTitle}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            No skipping directly to stronger levels. First complete{' '}
            <span className="font-semibold text-slate-900 dark:text-slate-100">{reqLabel}</span>{' '}
            challenges to unlock this tier.
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2 text-left">
          <div className="flex items-center justify-between text-xs font-medium">
            <span className="text-slate-700 dark:text-slate-300">
              {TIER_META[reqDiff].shortLabel} solved requirement
            </span>
            <span className="tabular-nums text-slate-900 dark:text-slate-100">
              {status.requiredSolved} / {status.requiredCount}
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-600 to-indigo-600 transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {status.requirementText}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{backLabel}</span>
          </button>
          {onGoToEasy && (
            <button
              type="button"
              onClick={onGoToEasy}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white"
            >
              <span>Solve {TIER_META[reqDiff].shortLabel} first</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface ProgressionRoadmapStripProps {
  solvedCounts: DifficultyCounts;
  compact?: boolean;
}

export function ProgressionRoadmapStrip({
  solvedCounts,
  compact = false,
}: ProgressionRoadmapStripProps) {
  return (
    <div
      className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 ${
        compact ? '' : 'pt-1'
      }`}
      aria-label="Difficulty unlock progression"
    >
      {TIER_ORDER.map((tier, idx) => {
        const st = getTierStatus(tier, solvedCounts);
        const pct =
          st.requiredCount > 0
            ? Math.min(100, Math.round((st.requiredSolved / st.requiredCount) * 100))
            : 100;

        return (
          <div
            key={tier}
            className={`rounded-xl border p-3.5 space-y-2 ${
              st.unlocked
                ? 'bg-white dark:bg-slate-900 border-emerald-200 dark:border-emerald-900/70'
                : 'bg-slate-50/80 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Level {idx + 1}
              </span>
              {st.unlocked ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Open
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                  <Lock className="w-3.5 h-3.5" />
                  Locked
                </span>
              )}
            </div>

            <div>
              <div className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                {st.meta.label}
              </div>
              <div className="text-[11px] text-slate-600 dark:text-slate-400 tabular-nums mt-0.5">
                {st.solvedCount} solved
                {!st.unlocked && ` · Need ${st.requiredSolved}/${st.requiredCount} ${TIER_META[st.requiredDifficulty!].shortLabel}`}
              </div>
            </div>

            {!st.unlocked && (
              <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-amber-500 transition-all"
                  style={{ width: `${pct}%` }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
