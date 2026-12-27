import { CategoryStory } from '../../types/story';

export const arraysAndListsStory: CategoryStory = {
  categoryId: 'arrays-and-lists',
  categoryName: 'Arrays and Lists',
  title: 'Priya’s 3-Day Bakery Peak',
  story:
    'Priya tracks how many loaves of bread her bakery sells each day. She wants to know the highest total sold in any 3 days in a row so she can plan flour deliveries for her busiest streak.',
  problemStatement:
    'Given a list of daily loaf counts and a window size k, return the largest sum of any k consecutive days.',
  sampleInput: 'sales = [12, 5, 18, 20, 7, 15], k = 3',
  sampleOutput: '45',
  slowWay: {
    summary: 'For every starting day, add all k numbers from scratch.',
    whySlow:
      'If k = 30 and you have a whole year of sales, you re-add the same 29 days over and over again.',
  },
  betterWay: {
    summary: 'Slide a window: add the new day entering on the right and subtract the old day leaving on the left.',
    steps: [
      'Sum the first k days to get window_sum and set best = window_sum.',
      'For each next day index i from k to len(sales) - 1:',
      'Update window_sum = window_sum + sales[i] - sales[i - k].',
      'If window_sum > best, update best = window_sum.',
      'Return best.',
    ],
  },
  pythonCode: `def max_window_sum(sales: list[int], k: int) -> int:
    if k <= 0 or k > len(sales):
        return 0

    # Calculate the first k-day window
    window_sum = sum(sales[:k])
    best = window_sum

    # Slide the window one day right at a time
    for i in range(k, len(sales)):
        window_sum += sales[i] - sales[i - k]
        if window_sum > best:
            best = window_sum

    return best

# Example run
print(max_window_sum([12, 5, 18, 20, 7, 15], 3))`,
  testAssertion:
    'assert max_window_sum([12, 5, 18, 20, 7, 15], 3) == 45\nassert max_window_sum([4, 2, 1], 1) == 4\nassert max_window_sum([5, 5], 3) == 0',
  dryRun: [
    { step: 1, line: 'window_sum = sum([12, 5, 18])', state: 'window_sum = 35, best = 35' },
    { step: 2, line: 'i = 3: +20 - 12', state: 'window_sum = 43 ([5, 18, 20]), best = 43' },
    { step: 3, line: 'i = 4: +7 - 5', state: 'window_sum = 45 ([18, 20, 7]), best = 45' },
    { step: 4, line: 'i = 5: +15 - 18', state: 'window_sum = 42 ([20, 7, 15]), best stays 45' },
    { step: 5, line: 'return best', state: 'Returns 45' },
  ],
  whyItWorks: {
    timeComplexity: 'O(n) — one slide per day',
    spaceComplexity: 'O(1) — only two numbers kept',
    plainExplanation:
      'Instead of adding the whole week again every day, you only adjust for the one day that arrived and the one day that dropped off.',
  },
  tryItYourself: {
    question:
      'Write a function min_window_sum(sales, k) that finds the slowest k-day streak in Priya’s bakery sales.',
    sampleInput: 'sales = [12, 5, 18, 20, 7, 15], k = 2',
    sampleOutput: '17',
    starterCode: `def min_window_sum(sales: list[int], k: int) -> int:
    # Return the smallest sum of k consecutive days (0 if invalid k)
    pass

print(min_window_sum([12, 5, 18, 20, 7, 15], 2))
`,
    answerCode: `def min_window_sum(sales: list[int], k: int) -> int:
    if k <= 0 or k > len(sales):
        return 0
    window_sum = sum(sales[:k])
    smallest = window_sum
    for i in range(k, len(sales)):
        window_sum += sales[i] - sales[i - k]
        if window_sum < smallest:
            smallest = window_sum
    return smallest
`,
    answerAssertion:
      'assert min_window_sum([12, 5, 18, 20, 7, 15], 2) == 17\nassert min_window_sum([10, 2, 1], 2) == 3',
  },
};
