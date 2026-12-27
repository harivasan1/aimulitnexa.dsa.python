import { useCallback, useEffect, useRef, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ThemeProvider } from './lib/themeContext';
import { ProgressProvider, useProgress } from './lib/progressStore';
import { AppShell } from './components/AppShell';
import { AuthModal } from './components/AuthModal';
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { LearnPage } from './pages/LearnPage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { VisualizerPage } from './pages/VisualizerPage';
import { ProblemBankPage } from './pages/ProblemBankPage';
import { ChallengesPage } from './pages/ChallengesPage';
import { BenchmarkLabPage } from './pages/BenchmarkLabPage';
import { ProgressPage } from './pages/ProgressPage';
import { AboutPage } from './pages/AboutPage';
import { useLearningTimer } from './lib/learningTimer';
import { applyRouteSeo, ROUTE_SEO, routeFromPathname } from './lib/seo';
import { initAnalytics, trackEvent, trackPageView } from './lib/analytics';
import { PageRoute } from './types/dsa';

function syncBrowserPath(next: PageRoute) {
  if (typeof window === 'undefined') return;
  const targetPath = ROUTE_SEO[next].path;
  if (window.location.pathname !== targetPath) {
    try {
      window.history.pushState({ page: next }, '', targetPath);
    } catch {
      // Ignore history API restrictions in embedded sandboxes
    }
  }
}

type PendingDestination =
  | { kind: 'page'; page: PageRoute }
  | { kind: 'module'; moduleId: string }
  | { kind: 'problem'; moduleId: string }
  | { kind: 'challenge'; challengeId: string }
  | { kind: 'visualizer'; algoId: string }
  | { kind: 'playground'; code: string };

const PAGE_LABELS: Record<PageRoute, string> = {
  home: 'Home',
  dashboard: 'Dashboard',
  learn: 'Learn DSA courses',
  playground: 'Python Sandbox',
  visualizer: 'Algorithm Visualizer',
  problems: 'Problem Bank',
  challenges: 'Real-World Challenges',
  benchmark: 'Benchmark Lab',
  progress: 'Progress Analytics',
  about: 'About',
};

