import { ExternalLink } from 'lucide-react';

const LINKS = [
  {
    label: 'Main Website',
    handle: 'aimultinexa.vercel.app',
    url: 'https://aimultinexa.vercel.app/',
    description: 'Contact AIMultiNexa, explore projects, and view the full platform ecosystem.',
  },
  {
    label: 'GitHub',
    handle: 'github.com/harivasan1',
    url: 'https://github.com/harivasan1',
    description: 'Open-source repositories, code examples, and project updates.',
  },
  {
    label: 'YouTube',
    handle: 'youtube.com/@AIMultiNexa',
    url: 'https://www.youtube.com/@AIMultiNexa',
    description: 'Video walkthroughs on Python, algorithms, and software engineering.',
  },
  {
    label: 'Instagram',
    handle: 'instagram.com/aimultinexa',
    url: 'https://www.instagram.com/aimultinexa/',
    description: 'Visual algorithm explainers, learning notes, and community updates.',
  },
];

export function AboutPage() {
  return (
    <div className="space-y-8 max-w-3xl">
      <header className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center p-2 shrink-0">
            <img
              src="/assets/aistudio/WhatsApp_Image_2026-07-21_at_17.38.19_854980fe.jpeg"
              alt="AIMultinexa logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="space-y-1">
            <div className="text-xs font-medium text-sky-700 dark:text-sky-400">
              AIMultinexa · Version 1.0.0 · MIT License
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              About aimultinexa.dsa.learn
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Learn Algorithms. Build Logic. Solve Real-World Problems.
            </p>
          </div>
        </div>
        <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white shadow-sm">
          <img
            src="/assets/aistudio/WhatsApp_Image_2026-07-21_at_17.09.44_1cc298ed.jpeg"
            alt="AIMultinexa — AI, Tech, Future banner"
            className="w-full h-auto block object-cover"
          />
        </div>
      </header>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Our mission
        </h2>
        <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          Make Data Structures and Algorithms approachable, visual, and practical in Python—turning intimidating textbook proofs into everyday stories, runnable experiments, and real engineering judgment for students, beginners, interview candidates, and working developers.
        </p>
      </section>

      <section className="space-y-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <p>
          <strong>aimultinexa.dsa.learn</strong> runs Python <strong>3.12</strong> directly inside your browser via <strong>Pyodide 0.27.5</strong> in a dedicated Web Worker—no remote code execution server required. Guests can explore and track progress locally; signing in with Google syncs lessons, submissions, streaks, and benchmark history securely to Cloud Firestore.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
            <div className="text-slate-500 dark:text-slate-400">App version</div>
            <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              1.0.0
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
            <div className="text-slate-500 dark:text-slate-400">Python runtime</div>
            <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              Python 3.12 · Pyodide 0.27.5
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
            <div className="text-slate-500 dark:text-slate-400">License</div>
            <div className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              MIT License
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          How to contribute
        </h2>
        <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
          <li>Fork the repository on GitHub and install dependencies with <span className="font-mono text-xs">npm install</span>.</li>
          <li>Add new DSA modules, Real-World Stories, or engineering challenges following <span className="font-mono text-xs">docs/contribution.md</span>.</li>
          <li>Run <span className="font-mono text-xs">npm run lint</span>, <span className="font-mono text-xs">npm run build</span>, and <span className="font-mono text-xs">npx tsx tests/verify-all.ts</span> before opening a pull request.</li>
        </ol>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Never commit API keys or secrets, and keep existing module IDs stable so learner progress is never lost.
        </p>
      </section>

      <section className="space-y-3 pt-2">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Connect with AIMultinexa
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {LINKS.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noreferrer"
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-sky-400 dark:hover:border-sky-600 rounded-xl p-4 space-y-2 transition-colors block"
            >
              <div className="flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-slate-100">
                <span>{link.label}</span>
                <ExternalLink className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" />
              </div>
              <div className="text-xs font-mono text-sky-700 dark:text-sky-400 break-all">
                {link.handle}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {link.description}
              </p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
