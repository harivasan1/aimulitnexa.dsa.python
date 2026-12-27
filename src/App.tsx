import { useCallback, useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ThemeProvider } from './lib/themeContext';
import { ProgressProvider } from './lib/progressStore';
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

export default function App() {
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
  const learningSeconds = useLearningTimer(page);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    applyRouteSeo(page);
    const meta = ROUTE_SEO[page];
    trackPageView(meta.path, meta.title);
  }, [page]);

  useEffect(() => {
    const onPopState = () => {
      setPage(routeFromPathname(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((next: PageRoute) => {
    setPage(next);
    syncBrowserPath(next);
    if (next === 'learn') {
      setSelectedModuleId(null);
    }
    if (next === 'problems') {
      setSelectedProblemId(null);
    }
    if (next === 'challenges') {
      setSelectedChallengeId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openModule = useCallback((moduleId: string) => {
    setSelectedModuleId(moduleId);
    setPage('learn');
    syncBrowserPath('learn');
    trackEvent('open_lesson', { module_id: moduleId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openProblem = useCallback((moduleId: string) => {
    setSelectedProblemId(moduleId);
    setPage('problems');
    syncBrowserPath('problems');
    trackEvent('open_problem', { module_id: moduleId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openChallenge = useCallback((challengeId: string) => {
    setSelectedChallengeId(challengeId);
    setPage('challenges');
    syncBrowserPath('challenges');
    trackEvent('open_challenge', { challenge_id: challengeId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openVisualizer = useCallback((algoId: string) => {
    setVisualizerAlgoId(algoId);
    setPage('visualizer');
    syncBrowserPath('visualizer');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openInPlayground = useCallback((code: string) => {
    setPlaygroundInitialCode(code);
    setPage('playground');
    syncBrowserPath('playground');
    trackEvent('open_playground_snippet');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAuthModal = useCallback((tab: 'signin' | 'login' = 'signin') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
    trackEvent('open_auth_modal', { tab });
  }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ProgressProvider>
          {page === 'home' ? (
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
            onClose={() => setAuthModalOpen(false)}
            onOpenDashboard={() => navigate('dashboard')}
          />
        </ProgressProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
