import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  BookOpen,
  Braces,
  CalendarCheck,
  Code2,
  Cpu,
  ExternalLink,
  Eye,
  Gauge,
  Globe,
  ListChecks,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Network,
  Play,
  Rocket,
  Search,
  Sun,
  User,
  X,
} from 'lucide-react';
import { DSA_MODULES } from '../data/modules';
import { DSA_CATEGORIES } from '../data/categories';
import { ACTIVE_CHALLENGES, ALL_CHALLENGES } from '../data/challenges';
import { useProgress } from '../lib/progressStore';
import { useTheme } from '../lib/themeContext';
import { PageRoute } from '../types/dsa';

const LOGO_URL = '/assets/aistudio/WhatsApp_Image_2026-07-21_at_17.38.19_854980fe.jpeg';
const MAIN_WEBSITE_URL = 'https://aimultinexa.vercel.app/';

interface HomePageProps {
  onNavigate: (page: PageRoute) => void;
  onOpenModule: (moduleId: string) => void;
  onOpenChallenge: (challengeId: string) => void;
  onOpenAuthModal: (tab: 'signin' | 'login') => void;
}

const TOPIC_STRIP: {
  label: string;
  sublabel: string;
  icon: typeof Search;
  color: string;
  page: PageRoute;
}[] = [
  { label: 'Searching', sublabel: 'Linear & Binary', icon: Search, color: 'text-violet-600 dark:text-violet-400', page: 'learn' },
  { label: 'Sorting', sublabel: '6 Algorithms', icon: ArrowUpDown, color: 'text-blue-600 dark:text-blue-400', page: 'visualizer' },
  { label: 'Arrays & Hashing', sublabel: 'Core Patterns', icon: Braces, color: 'text-indigo-600 dark:text-indigo-400', page: 'learn' },
  { label: 'Trees & Graphs', sublabel: 'BFS, DFS, Paths', icon: Network, color: 'text-sky-600 dark:text-sky-400', page: 'visualizer' },
  { label: 'Python Sandbox', sublabel: 'Pyodide 3.12', icon: Code2, color: 'text-blue-700 dark:text-sky-400', page: 'playground' },
  { label: 'Problem Judge', sublabel: 'Hidden Edge Tests', icon: ListChecks, color: 'text-violet-700 dark:text-violet-400', page: 'problems' },
  { label: 'Benchmark Lab', sublabel: 'Timing & Memory', icon: Gauge, color: 'text-indigo-700 dark:text-indigo-400', page: 'benchmark' },
  { label: 'Challenges', sublabel: 'Real-World Cases', icon: Rocket, color: 'text-purple-700 dark:text-purple-400', page: 'challenges' },
];

type ResearchTrack =
  | {
      index: string;
      title: string;
      description: string;
      actionLabel: string;
      page: PageRoute;
      href?: undefined;
    }
  | {
      index: string;
      title: string;
      description: string;
      actionLabel: string;
      href: string;
      page?: undefined;
    };

const RESEARCH_TRACKS: ResearchTrack[] = [
  {
    index: '01',
    title: 'Browser-Side WebAssembly Execution',
    description:
      'Running full Python 3.12 via Pyodide 0.27.5 inside an isolated Web Worker with execution timeouts, output caps, and zero remote server latency.',
    actionLabel: 'Open Python Sandbox',
    page: 'playground',
  },
  {
    index: '02',
    title: 'Empirical Complexity Benchmarking',
    description:
      'Measuring median runtime and Python tracemalloc allocations across growing input sizes (100, 1,000, and 10,000) to verify asymptotic claims firsthand.',
    actionLabel: 'Open Benchmark Lab',
    page: 'benchmark',
  },
  {
    index: '03',
    title: 'Step-by-Step State Visualization',
    description:
      'Recording exact algorithm execution traces for searching, six sorting methods, stacks, queues, binary tree traversals, and graph BFS/DFS.',
    actionLabel: 'Open Visualizer',
    page: 'visualizer',
  },
  {
    index: '04',
    title: 'Applied AI & Modern Systems',
    description:
      'Connecting foundational data structures and clean algorithmic logic to modern software engineering, AI tooling, and scalable backend patterns.',
    actionLabel: 'Visit Main Website',
    href: MAIN_WEBSITE_URL,
  },
];

