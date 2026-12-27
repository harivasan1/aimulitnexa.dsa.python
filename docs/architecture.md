# Architecture — aimultinexa.dsa.learn

`aimultinexa.dsa.learn` is a single-page React + TypeScript + Tailwind CSS application built on Vite. It executes Python strictly inside the learner's browser via a dedicated **Pyodide 0.27.5 (Python 3.12 WebAssembly)** Web Worker and persists authenticated user state in **Cloud Firestore**.

## High-Level Structure

```text
public/
  pyodide-worker.js        # Classic Web Worker running Pyodide 0.27.5 (Python 3.12)
src/
  components/
    AppShell.tsx           # Collapsible sidebar, skip link, theme toggle, Google Auth, guest import prompt
    CodeEditor.tsx         # Monaco Editor wrapper (Python highlighting, light/dark sync)
    ErrorBoundary.tsx      # Top-level crash boundary
    RealWorldStorySection.tsx  # Collapsible story, problem, code, dry run, Try It Yourself widget
  data/
    categories.ts          # 18 curriculum categories
    modules/               # 25 typed DSA modules (lesson + problem + visible/extra tests)
    problemExtras.ts       # Per-problem brute-force comparisons, improvement suggestions, follow-ups
    stories/               # Category-level Real-World Stories (currently categories 1–6)
    challenges/            # 13 Real-World Engineering Challenges (4 active, 9 Coming soon)
  lib/
    firebase.ts            # Firebase Auth + Firestore setup and structured error handling
    learningTimer.ts       # Foreground active learning timer (localStorage)
    progressStore.tsx      # Guest localStorage + Cloud Firestore sync & streak logic
    pyodideClient.ts       # Worker lifecycle manager (init, run, judge, compare, benchmark, timeout kill)
    themeContext.tsx       # Light/dark theme persisted to localStorage
    visualizerSteps.ts     # Real step-recording generators for arrays, stacks, queues, trees, and graphs
  pages/                   # Dashboard, Learn, Playground, Visualizer, ProblemBank, Challenges, BenchmarkLab, Progress, SelfCheck, About
  types/                   # TypeScript interfaces (dsa.ts, story.ts, challenge.ts)
tests/
  verify-all.ts            # Automated verification suite (Python 3 + TS checks + static rules checks)
firestore.rules            # Default-deny, owner-only Cloud Firestore security rules
```

## Browser Execution & Sandbox Boundaries

1. **Off-Main-Thread Worker**: All Python runs inside `public/pyodide-worker.js` so infinite loops never freeze the UI.
2. **Timeouts & Cancellation**: `pyodideClient.ts` waits for Pyodide download/init *before* starting the execution timer. When time runs out or the user cancels a benchmark, the worker is terminated (`worker.terminate()`) and a fresh worker is created.
3. **Output Cap**: stdout, stderr, and tracebacks are truncated at `64 KB` (`65,536` characters).
4. **Network Blocking**: After Pyodide loads its assets, JS APIs (`fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon`, `importScripts`) and Python modules (`urllib.request`, `http.client`, `socket`, `ftplib`, `smtplib`) are replaced with errors.
5. **Known Browser-Judge Limitation**: Hidden extra test cases are omitted from the UI on failure, but because execution happens on the client today, a determined user can inspect the app bundle. Moving judging to an isolated server is planned as future work.

## Data Persistence & Security Model

- **Guest mode**: Stored in `localStorage` (`aimultinexa_dsa_guest_v1`).
- **Authenticated mode**: Google sign-in syncs to Cloud Firestore:
  - `users/{uid}`: `displayName`, `photoURL`, `createdAt`, `lastActiveDate`, `streak`
  - `users/{uid}/progress/{moduleId}`: `lessonCompleted`, `solved`, `attempts`, `accepted`, `updatedAt`
  - `users/{uid}/submissions/{id}`: `moduleId`, `code`, `verdict`, `passed`, `total`, `runtimeMs`, `createdAt`
  - `users/{uid}/benchmarks/{id}`: `algorithms`, `inputSizes`, `results`, `createdAt`
- **Active Learning Time**: Stored locally (`aimultinexa_dsa_learning_seconds_v1`) to remain strictly compatible with the deployed `users/{uid}` schema.
- **Security Rules**: Default-deny, owner-only (`request.auth.uid == uid`), verified email required on writes, strict `hasAll`/`hasOnly` allowlists, type/size bounds, immutable `createdAt`, and server timestamps (`request.time`).
