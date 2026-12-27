import { CategoryStory } from '../../types/story';

export const complexityAnalysisStory: CategoryStory = {
  categoryId: 'complexity-analysis',
  categoryName: 'Complexity Analysis',
  title: 'Ravi’s Attendance Duplicate Checker',
  story:
    'Ravi coordinates a school science fair. Before printing certificates, he checks a list of student badge IDs to make sure no student was entered twice. When there were 20 students it was instant—when there are 5,000 students, his old method feels painfully slow.',
  problemStatement:
    'Given a list of integer badge IDs, return True if any ID appears more than once, otherwise return False.',
  sampleInput: '[101, 204, 309, 204, 412]',
  sampleOutput: 'True',
  slowWay: {
    summary: 'Compare every badge ID against every other badge ID using two nested loops.',
    whySlow:
      'For 5,000 students that is about 12.5 million comparisons! Doubling the crowd makes the work roughly 4 times slower.',
  },
  betterWay: {
    summary: 'Remember seen IDs in a Python set so every check takes constant time.',
    steps: [
      'Create an empty set called seen = set().',
      'Walk through each badge_id in ids.',
      'If badge_id is already in seen, return True immediately.',
      'Otherwise add badge_id to seen.',
      'If the loop finishes with no repeat, return False.',
    ],
  },
  pythonCode: `def has_duplicate(ids: list[int]) -> bool:
    # A set remembers IDs we already checked with fast lookup
    seen: set[int] = set()

    for badge_id in ids:
        if badge_id in seen:
            return True
        seen.add(badge_id)

    return False

# Example run
sample_ids = [101, 204, 309, 204, 412]
print(has_duplicate(sample_ids))`,
  testAssertion:
    'assert has_duplicate([101, 204, 309, 204, 412]) is True\nassert has_duplicate([1, 2, 3, 4]) is False\nassert has_duplicate([]) is False',
  dryRun: [
    { step: 1, line: 'seen = set()', state: 'seen = {}' },
    { step: 2, line: 'badge_id = 101', state: '101 not in seen → add → seen = {101}' },
    { step: 3, line: 'badge_id = 204', state: '204 not in seen → add → seen = {101, 204}' },
    { step: 4, line: 'badge_id = 309', state: '309 not in seen → add → seen = {101, 204, 309}' },
    { step: 5, line: 'badge_id = 204', state: '204 IS already in seen → return True!' },
  ],
  whyItWorks: {
    timeComplexity: 'O(n) instead of O(n²)',
    spaceComplexity: 'O(n) — extra memory for the set',
    plainExplanation:
      'Doubling the number of students only doubles the work instead of quadrupling it. We trade a small clipboard of seen IDs to save millions of comparisons.',
  },
  tryItYourself: {
    question:
      'Write a function count_duplicates(ids) that returns how many duplicate badge entries appeared (each extra copy counts as 1).',
    sampleInput: '[10, 20, 10, 30, 20, 10]',
    sampleOutput: '3',
    starterCode: `def count_duplicates(ids: list[int]) -> int:
    # Return how many items are repeats of an earlier ID
    pass

print(count_duplicates([10, 20, 10, 30, 20, 10]))
`,
    answerCode: `def count_duplicates(ids: list[int]) -> int:
    seen: set[int] = set()
    extras = 0
    for badge_id in ids:
        if badge_id in seen:
            extras += 1
        else:
            seen.add(badge_id)
    return extras
`,
    answerAssertion:
      'assert count_duplicates([10, 20, 10, 30, 20, 10]) == 3\nassert count_duplicates([1, 2, 3]) == 0',
  },
};
