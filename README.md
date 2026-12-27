# aimultinexa.dsa.python (`aimultinexa.dsa.learn`)

> **Learn Algorithms. Build Logic. Solve Real-World Problems.**

An interactive platform by **AIMultiNexa** (`v1.0.0`) for learning Data Structures and Algorithms in Python. Built with React, TypeScript, Tailwind CSS, Monaco Editor, Pyodide (`0.27.5` / Python `3.12` in a Web Worker), Recharts, Firebase Authentication, and Cloud Firestore.

## Features

- **18 Curriculum Categories & 29 Complete Modules** (`Easy`, `Medium`, `Hard`, and `Expert` — zero *Coming soon* items):
  Covers Python Fundamentals, Complexity Analysis, Arrays & Lists, Searching, Sorting (6 algorithms), Strings, Linked Lists, Stacks, Queues, Hashing, Trees, Graphs, Recursion & Backtracking, Greedy, Dynamic Programming, Bit Manipulation, Advanced Algorithms (Segment Tree), and Mathematical Algorithms (Sieve of Eratosthenes).
- **13 Live Real-World Engineering Challenges**:
  E-Commerce Product Search, Social Media Feed, Browser History, Customer Support Queue, Route Finder, Autocomplete Engine, Task Scheduler, Database Indexing Demo (B-Tree / B+ Tree), Network Routing, Text Search Engine, Inventory Management, Event Scheduling, and Delivery Route Optimization.
- **In-Browser Python Playground & Judge** (`Pyodide 0.27.5` · `Python 3.12`):
  Runs off the main thread inside `public/pyodide-worker.js` with network APIs disabled post-load, a 64 KB output cap, worker-termination timeouts, and a short cooldown between judge submissions. Shows verdict, **reference approach** time/space complexity, improvement suggestions, brute-force vs. optimized benchmarking, and follow-up challenges.
- **Algorithm Visualizer**:
  Step-by-step traces recorded from real Linear/Binary Search, 6 Sorts, Stack, Queue, BST traversals (Preorder, Inorder, Postorder, Level Order), Graph BFS, and Graph DFS.
- **Benchmark Lab**:
  Compares algorithms on identical seeded Python inputs (`100`, `1,000`, `10,000`) using fresh list copies, `time.perf_counter()` median, and separate `tracemalloc` allocations.
- **Dedicated Home Page & Account Controls**:
  Standalone landing page showcasing `aimultinexa.dsa.python`, motion-designed AN logo emblem, live projects, research tracks, Sign In / Log In dialog with explicit Sign Out button, and guest progress import.
- **SEO & Analytics Ready**:
  Clean crawlable SPA URLs (`/`, `/learn`, `/playground`, `/visualizer`, `/problems`, `/challenges`, `/benchmark`, `/about`), Schema.org JSON-LD, OpenGraph/Twitter cards, `public/robots.txt`, `public/sitemap.xml`, `vercel.json`, and optional GA4 (`VITE_GA_MEASUREMENT_ID`).

## Deploy to Vercel

1. Push this repository to GitHub.
2. Open [Vercel](https://vercel.com/new) and import the repository. Vercel automatically detects `vercel.json` (`vite` framework, `npm run build`, output directory `dist`).
3. Configure optional **Environment Variables** in Vercel Project Settings:
   - `VITE_SITE_URL` = `https://aimultinexa.vercel.app` (or your custom domain)
   - `VITE_GA_MEASUREMENT_ID` = `G-XXXXXXXXXX` (optional — leave unset to disable analytics)
4. Click **Deploy**.
5. **Firebase Google Sign-In:** In Firebase Console -> *Authentication* -> *Settings* -> *Authorized domains*, add your Vercel domain (`aimultinexa.vercel.app` and any preview/custom domains) so the Google Sign-In popup works in production.

## Documentation

- [Architecture](docs/architecture.md)
- [Curriculum](docs/curriculum.md)
- [Algorithms Reference](docs/algorithms.md)
- [SEO & Growth Strategy](docs/seo-strategy.md)
- [Contributing](docs/contribution.md)
- [License (MIT)](LICENSE)

## Clean Install & Local Development

```bash
git clone https://github.com/harivasan1/aimultinexa-dsa-learn.git
cd aimultinexa-dsa-learn
npm install
cp .env.example .env.local   # Optional: set VITE_SITE_URL / VITE_GA_MEASUREMENT_ID
npm run dev                  # Starts Vite dev server on http://localhost:3000
npm run lint                 # TypeScript type-check (tsc --noEmit)
npm run build                # Production bundle in dist/
npx tsx tests/verify-all.ts  # Automated Python 3 + challenges + extras + rules checks
node --check public/pyodide-worker.js
npx eslint firestore.rules
```

## Links

- Main Website: https://aimultinexa.vercel.app/
- GitHub: https://github.com/harivasan1
- YouTube: https://www.youtube.com/@AIMultiNexa
- Instagram: https://www.instagram.com/aimultinexa/

## License

Released under the [MIT License](LICENSE).
