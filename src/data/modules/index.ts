import { DSAModule } from '../../types/dsa';
import { linearSearchModule } from './01-linear-search';
import { binarySearchModule } from './02-binary-search';
import { twoSumModule } from './03-two-sum';
import { kadanesAlgorithmModule } from './04-kadanes-algorithm';
import { bubbleSortModule } from './05-bubble-sort';
import { insertionSortModule } from './06-insertion-sort';
import { mergeSortModule } from './07-merge-sort';
import { quickSortModule } from './08-quick-sort';
import { balancedParenthesesModule } from './09-balanced-parentheses';
import { reverseLinkedListModule } from './10-reverse-linked-list';
import { queueUsingStacksModule } from './11-queue-using-stacks';
import { longestSubstringModule } from './12-longest-substring';
import { bfsModule } from './13-bfs';
import { climbingStairsModule } from './14-climbing-stairs';
import { coinChangeModule } from './15-coin-change';
import { selectionSortModule } from './16-selection-sort';
import { heapSortModule } from './17-heap-sort';
import { binaryTreeTraversalsModule } from './18-binary-tree-traversals';
import { dijkstrasAlgorithmModule } from './19-dijkstras-algorithm';
import { nQueensModule } from './20-n-queens';
import { mergeIntervalsModule } from './21-merge-intervals';
import { floydCycleDetectionModule } from './22-floyd-cycle-detection';
import { subarraySumEqualsKModule } from './23-subarray-sum-equals-k';
import { houseRobberModule } from './24-house-robber';
import { singleNumberXorModule } from './25-single-number-xor';
import { pythonListsDictsModule } from './26-python-lists-dicts';
import { complexityGrowthCheckModule } from './27-complexity-growth-check';
import { segmentTreeRangeSumModule } from './28-segment-tree-range-sum';
import { sieveOfEratosthenesModule } from './29-sieve-of-eratosthenes';

export const DSA_MODULES: DSAModule[] = [
  pythonListsDictsModule,
  complexityGrowthCheckModule,
  linearSearchModule,
  binarySearchModule,
  twoSumModule,
  kadanesAlgorithmModule,
  bubbleSortModule,
  insertionSortModule,
  mergeSortModule,
  quickSortModule,
  selectionSortModule,
  heapSortModule,
  balancedParenthesesModule,
  reverseLinkedListModule,
  floydCycleDetectionModule,
  queueUsingStacksModule,
  subarraySumEqualsKModule,
  longestSubstringModule,
  binaryTreeTraversalsModule,
  bfsModule,
  dijkstrasAlgorithmModule,
  mergeIntervalsModule,
  climbingStairsModule,
  coinChangeModule,
  houseRobberModule,
  singleNumberXorModule,
  nQueensModule,
  segmentTreeRangeSumModule,
  sieveOfEratosthenesModule,
];

export function getModuleById(id: string): DSAModule | undefined {
  return DSA_MODULES.find((m) => m.id === id);
}

export function getModulesByCategory(categoryId: string): DSAModule[] {
  return DSA_MODULES.filter((m) => m.categoryId === categoryId);
}
