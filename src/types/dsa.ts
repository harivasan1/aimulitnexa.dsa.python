export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Expert';

export type Verdict =
  | 'Accepted'
  | 'Wrong Answer'
  | 'Runtime Error'
  | 'Time Limit Exceeded';

export type PageRoute =
  | 'home'
  | 'dashboard'
  | 'learn'
  | 'playground'
  | 'visualizer'
  | 'problems'
  | 'challenges'
  | 'benchmark'
  | 'progress'
  | 'about';

export type CategoryId =
  | 'python-fundamentals'
  | 'complexity-analysis'
  | 'arrays-and-lists'
  | 'searching'
  | 'sorting'
  | 'strings'
  | 'linked-lists'
  | 'stacks'
  | 'queues'
  | 'hashing'
  | 'trees'
  | 'graphs'
  | 'recursion-and-backtracking'
  | 'greedy'
  | 'dynamic-programming'
  | 'bit-manipulation'
  | 'advanced-algorithms'
  | 'mathematical-algorithms';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  description: string;
  order: number;
}

export interface LessonTestCase {
  kind: 'Normal' | 'Empty' | 'Boundary' | 'Duplicate' | 'Invalid';
  input: string;
  expected: string;
  note: string;
}

export interface PracticeLink {
  label: string;
  url: string;
}

export interface JudgeTestCase {
  /** Human-readable input string (for display on visible tests only) */
  inputDisplay: string;
  /** JSON-encoded array of positional arguments passed to entryFunction, or raw stdin for stdin mode */
  argsJson: string;
  /** Expected JSON return value string */
  expectedJson: string;
  /** Optional explanation shown for visible tests */
  explanation?: string;
}

export interface ProblemSpec {
  title: string;
  scenario: string;
  difficulty: Difficulty;
  inputFormat: string;
  outputFormat: string;
  constraints: string[];
  examples: {
    input: string;
    output: string;
    explanation: string;
  }[];
  /** Python function name the judge calls with *args */
  entryFunction: string;
  /** Optional helper Python prepended during judging (e.g. ListNode definitions) */
  harnessSetup?: string;
  starterCode: string;
  referenceSolution: string;
  hints: string[];
  visibleTests: JudgeTestCase[];
  extraTests: JudgeTestCase[];
  relatedTopics: string[];
}

export interface ModuleRealWorldStory {
  title: string;
  story: string;
  problem: string;
  sampleInput: string;
  sampleOutput: string;
  thinkingSteps: string[];
  pythonAnswer: string;
  dryRun: string[];
}

export interface DSAModule {
  id: string;
  order: number;
  title: string;
  categoryId: CategoryId;
  categoryName: string;
  difficulty: Difficulty;
  estimatedMinutes: number;
  summary: string;
  realWorldStory?: ModuleRealWorldStory;
  concept: string;
  realWorldApplication: string;
  howItWorksSteps: string[];
  pseudocode: string;
  pythonImplementation: string;
  timeComplexity: {
    best: string;
    average: string;
    worst: string;
    explanation: string;
  };
  spaceComplexity: {
    auxiliary: string;
    explanation: string;
  };
  lessonTestCases: LessonTestCase[];
  optimizedAlternative: {
    title: string;
    description: string;
    complexity: string;
  };
  practiceLinks: PracticeLink[];
  problem: ProblemSpec;
  /** Whether this module has an interactive visualizer */
  visualizerId?: string;
}

export interface UserProfileData {
  displayName: string;
  photoURL: string;
  createdAt?: string | number;
  lastActiveDate: string;
  streak: number;
}

export interface ModuleProgressData {
  lessonCompleted: boolean;
  solved: boolean;
  attempts: number;
  accepted: number;
  updatedAt: string;
}

export interface SubmissionRecord {
  id: string;
  moduleId: string;
  code: string;
  verdict: Verdict;
  passed: number;
  total: number;
  runtimeMs: number;
  createdAt: string;
}

export interface BenchmarkEntry {
  algorithm: string;
  size: number;
  medianMs: number | null;
  peakBytes: number | null;
  skipped?: boolean;
  skipReason?: string;
  repeats: number;
}

export interface BenchmarkRecord {
  id: string;
  algorithms: string[];
  inputSizes: number[];
  results: BenchmarkEntry[];
  createdAt: string;
}

export interface GuestStore {
  profile: UserProfileData;
  progress: Record<string, ModuleProgressData>;
  submissions: SubmissionRecord[];
  benchmarks: BenchmarkRecord[];
}
