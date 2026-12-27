import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  LogIn,
  LogOut,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useProgress } from '../lib/progressStore';
import { DSA_MODULES } from '../data/modules';

const LOGO_URL = '/assets/aistudio/WhatsApp_Image_2026-07-21_at_17.38.19_854980fe.jpeg';

interface AuthModalProps {
  open: boolean;
  initialTab?: 'signin' | 'login';
  reasonMessage?: string | null;
  onClose: () => void;
  onOpenDashboard?: () => void;
}

export function AuthModal({
  open,
  initialTab = 'signin',
  reasonMessage,
  onClose,
  onOpenDashboard,
}: AuthModalProps) {
  const [tab, setTab] = useState<'signin' | 'login'>(initialTab);
  const [busy, setBusy] = useState(false);
  const {
    user,
    profile,
    progress,
    authError,
    signIn,
    signOut,
    showImportPrompt,
    importingGuest,
    importGuestProgress,
    dismissImportPrompt,
  } = useProgress();

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const lessonsCompleted = DSA_MODULES.filter((m) => progress[m.id]?.lessonCompleted).length;
  const problemsSolved = DSA_MODULES.filter((m) => progress[m.id]?.solved).length;

  const handleGoogleAuth = async () => {
    setBusy(true);
    try {
      await signIn();
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOut();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-6 space-y-5 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Close account dialog"
        >
          <X className="w-4 h-4" />
        </button>

        {user ? (
          <div className="space-y-5">
            <div className="flex items-center gap-3.5 pr-8">
              {profile.photoURL ? (
                <img
                  src={profile.photoURL}
                  alt={profile.displayName}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-800 dark:text-indigo-200 flex items-center justify-center text-base font-semibold shrink-0">
                  {profile.displayName.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h2
                  id="auth-modal-title"
                  className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 truncate"
                >
                  {profile.displayName}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {user.email || 'Signed in with Google'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center border-y border-slate-200 dark:border-slate-800 py-4">
              <div>
                <div className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {lessonsCompleted}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Lessons</div>
              </div>
              <div>
                <div className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {problemsSolved}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Solved</div>
              </div>
              <div>
                <div className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                  {profile.streak}d
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Streak</div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Progress, submissions, and benchmarks sync automatically to Cloud Firestore.</span>
            </div>

            {showImportPrompt && (
              <div className="bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 rounded-xl p-3.5 space-y-2.5">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Import your previous local progress?
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Local lessons or submissions were found in this browser. Merge them into your Google account now.
                </p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void importGuestProgress()}
                    disabled={importingGuest}
                    className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors disabled:opacity-60"
                  >
                    {importingGuest ? 'Importing...' : 'Import Progress'}
                  </button>
                  <button
                    type="button"
                    onClick={dismissImportPrompt}
                    disabled={importingGuest}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors"
                  >
                    Skip
                  </button>
                </div>
              </div>
            )}

            {authError && (
              <p className="text-xs text-rose-700 dark:text-rose-400 break-words">
                {authError}
              </p>
            )}

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              {onOpenDashboard && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenDashboard();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white transition-colors whitespace-nowrap"
                >
                  <span>Open Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => void handleSignOut()}
                disabled={busy}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors whitespace-nowrap disabled:opacity-60"
              >
                <LogOut className="w-4 h-4" />
                <span>{busy ? 'Signing out...' : 'Sign Out'}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center gap-3 pr-8">
              <span className="w-10 h-10 rounded-full bg-white border border-slate-200 dark:border-slate-700 flex items-center justify-center p-1.5 shrink-0">
                <img
                  src={LOGO_URL}
                  alt="AIMultinexa AN Logo"
                  className="w-full h-full object-contain"
                />
              </span>
              <div>
                <h2
                  id="auth-modal-title"
                  className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100"
                >
                  {tab === 'signin' ? 'Sign up / Sign in to start' : 'Log in to continue'}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Required to enter courses, judge, and challenges
                </p>
              </div>
            </div>

            {reasonMessage && (
              <div className="bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-xl px-3.5 py-2.5 text-xs font-medium text-amber-900 dark:text-amber-200">
                {reasonMessage}
              </div>
            )}

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setTab('signin')}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  tab === 'signin'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Sign Up / Sign In
              </button>
              <button
                type="button"
                onClick={() => setTab('login')}
                className={`flex-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  tab === 'login'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Log In
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <div className="flex items-start gap-2.5">
                <Cloud className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                <span>
                  {tab === 'signin'
                    ? 'Create or connect your Google account to enter all lessons, Python sandbox, and progressive challenges.'
                    : 'Welcome back. Log in with your Google account to restore your unlocked level, solved count, and streak.'}
                </span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span>
                  Learning follows strict Easy → Intermediate → Strong unlocking so every level builds solid fundamentals.
                </span>
              </div>
            </div>

            {authError && (
              <p className="text-xs text-rose-700 dark:text-rose-400 break-words">
                {authError}
              </p>
            )}

            <button
              type="button"
              onClick={() => void handleGoogleAuth()}
              disabled={busy}
              className="w-full inline-flex items-center justify-center gap-2.5 px-4 py-2.5 text-sm font-medium rounded-lg bg-gradient-to-r from-indigo-700 to-sky-600 hover:from-indigo-800 hover:to-sky-700 text-white shadow-sm transition-all whitespace-nowrap disabled:opacity-60"
            >
              <LogIn className="w-4 h-4" />
              <span>
                {busy
                  ? 'Connecting to Google...'
                  : tab === 'signin'
                    ? 'Continue with Google'
                    : 'Log in with Google'}
              </span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              Stay on Home page
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
