# Contributing to aimultinexa.dsa.learn

Contributions from students, educators, and software engineers are welcome!

## Local Setup

```bash
git clone https://github.com/harivasan1/aimultinexa-dsa-learn.git
cd aimultinexa-dsa-learn
npm install
npm run dev      # Starts Vite dev server on http://localhost:3000
```

## Verification Checks Before Opening a Pull Request

Run all automated checks locally:

```bash
npm run lint                  # TypeScript type-checking (tsc --noEmit)
npm run build                 # Production build check (dist/)
npx tsx tests/verify-all.ts   # Runs all Python reference solutions, challenges, visualizer, and rule assertions
node --check public/pyodide-worker.js
npx eslint firestore.rules
```

You can also open the **Self-Check** page inside the running app to verify every reference solution directly inside the Pyodide Web Worker.

## Adding a New DSA Module

1. Create a typed module file in `src/data/modules/` implementing `DSAModule` (`src/types/dsa.ts`).
2. Keep explanations clear, beginner-friendly, and free of placeholders or `TODO`s.
3. Provide at least **4 visible** and **4 extra hidden** test cases with an accurate `referenceSolution`.
4. Add an entry in `src/data/problemExtras.ts` with improvement suggestions, follow-up challenges, and (where useful) a brute-force comparison.
5. Register the module in `src/data/modules/index.ts`. Totals and achievements update automatically.
6. Run `npx tsx tests/verify-all.ts` and confirm 100% pass rate.

## Guidelines

- Never commit API keys, service account JSON files, or secrets (use `.env.example` for documentation only).
- Do not change existing module IDs so saved learner progress remains intact.
- Preserve both light and dark theme readability and keyboard accessibility.
- Never claim a test or browser check passed unless you actually ran it.

## Community Links

- GitHub: https://github.com/harivasan1
- YouTube: https://www.youtube.com/@AIMultiNexa
- Instagram: https://www.instagram.com/aimultinexa/
