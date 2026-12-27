import { CategoryId } from './dsa';

export interface StoryDryRunStep {
  step: number;
  line: string;
  state: string;
}

export interface CategoryStory {
  categoryId: CategoryId;
  categoryName: string;
  title: string;
  story: string;
  problemStatement: string;
  sampleInput: string;
  sampleOutput: string;
  slowWay: {
    summary: string;
    whySlow: string;
  };
  betterWay: {
    summary: string;
    steps: string[];
  };
  pythonCode: string;
  /** Small self-check snippet executed by verification script */
  testAssertion: string;
  dryRun: StoryDryRunStep[];
  whyItWorks: {
    timeComplexity: string;
    spaceComplexity: string;
    plainExplanation: string;
  };
  tryItYourself: {
    question: string;
    sampleInput: string;
    sampleOutput: string;
    starterCode: string;
    answerCode: string;
    answerAssertion: string;
  };
}
