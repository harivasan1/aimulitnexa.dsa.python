import { PageRoute } from '../types/dsa';

const DEFAULT_SITE_URL = 'https://aimultinexa.vercel.app';

export function getCanonicalOrigin(): string {
  const configured = import.meta.env.VITE_SITE_URL;
  if (typeof configured === 'string' && configured.startsWith('https://')) {
    return configured.replace(/\/+$/, '');
  }
  return DEFAULT_SITE_URL;
}

export interface RouteSeoMeta {
  path: string;
  title: string;
  description: string;
  robots: string;
}

export const ROUTE_SEO: Record<PageRoute, RouteSeoMeta> = {
  home: {
    path: '/',
    title: 'AIMultiNexa – Python DSA Learning Platform & Playground',
    description:
      'Learn Data Structures and Algorithms in Python with AIMultiNexa. Run Python 3.12 in your browser, visualize algorithms, and solve 29 lessons and 13 projects.',
    robots: 'index, follow, max-image-preview:large',
  },
  dashboard: {
    path: '/dashboard',
    title: 'Dashboard – aimultinexa.dsa.python',
    description:
      'Track completed Python DSA lessons, judged problem submissions, streaks, and benchmarks in your AIMultiNexa learning dashboard.',
    robots: 'noindex, follow',
  },
  learn: {
    path: '/learn',
    title: 'Learn DSA in Python – 18 Categories & 29 Lessons | AIMultiNexa',
    description:
      'Study 29 complete Python DSA lessons across all 18 curriculum categories with real-world stories, pseudocode, complexity guides, and test cases.',
    robots: 'index, follow, max-image-preview:large',
  },
  playground: {
    path: '/playground',
    title: 'Python 3.12 Code Playground (Pyodide) | AIMultiNexa',
    description:
      'Write and execute Python 3.12 directly inside your browser using a sandboxed Pyodide Web Worker with custom stdin and instant output.',
    robots: 'index, follow, max-image-preview:large',
  },
  visualizer: {
    path: '/visualizer',
    title: 'Algorithm Visualizer – Sorting, Trees & Graphs | AIMultiNexa',
    description:
      'Step through linear and binary search, six sorting algorithms, stacks, queues, BST traversals, and graph BFS/DFS with live state highlights.',
    robots: 'index, follow, max-image-preview:large',
  },
  problems: {
    path: '/problems',
    title: 'Python DSA Problem Bank & Judge | AIMultiNexa',
    description:
      'Practice Easy, Medium, Hard, and Expert Python DSA coding interview problems with hidden edge-case tests, hints, and brute-force comparisons.',
    robots: 'index, follow, max-image-preview:large',
  },
  challenges: {
    path: '/challenges',
    title: '13 Real-World Engineering Challenges in Python | AIMultiNexa',
    description:
      'Solve 13 practical software engineering cases—from B+ Tree indexing and autocomplete tries to route optimization—with Python code and tests.',
    robots: 'index, follow, max-image-preview:large',
  },
  benchmark: {
    path: '/benchmark',
    title: 'Algorithm Benchmark Lab – Time & Memory | AIMultiNexa',
    description:
      'Measure median execution runtime and Python tracemalloc memory allocations across growing input sizes inside your browser.',
    robots: 'index, follow, max-image-preview:large',
  },
  progress: {
    path: '/progress',
    title: 'Learning Progress & Achievements | AIMultiNexa',
    description:
      'Review completed modules, accepted submissions, streaks, and earned milestones in aimultinexa.dsa.python.',
    robots: 'noindex, follow',
  },
  about: {
    path: '/about',
    title: 'About AIMultiNexa – Python & DSA Platform',
    description:
      'Discover the mission, architecture, open-source contribution guide, and official channels for AIMultiNexa and aimultinexa.dsa.python.',
    robots: 'index, follow, max-image-preview:large',
  },
};

export function routeFromPathname(pathname: string): PageRoute {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const match = (Object.entries(ROUTE_SEO) as [PageRoute, RouteSeoMeta][]).find(
    ([, meta]) => meta.path === normalized
  );
  return match ? match[0] : 'home';
}

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url: string) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function applyRouteSeo(route: PageRoute) {
  const meta = ROUTE_SEO[route];
  const canonicalUrl = `${getCanonicalOrigin()}${meta.path}`;
  document.title = meta.title;
  setMetaTag('name', 'description', meta.description);
  setMetaTag('name', 'robots', meta.robots);
  setMetaTag('property', 'og:title', meta.title);
  setMetaTag('property', 'og:description', meta.description);
  setMetaTag('property', 'og:url', canonicalUrl);
  setMetaTag('name', 'twitter:title', meta.title);
  setMetaTag('name', 'twitter:description', meta.description);
  setCanonical(canonicalUrl);
}