const CONNECT_LINKS = [
  { label: 'Main Website', handle: 'aimultinexa.vercel.app', url: MAIN_WEBSITE_URL },
  { label: 'GitHub', handle: 'github.com/harivasan1', url: 'https://github.com/harivasan1' },
  { label: 'YouTube', handle: '@AIMultiNexa', url: 'https://www.youtube.com/@AIMultiNexa' },
  { label: 'Instagram', handle: '@aimultinexa', url: 'https://www.instagram.com/aimultinexa/' },
];

export function HomePage({
  onNavigate,
  onOpenModule,
  onOpenChallenge,
  onOpenAuthModal,
}: HomePageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, profile, progress, authReady, signOut } = useProgress();
  const { theme, toggleTheme } = useTheme();

  const totalModules = DSA_MODULES.length;
  const lessonsCompleted = DSA_MODULES.filter((m) => progress[m.id]?.lessonCompleted).length;
  const problemsSolved = DSA_MODULES.filter((m) => progress[m.id]?.solved).length;
  const nextModule =
    DSA_MODULES.find((m) => !progress[m.id]?.lessonCompleted) ||
    DSA_MODULES.find((m) => !progress[m.id]?.solved) ||
    DSA_MODULES[0];

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <a
        href="#home-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-sky-700 focus:text-white focus:text-xs focus:font-medium focus:outline-none"
      >
        Skip to main content
      </a>

      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 h-16 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="h-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 rounded-lg"
          >
            <span className="w-8 h-8 rounded-full bg-white border border-slate-200 dark:border-slate-700 overflow-hidden flex items-center justify-center shrink-0">
              <img
                src={LOGO_URL}
                alt="AIMultinexa AN Logo"
                className="w-7 h-7 object-contain"
              />
            </span>
            <span className="font-display text-base sm:text-lg font-bold tracking-tight">
              <span className="text-slate-950 dark:text-white">aimultinexa</span>
              <span className="bg-gradient-to-r from-violet-700 via-indigo-600 to-sky-600 dark:from-violet-400 dark:via-indigo-400 dark:to-sky-400 bg-clip-text text-transparent">
                .dsa.python
              </span>
            </span>
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300"
            aria-label="Home navigation"
          >
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Learn DSA
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('projects')}
              className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Projects
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('research')}
              className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Research
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="hover:text-slate-950 dark:hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Contact
            </button>
          </nav>

          {/* Zone 3: Primary Account / Theme Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {authReady && (
              user ? (
                <button
                  type="button"
                  onClick={() => onOpenAuthModal('signin')}
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  {profile.photoURL ? (
                    <img
                      src={profile.photoURL}
                      alt={profile.displayName}
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  )}
                  <span className="max-w-[110px] truncate">{profile.displayName}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenAuthModal('signin')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-gradient-to-r from-indigo-700 to-sky-600 hover:from-indigo-800 hover:to-sky-700 text-white shadow-sm transition-all whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign in</span>
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 space-y-1 shadow-lg">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('dashboard');
              }}
              className="block w-full text-left px-3 py-2 text-sm font-medium rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('learn');
              }}
              className="block w-full text-left px-3 py-2 text-sm font-medium rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Learn DSA
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('projects')}
              className="block w-full text-left px-3 py-2 text-sm font-medium rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Projects
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('research')}
              className="block w-full text-left px-3 py-2 text-sm font-medium rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Research
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('contact')}
              className="block w-full text-left px-3 py-2 text-sm font-medium rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Contact
            </button>
            {authReady && (
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex gap-2">
                {user ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      void signOut();
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAuthModal('signin');
                      }}
                      className="flex-1 px-3 py-2 text-xs font-medium rounded-lg bg-indigo-700 text-white"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        onOpenAuthModal('login');
                      }}
                      className="flex-1 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                    >
                      Log In
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </header>

      <main id="home-main" tabIndex={-1} className="flex-1 focus:outline-none">
        {/* Centered Motion-Design Hero */}
        <section className="relative overflow-hidden bg-gradient-to-b from-white via-sky-50/60 to-violet-50/70 dark:from-slate-950 dark:via-slate-900/90 dark:to-indigo-950/40 border-b border-slate-200/80 dark:border-slate-800/80">
          {/* Soft ambient corner washes */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[560px] rounded-full bg-gradient-to-tr from-sky-300/20 via-indigo-300/20 to-violet-400/20 dark:from-sky-500/10 dark:via-indigo-500/10 dark:to-violet-500/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:grid grid-cols-4 gap-2.5 absolute top-10 right-10 opacity-35"
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <span key={i} className="w-1.5 h-1.5 rounded-full bg-violet-500 dark:bg-violet-400" />
            ))}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none hidden sm:grid grid-cols-3 gap-2.5 absolute bottom-44 left-10 opacity-30"
          >
            {Array.from({ length: 9 }).map((_, i) => (
              <span key={i} className="w-1.5 h-1.5 rounded-full bg-sky-500 dark:bg-sky-400" />
            ))}
          </div>

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16 flex flex-col items-center text-center gap-8">
            {/* Motion-Designed Center AN Logo */}
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center amn-rise">
              {/* Breathing soft radial aura */}
              <div
                aria-hidden="true"
                className="amn-halo pointer-events-none absolute inset-2 rounded-full bg-gradient-to-tr from-sky-400/30 via-indigo-400/25 to-violet-500/30 dark:from-sky-400/20 dark:via-indigo-400/20 dark:to-violet-500/25 blur-xl"
              />

              {/* Rotating concentric SVG orbital rings */}
              <svg
                aria-hidden="true"
                viewBox="0 0 240 240"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <defs>
                  <linearGradient id="amnRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#0284c7" stopOpacity="0.95" />
                    <stop offset="50%" stopColor="#4f46e5" stopOpacity="0.9" />
                    <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.95" />
                  </linearGradient>
                </defs>

                {/* Outer slow clockwise dashed orbit */}
                <g className="amn-orbit-cw">
                  <circle
                    cx="120"
                    cy="120"
                    r="112"
                    fill="none"
                    stroke="url(#amnRingGrad)"
                    strokeWidth="1.5"
                    strokeDasharray="6 10"
                    strokeOpacity="0.55"
                  />
                  <circle cx="120" cy="8" r="4" fill="#7c3aed" />
                  <circle cx="232" cy="120" r="3" fill="#0284c7" />
                </g>

                {/* Inner counter-clockwise precision arcs */}
                <g className="amn-orbit-ccw">
                  <circle
                    cx="120"
                    cy="120"
                    r="96"
                    fill="none"
                    stroke="url(#amnRingGrad)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray="110 190 60 240"
                    strokeOpacity="0.85"
                  />
                  <circle cx="120" cy="216" r="3.5" fill="#4f46e5" />
                </g>
              </svg>

              {/* Floating White Circular Logo Emblem */}
              <div className="amn-float relative w-32 h-32 sm:w-40 sm:h-40 rounded-full overflow-hidden bg-white border-4 border-white dark:border-slate-800 shadow-xl ring-1 ring-slate-200/90 dark:ring-slate-700/80 flex items-center justify-center p-1 transition-transform duration-300 hover:scale-105">
                <img
                  src={LOGO_URL}
                  alt="AIMultinexa AN Logo"
                  className="w-full h-full rounded-full object-cover"
                />
              </div>
            </div>

            {/* Wordmark, Hairline Tagline, 3-Highlight Strip, Copy, CTAs */}
            <div className="space-y-5 max-w-3xl amn-rise-delay-1">
              <div className="space-y-2.5">
                <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-tight leading-none">
                  <span className="text-slate-950 dark:text-white">AI</span>
                  <span className="bg-gradient-to-r from-violet-700 via-indigo-600 to-sky-600 dark:from-violet-400 dark:via-indigo-400 dark:to-sky-400 bg-clip-text text-transparent">
                    MultiNexa
                  </span>
                </h1>

                <div className="flex items-center justify-center gap-3 text-xs sm:text-sm font-semibold tracking-[0.22em] text-slate-800 dark:text-slate-200">
                  <span className="h-px w-10 sm:w-14 bg-gradient-to-r from-transparent to-indigo-500/70" aria-hidden="true" />
                  <span className="whitespace-nowrap">DSA · PYTHON · LOGIC</span>
                  <span className="h-px w-10 sm:w-14 bg-gradient-to-l from-transparent to-sky-500/70" aria-hidden="true" />
                </div>
              </div>

              {/* 3-Highlight Interactive Bar */}
              <div className="inline-flex flex-wrap items-center justify-center bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 overflow-hidden">
                <button
                  type="button"
                  onClick={() => onNavigate('visualizer')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold tracking-wide text-slate-800 dark:text-slate-200 hover:bg-violet-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <span className="w-6 h-6 rounded-full bg-violet-600 text-white flex items-center justify-center shrink-0">
                    <Play className="w-3 h-3 fill-current" />
                  </span>
                  <span>SIMPLE VISUALS</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('playground')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold tracking-wide text-slate-800 dark:text-slate-200 hover:bg-indigo-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <Code2 className="w-3.5 h-3.5" />
                  </span>
                  <span>LIVE PYTHON</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('problems')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold tracking-wide text-slate-800 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <span className="w-6 h-6 rounded-full bg-sky-600 text-white flex items-center justify-center shrink-0">
                    <CalendarCheck className="w-3.5 h-3.5" />
                  </span>
                  <span>DAILY PRACTICE</span>
                </button>
              </div>

              <p className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto text-balance">
                Learn Algorithms. Build Logic. Solve Real-World Problems. Explore{' '}
                <strong className="font-semibold text-indigo-700 dark:text-indigo-400">
                  Python DSA, Interactive Visuals &amp; Engineering Challenges
                </strong>{' '}
                right inside your browser.
              </p>

              {/* Primary Hero CTAs */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1 amn-rise-delay-2">
                <button
                  type="button"
                  onClick={() => onOpenModule(nextModule.id)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium rounded-lg bg-gradient-to-r from-indigo-700 to-sky-600 hover:from-indigo-800 hover:to-sky-700 text-white shadow-sm transition-all whitespace-nowrap"
                >
                  <span>Continue: {nextModule.title}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('challenges')}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <span>Real-World Challenges</span>
                </button>
              </div>
            </div>

            {/* Bottom 8-Icon Interactive Topic Strip */}
            <div className="w-full bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden amn-rise-delay-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 divide-x divide-y lg:divide-y-0 divide-slate-200/80 dark:divide-slate-800">
                {TOPIC_STRIP.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => onNavigate(item.page)}
                      className="group p-4 flex flex-col items-center justify-center text-center gap-1.5 hover:bg-sky-50/70 dark:hover:bg-slate-800/80 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-sky-600"
                    >
                      <Icon
                        className={`w-6 h-6 ${item.color} transition-transform duration-200 group-hover:-translate-y-0.5`}
                        strokeWidth={1.75}
                      />
                      <span className="text-[11px] font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight uppercase">
                        {item.label}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                        {item.sublabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Section 01: Full Learning Platform Overview */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-medium text-indigo-700 dark:text-indigo-400">
                01. Learning Platform · Flagship Project
              </div>
              <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
                Everything needed to learn Python DSA in one workspace
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
            >
              <span>Open learner dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Featured Flagship Project Card: aimultinexa.dsa.python */}
          <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-sky-950 text-white border border-indigo-800/60 rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-mono text-sky-300 tracking-wide">
                Featured Project · Python 3.12 · Browser Sandbox
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                aimultinexa.dsa.python
              </h3>
              <p className="text-sm text-slate-200 leading-relaxed">
                Our flagship interactive Python Data Structures &amp; Algorithms platform featuring {totalModules} complete lessons across {DSA_CATEGORIES.length} categories, step-by-step algorithm visualizers, hidden edge-case judging, benchmark labs, and {ACTIVE_CHALLENGES.length} real-world engineering challenges—running directly in your browser with Pyodide 0.27.5.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-white text-slate-950 hover:bg-slate-100 transition-colors whitespace-nowrap"
              >
                <span>Open Project</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('playground')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-white/25 text-white hover:bg-white/10 transition-colors whitespace-nowrap"
              >
                <Code2 className="w-4 h-4" />
                <span>Try Python Sandbox</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <button
              type="button"
              onClick={() => onNavigate('learn')}
              className="md:col-span-2 text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 rounded-xl p-6 sm:p-7 space-y-4 transition-colors"
            >
              <div className="flex items-center justify-between gap-4">
                <BookOpen className="w-6 h-6 text-indigo-700 dark:text-indigo-400" />
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {lessonsCompleted} / {totalModules} completed
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                  Structured Curriculum with Real-World Stories
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                  Explore {totalModules} complete Python lessons across {DSA_CATEGORIES.length} core categories—from Linear and Binary Search through Linked Lists, Trees, Graphs, Greedy, and Dynamic Programming. Every lesson includes pseudocode, complexity analysis, and test cases.
                </p>
              </div>
              <div className="text-xs font-medium text-indigo-700 dark:text-indigo-400 inline-flex items-center gap-1">
                <span>Browse lessons</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('playground')}
              className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-500 rounded-xl p-6 space-y-4 transition-colors"
            >
              <Code2 className="w-6 h-6 text-sky-700 dark:text-sky-400" />
              <div className="space-y-2">
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Python 3.12 Sandbox
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Monaco editor backed by Pyodide 0.27.5 in a Web Worker. Run custom inputs with zero setup.
                </p>
              </div>
              <div className="text-xs font-medium text-sky-700 dark:text-sky-400 inline-flex items-center gap-1">
                <span>Launch sandbox</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('visualizer')}
              className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-violet-400 dark:hover:border-violet-500 rounded-xl p-6 space-y-4 transition-colors"
            >
              <Eye className="w-6 h-6 text-violet-700 dark:text-violet-400" />
              <div className="space-y-2">
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Algorithm Visualizer
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Step backward, forward, or play through searches, six sorts, stacks, queues, BST traversals, and graph BFS/DFS.
                </p>
              </div>
              <div className="text-xs font-medium text-violet-700 dark:text-violet-400 inline-flex items-center gap-1">
                <span>Start visualizing</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('problems')}
              className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 rounded-xl p-6 space-y-4 transition-colors"
            >
              <div className="flex items-center justify-between gap-4">
                <ListChecks className="w-6 h-6 text-indigo-700 dark:text-indigo-400" />
                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {problemsSolved} / {totalModules} solved
                </span>
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Problem Bank &amp; Judge
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Visible and hidden edge-case tests, brute-force vs. optimized comparison, hints, and follow-up prompts.
                </p>
              </div>
              <div className="text-xs font-medium text-indigo-700 dark:text-indigo-400 inline-flex items-center gap-1">
                <span>Solve problems</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('benchmark')}
              className="text-left bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-500 rounded-xl p-6 space-y-4 transition-colors"
            >
              <Gauge className="w-6 h-6 text-sky-700 dark:text-sky-400" />
              <div className="space-y-2">
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                  Benchmark Lab
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Compare median execution timing and memory allocation across inputs up to 10,000 items.
                </p>
              </div>
              <div className="text-xs font-medium text-sky-700 dark:text-sky-400 inline-flex items-center gap-1">
                <span>Run benchmarks</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </button>
          </div>
        </section>

        {/* Section 02: Built Projects & Engineering Cases */}
        <section
          id="projects"
          className="border-y border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-900/40"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
                  02. Built Projects &amp; Engineering Cases
                </div>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
                  Real software problems built and runnable here
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  All {ACTIVE_CHALLENGES.length} interactive engineering case studies are live with full Python solutions, constraints, and browser-judged tests—zero locked items.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('challenges')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
              >
                <span>Open all {ALL_CHALLENGES.length} challenges</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ACTIVE_CHALLENGES.map((challenge) => (
                <button
                  key={challenge.id}
                  type="button"
                  onClick={() => onOpenChallenge(challenge.id)}
                  className="text-left bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500 rounded-xl p-5 space-y-2.5 transition-colors flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="tabular-nums">{String(challenge.order).padStart(2, '0')}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{challenge.domain}</span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                      {challenge.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {challenge.summary}
                    </p>
                  </div>
                  <div className="pt-1 text-xs font-medium text-indigo-700 dark:text-indigo-400 inline-flex items-center gap-1">
                    <span>Open project</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Section 03: Research & New Tech */}
        <section
          id="research"
          className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-10"
        >
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-medium text-violet-700 dark:text-violet-400">
              03. Research &amp; New Technology
            </div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
              Exploring modern tools behind interactive learning
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              AIMultiNexa researches practical software engineering, WebAssembly runtimes, visual algorithms, and applied AI—turning complex ideas into tools you can inspect and run.
            </p>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
            {RESEARCH_TRACKS.map((track) => (
              <div
                key={track.index}
                className="py-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start md:items-center"
              >
                <div className="md:col-span-1 text-sm font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {track.index}
                </div>
                <div className="md:col-span-4 flex items-center gap-2.5">
                  <Cpu className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    {track.title}
                  </h3>
                </div>
                <p className="md:col-span-5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {track.description}
                </p>
                <div className="md:col-span-2 md:text-right">
                  {track.href ? (
                    <a
                      href={track.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
                    >
                      <span>{track.actionLabel}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (track.page) onNavigate(track.page);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline whitespace-nowrap"
                    >
                      <span>{track.actionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Section 04: Account Access & Main Website Contact */}
        <section
          id="contact"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6 space-y-4">
                <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
                  04. Contact &amp; Main Website
                </div>
                <h2 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
                  Connect with AIMultiNexa
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-lg">
                  For contact, project showcases, collaborations, and updates beyond this DSA platform, visit the official AIMultiNexa website or reach out on GitHub, YouTube, and Instagram.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={MAIN_WEBSITE_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 transition-colors whitespace-nowrap"
                  >
                    <Globe className="w-4 h-4" />
                    <span>Visit aimultinexa.vercel.app</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  {authReady && (
                    user ? (
                      <button
                        type="button"
                        onClick={() => void signOut()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors whitespace-nowrap"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpenAuthModal('login')}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>Sign In / Log In</span>
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {CONNECT_LINKS.map((link) => (
                  <a
                    key={link.url}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-500 rounded-xl p-4 space-y-1 transition-colors block"
                  >
                    <div className="flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-slate-100">
                      <span>{link.label}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" />
                    </div>
                    <div className="text-xs font-mono text-sky-700 dark:text-sky-400 break-all">
                      {link.handle}
                    </div>
                  </a>
                ))}
              </div>
            </div>

            <footer className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  aimultinexa.dsa.learn
                </span>
                <span aria-hidden="true">·</span>
                <span>by AIMultiNexa</span>
                <span aria-hidden="true">·</span>
                <span>MIT License</span>
              </div>
              <div className="flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                >
                  About
                </button>
                <a
                  href={MAIN_WEBSITE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
                >
                  Contact
                </a>
              </div>
            </footer>
          </div>
        </section>
      </main>
    </div>
  );
}
