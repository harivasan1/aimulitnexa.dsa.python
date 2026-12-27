import { JudgeTestCase } from './dsa';

export interface ChallengeMeta {
  id: string;
  order: number;
  title: string;
  domain: string;
  summary: string;
  ready: boolean;
}

export interface RealWorldChallenge extends ChallengeMeta {
  businessStory: string;
  requirements: string[];
  constraints: string[];
  dataStructures: {
    name: string;
    why: string;
  }[];
  solutionSteps: string[];
  pythonCode: string;
  sampleInput: string;
  sampleOutput: string;
  entryFunction: string;
  visibleTests: JudgeTestCase[];
  extraTests: JudgeTestCase[];
  performanceNote: string;
  benchmarkSnippet: string;
  optimizationExplanation: string;
}
