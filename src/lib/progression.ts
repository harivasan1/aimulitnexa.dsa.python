import { DSA_MODULES } from '../data/modules';
import { ALL_CASE_STUDIES } from '../data/caseStudies';
import { ALL_CHALLENGES } from '../data/challenges';
import { Difficulty, ModuleProgressData } from '../types/dsa';

export const TIER_ORDER: Difficulty[] = ['Easy', 'Medium', 'Hard', 'Expert'];

export interface TierMeta {
  difficulty: Difficulty;
  label: string;
  shortLabel: string;
  subtitle: string;
  requiredDifficulty: Difficulty | null;
  requiredCount: number;
}

/**
 * Progressive Mastery Gates (no jumping straight to harder tiers):
 * - Easy: always open once signed in
 * - Medium (Intermediate): solve at least 2 Easy items
 * - Hard (Strong): solve at least 2 Medium items
 * - Expert (Master): solve at least 1 Hard item
 */
export const TIER_META: Record<Difficulty, TierMeta> = {
  Easy: {
    difficulty: 'Easy',
    label: 'Easy (Foundation)',
    shortLabel: 'Easy',
    subtitle: 'Build core Python logic and fundamental patterns first.',
    requiredDifficulty: null,
    requiredCount: 0,
  },
  Medium: {
    difficulty: 'Medium',
    label: 'Intermediate (Medium)',
    shortLabel: 'Intermediate',
    subtitle: 'Unlock after solving 2 Easy problems or case studies.',
    requiredDifficulty: 'Easy',
    requiredCount: 2,
  },
  Hard: {
    difficulty: 'Hard',
    label: 'Strong (Hard)',
    shortLabel: 'Strong',
    subtitle: 'Unlock after solving 2 Intermediate (Medium) problems or case studies.',
    requiredDifficulty: 'Medium',
    requiredCount: 2,
  },
  Expert: {
    difficulty: 'Expert',
    label: 'Master (Expert)',
    shortLabel: 'Expert',
    subtitle: 'Unlock after solving 1 Strong (Hard) problem or case study.',
    requiredDifficulty: 'Hard',
    requiredCount: 1,
  },
};

export interface DifficultyCounts {
  Easy: number;
  Medium: number;
  Hard: number;
  Expert: number;
}

/**
 * Deterministic difficulty tier for the 13 Featured Real-World Challenges
 * so they follow the exact same Easy -> Intermediate -> Strong progression.
 */
export function getFeaturedChallengeDifficulty(order: number): Difficulty {
  if (order <= 4) return 'Easy';
  if (order <= 9) return 'Medium';
  return 'Hard';
}

export function getSolvedCountsByDifficulty(
  progress: Record<string, ModuleProgressData>
): DifficultyCounts {
  const counts: DifficultyCounts = { Easy: 0, Medium: 0, Hard: 0, Expert: 0 };

  for (const mod of DSA_MODULES) {
    if (progress[mod.id]?.solved) {
      counts[mod.problem.difficulty] += 1;
    }
  }

  for (const cs of ALL_CASE_STUDIES) {
    if (progress[cs.id]?.solved) {
      counts[cs.difficulty] += 1;
    }
  }

  for (const ch of ALL_CHALLENGES) {
    if (progress[ch.id]?.solved) {
      counts[getFeaturedChallengeDifficulty(ch.order)] += 1;
    }
  }

  return counts;
}

export interface TierStatus {
  difficulty: Difficulty;
  meta: TierMeta;
  unlocked: boolean;
  solvedCount: number;
  requiredDifficulty: Difficulty | null;
  requiredSolved: number;
  requiredCount: number;
  remaining: number;
  requirementText: string;
}

export function getTierStatus(
  difficulty: Difficulty,
  solvedCounts: DifficultyCounts
): TierStatus {
  const meta = TIER_META[difficulty];
  if (!meta.requiredDifficulty || meta.requiredCount === 0) {
    return {
      difficulty,
      meta,
      unlocked: true,
      solvedCount: solvedCounts[difficulty],
      requiredDifficulty: null,
      requiredSolved: 0,
      requiredCount: 0,
      remaining: 0,
      requirementText: 'Unlocked',
    };
  }

  const reqDiff = meta.requiredDifficulty;
  const reqSolved = solvedCounts[reqDiff];
  const unlocked = reqSolved >= meta.requiredCount;
  const remaining = Math.max(0, meta.requiredCount - reqSolved);
  const reqLabel = TIER_META[reqDiff].shortLabel;

  return {
    difficulty,
    meta,
    unlocked,
    solvedCount: solvedCounts[difficulty],
    requiredDifficulty: reqDiff,
    requiredSolved: reqSolved,
    requiredCount: meta.requiredCount,
    remaining,
    requirementText: unlocked
      ? 'Unlocked'
      : `Solve ${remaining} more ${reqLabel} (${reqSolved}/${meta.requiredCount}) to unlock`,
  };
}

export function isDifficultyUnlocked(
  difficulty: Difficulty,
  progress: Record<string, ModuleProgressData>
): boolean {
  const counts = getSolvedCountsByDifficulty(progress);
  return getTierStatus(difficulty, counts).unlocked;
}

export function getHighestUnlockedDifficulty(
  progress: Record<string, ModuleProgressData>
): Difficulty {
  const counts = getSolvedCountsByDifficulty(progress);
  let highest: Difficulty = 'Easy';
  for (const tier of TIER_ORDER) {
    if (getTierStatus(tier, counts).unlocked) {
      highest = tier;
    }
  }
  return highest;
}

/**
 * Returns the next recommended unlocked & unsolved module (never recommends a locked module).
 */
export function getNextUnlockedModule(progress: Record<string, ModuleProgressData>) {
  const counts = getSolvedCountsByDifficulty(progress);
  const unlockedModules = DSA_MODULES.filter(
    (m) => getTierStatus(m.problem.difficulty, counts).unlocked
  );

  // Prefer the lowest-difficulty unsolved module so learners progress cleanly Easy -> Medium -> Hard
  for (const tier of TIER_ORDER) {
    const candidate = unlockedModules.find(
      (m) => m.problem.difficulty === tier && !progress[m.id]?.solved
    );
    if (candidate) return candidate;
  }

  return unlockedModules.find((m) => !progress[m.id]?.lessonCompleted) ?? unlockedModules[0] ?? DSA_MODULES[0];
}
