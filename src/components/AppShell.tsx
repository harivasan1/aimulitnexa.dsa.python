import { ReactNode, useState } from 'react';
import {
  Home,
  LayoutDashboard,
  BookOpen,
  Code2,
  Eye,
  ListChecks,
  Gauge,
  TrendingUp,
  Info,
  Menu,
  X,
  Sun,
  Moon,
  LogOut,
  LogIn,
  Briefcase,
} from 'lucide-react';
import { PageRoute } from '../types/dsa';
import { useTheme } from '../lib/themeContext';
import { useProgress } from '../lib/progressStore';

interface AppShellProps {
  currentPage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onOpenAuthModal: (tab: 'signin' | 'login') => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: PageRoute; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'learn', label: 'Learn DSA', icon: BookOpen },
  { id: 'playground', label: 'Code Playground', icon: Code2 },
  { id: 'visualizer', label: 'Algorithm Visualizer', icon: Eye },
  { id: 'problems', label: 'Problem Bank', icon: ListChecks },
  { id: 'challenges', label: 'Real-World Challenges', icon: Briefcase },
  { id: 'benchmark', label: 'Benchmark Lab', icon: Gauge },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'about', label: 'About', icon: Info },
];

export function AppShell({ currentPage, onNavigate, onOpenAuthModal, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const {
    user,
    authReady,
    authError,
    profile,
    signOut,
    isGuest,
    showImportPrompt,
    importingGuest,
    importGuestProgress,
    dismissImportPrompt,
  } = useProgress();

  const handleNav = (page: PageRoute) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-sky-700 focus:text-white focus:text-xs focus:font-medium focus:outline-none"
      >
        Skip to main content
      </a>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static lg:z-auto ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Primary navigation"
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 rounded-lg"
          >
            <span className="w-8 h-8 rounded-full bg-white border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-07-21_at_17.38.19_854980fe.jpeg"
                alt="AIMultinexa logo"
                className="w-7 h-7 object-contain"
              />
            </span>
            <span className="font-display text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-100 block whitespace-nowrap">
              aimultinexa.dsa.learn
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-2 -mr-2 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom sidebar controls */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3 shrink-0">
          <div className="text-xs text-slate-500 dark:text-slate-400 px-1">
            {isGuest ? 'Guest mode · Saved locally' : `Signed in · Synced to cloud`}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>

          {authReady && (
            user ? (
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenAuthModal('signin')}
                  className="w-full flex items-center gap-2.5 text-left rounded-lg p-1.5 -mx-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  {profile.photoURL ? (
                    <img
                      src={profile.photoURL}
                      alt={profile.displayName}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-sky-100 dark:bg-sky-900/60 text-sky-800 dark:text-sky-200 flex items-center justify-center text-xs font-semibold shrink-0">
                      {profile.displayName.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                      {profile.displayName}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                      Streak: {profile.streak}d · Account
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => void signOut()}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onOpenAuthModal('signin')}
                  className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors whitespace-nowrap"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuthModal('login')}
                  className="flex-1 flex items-center justify-center px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <span>Log In</span>
                </button>
              </div>
            )
          )}

          {authError && (
            <p className="text-xs text-rose-700 dark:text-rose-400 break-words px-1">
              {authError}
            </p>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile header bar */}
        <header className="lg:hidden h-14 px-4 flex items-center justify-between gap-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="p-2 -ml-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="flex items-center gap-2 min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 rounded"
          >
            <span className="w-7 h-7 rounded-full bg-white border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-07-21_at_17.38.19_854980fe.jpeg"
                alt="AIMultinexa logo"
                className="w-6 h-6 object-contain"
              />
            </span>
            <span className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              aimultinexa.dsa.learn
            </span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="p-2 -mr-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </header>

        {/* Guest progress import banner */}
        {showImportPrompt && (
          <div className="mx-4 mt-4 lg:mx-8 lg:mt-6 bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Import your guest progress?
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                You have saved lessons or submissions in this browser. Merge them into your Google account now.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={dismissImportPrompt}
                disabled={importingGuest}
                className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 transition-colors"
              >
                Skip
              </button>
              <button
                type="button"
                onClick={() => void importGuestProgress()}
                disabled={importingGuest}
                className="px-4 py-1.5 text-xs font-medium rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors disabled:opacity-60"
              >
                {importingGuest ? 'Importing...' : 'Import Progress'}
              </button>
            </div>
          </div>
        )}

        <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 sm:px-6 lg:px-10 lg:py-8 focus:outline-none">
          {children}
        </main>
      </div>
    </div>
  );
}