function AppContent() {
  const { user, authReady } = useProgress();
  const [page, setPage] = useState<PageRoute>(() =>
    typeof window !== 'undefined' ? routeFromPathname(window.location.pathname) : 'home'
  );
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(null);
  const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);
  const [visualizerAlgoId, setVisualizerAlgoId] = useState<string | null>(null);
  const [playgroundInitialCode, setPlaygroundInitialCode] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'signin' | 'login'>('signin');
  const [authReason, setAuthReason] = useState<string | null>(null);

  const pendingRef = useRef<PendingDestination | null>(null);
  const prevUserUidRef = useRef<string | null>(null);

  const learningSeconds = useLearningTimer(page);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    applyRouteSeo(page);
    const meta = ROUTE_SEO[page];
    trackPageView(meta.path, meta.title);
  }, [page]);

  const applyDestination = useCallback((dest: PendingDestination) => {
    if (dest.kind === 'page') {
      setPage(dest.page);
      syncBrowserPath(dest.page);
      if (dest.page === 'learn') setSelectedModuleId(null);
      if (dest.page === 'problems') setSelectedProblemId(null);
      if (dest.page === 'challenges') setSelectedChallengeId(null);
    } else if (dest.kind === 'module') {
      setSelectedModuleId(dest.moduleId);
      setPage('learn');
      syncBrowserPath('learn');
      trackEvent('open_lesson', { module_id: dest.moduleId });
    } else if (dest.kind === 'problem') {
      setSelectedProblemId(dest.moduleId);
      setPage('problems');
      syncBrowserPath('problems');
      trackEvent('open_problem', { module_id: dest.moduleId });
    } else if (dest.kind === 'challenge') {
      setSelectedChallengeId(dest.challengeId);
      setPage('challenges');
      syncBrowserPath('challenges');
      trackEvent('open_challenge', { challenge_id: dest.challengeId });
    } else if (dest.kind === 'visualizer') {
      setVisualizerAlgoId(dest.algoId);
      setPage('visualizer');
      syncBrowserPath('visualizer');
    } else if (dest.kind === 'playground') {
      setPlaygroundInitialCode(dest.code);
      setPage('playground');
      syncBrowserPath('playground');
      trackEvent('open_playground_snippet');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const requireAuth = useCallback(
    (dest: PendingDestination, label: string, tab: 'signin' | 'login' = 'signin') => {
      if (user) {
        applyDestination(dest);
        return true;
      }
      pendingRef.current = dest;
      setAuthReason(`Please sign in or sign up to access ${label}.`);
      setAuthModalTab(tab);
      setAuthModalOpen(true);
      trackEvent('auth_gate_blocked', { target: label });
      return false;
    },
    [user, applyDestination]
  );

  // React to auth transitions:
  // - If signed out (or landing signed-out on a protected URL): kick back to Home and clear workspace state.
  // - If signed in (from Home button or AuthModal): close modal and go inside!
  useEffect(() => {
    if (!authReady) return;
    const prevUid = prevUserUidRef.current;
    const nextUid = user?.uid ?? null;
    prevUserUidRef.current = nextUid;

    if (!user) {
      if (page !== 'home') {
        if (!pendingRef.current) {
          pendingRef.current = { kind: 'page', page };
        }
        const label = PAGE_LABELS[page] || 'the learning workspace';
        setPage('home');
        syncBrowserPath('home');
        setSelectedModuleId(null);
        setSelectedProblemId(null);
        setSelectedChallengeId(null);
        setVisualizerAlgoId(null);
        setPlaygroundInitialCode(null);
        setAuthReason(
          prevUid
            ? 'You have been signed out. Sign in again to re-enter your courses.'
            : `Please sign in or sign up to access ${label}.`
        );
        // Only auto-open login modal if they hit a protected URL while signed out (not on explicit sign-out)
        if (!prevUid) {
          setAuthModalTab('signin');
          setAuthModalOpen(true);
        }
      } else if (prevUid && !user) {
        // Explicit sign-out while already on Home
        setSelectedModuleId(null);
        setSelectedProblemId(null);
        setSelectedChallengeId(null);
        setVisualizerAlgoId(null);
        setPlaygroundInitialCode(null);
        pendingRef.current = null;
        setAuthReason(null);
        setAuthModalOpen(false);
      }
      return;
    }

    // Just signed in (null -> user)
    if (!prevUid && user) {
      const dest = pendingRef.current;
      pendingRef.current = null;
      setAuthReason(null);
      setAuthModalOpen(false);
      if (dest) {
        applyDestination(dest);
      } else if (page === 'home') {
        // When user clicks Sign In / Log In from Home, smoothly take them inside to Dashboard
        applyDestination({ kind: 'page', page: 'dashboard' });
      }
    }
  }, [authReady, user, page, applyDestination]);

  useEffect(() => {
    const onPopState = () => {
      const next = routeFromPathname(window.location.pathname);
      if (next !== 'home' && !user) {
        pendingRef.current = { kind: 'page', page: next };
        setAuthReason(`Please sign in or sign up to access ${PAGE_LABELS[next]}.`);
        setAuthModalTab('signin');
        setAuthModalOpen(true);
        setPage('home');
        syncBrowserPath('home');
        return;
      }
      setPage(next);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [user]);

  const navigate = useCallback(
    (next: PageRoute) => {
      if (next === 'home') {
        setPage('home');
        syncBrowserPath('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      requireAuth({ kind: 'page', page: next }, PAGE_LABELS[next]);
    },
    [requireAuth]
  );

  const openModule = useCallback(
    (moduleId: string) => {
      requireAuth({ kind: 'module', moduleId }, 'this DSA lesson');
    },
    [requireAuth]
  );

  const openProblem = useCallback(
    (moduleId: string) => {
      requireAuth({ kind: 'problem', moduleId }, 'the Problem Bank');
    },
    [requireAuth]
  );

  const openChallenge = useCallback(
    (challengeId: string) => {
      requireAuth({ kind: 'challenge', challengeId }, 'Real-World Challenges');
    },
    [requireAuth]
  );

  const openVisualizer = useCallback(
    (algoId: string) => {
      requireAuth({ kind: 'visualizer', algoId }, 'the Algorithm Visualizer');
    },
    [requireAuth]
  );

  const openInPlayground = useCallback(
    (code: string) => {
      requireAuth({ kind: 'playground', code }, 'the Python Sandbox');
    },
    [requireAuth]
  );

  const openAuthModal = useCallback((tab: 'signin' | 'login' = 'signin') => {
    setAuthReason(null);
    pendingRef.current = null;
    setAuthModalTab(tab);
    setAuthModalOpen(true);
    trackEvent('open_auth_modal', { tab });
  }, []);

  // Avoid flashing protected course pages before auth state is checked
  if (!authReady && page !== 'home') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 text-sm">
        Checking account session...
      </div>
    );
  }

  const showProtectedWorkspace = page !== 'home' && Boolean(user);

  return (
    <>
      {!showProtectedWorkspace ? (
        <HomePage
          onNavigate={navigate}
          onOpenModule={openModule}
          onOpenChallenge={openChallenge}
          onOpenAuthModal={openAuthModal}
        />
      ) : (
        <AppShell
          currentPage={page}
          onNavigate={navigate}
          onOpenAuthModal={openAuthModal}
        >
          {page === 'dashboard' && (
            <DashboardPage
              onNavigate={navigate}
              onOpenModule={openModule}
              onOpenProblem={openProblem}
              learningSeconds={learningSeconds}
            />
          )}
          {page === 'learn' && (
            <LearnPage
              selectedModuleId={selectedModuleId}
              onSelectModule={setSelectedModuleId}
              onOpenProblem={openProblem}
              onOpenVisualizer={openVisualizer}
              onOpenInPlayground={openInPlayground}
            />
          )}
          {page === 'playground' && (
            <PlaygroundPage initialCode={playgroundInitialCode} />
          )}
          {page === 'visualizer' && (
            <VisualizerPage initialAlgoId={visualizerAlgoId} />
          )}
          {page === 'problems' && (
            <ProblemBankPage
              selectedProblemId={selectedProblemId}
              onSelectProblem={setSelectedProblemId}
              onOpenLesson={openModule}
            />
          )}
          {page === 'challenges' && (
            <ChallengesPage
              onOpenInPlayground={openInPlayground}
              initialChallengeId={selectedChallengeId}
            />
          )}
          {page === 'benchmark' && <BenchmarkLabPage />}
          {page === 'progress' && (
            <ProgressPage
              onOpenModule={openModule}
              onOpenProblem={openProblem}
              learningSeconds={learningSeconds}
            />
          )}
          {page === 'about' && <AboutPage />}
        </AppShell>
      )}

      <AuthModal
        open={authModalOpen}
        initialTab={authModalTab}
        reasonMessage={authReason}
        onClose={() => {
          setAuthModalOpen(false);
          setAuthReason(null);
          pendingRef.current = null;
        }}
        onOpenDashboard={() => navigate('dashboard')}
      />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ProgressProvider>
          <AppContent />
        </ProgressProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
