import { useEffect, useState } from 'react';
import { PageRoute } from '../types/dsa';

const STORAGE_KEY = 'aimultinexa_dsa_learning_seconds_v1';
const ACTIVE_PAGES = new Set<PageRoute>([
  'learn',
  'playground',
  'visualizer',
  'problems',
  'benchmark',
]);

export function readLearningSeconds(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

export function formatLearningTime(totalSeconds: number): string {
  if (totalSeconds <= 0) return '0 min';
  const hours = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  if (hours > 0) return `${hours}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export function useLearningTimer(currentPage: PageRoute): number {
  const [seconds, setSeconds] = useState<number>(() => readLearningSeconds());

  useEffect(() => {
    if (!ACTIVE_PAGES.has(currentPage)) return;
    const interval = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      setSeconds((prev) => {
        const next = prev + 1;
        try {
          window.localStorage.setItem(STORAGE_KEY, String(next));
        } catch {
          // Ignore storage quota errors
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [currentPage]);

  return seconds;
}
