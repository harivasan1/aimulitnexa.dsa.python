import { CategoryStory } from '../../types/story';

export const pythonFundamentalsStory: CategoryStory = {
  categoryId: 'python-fundamentals',
  categoryName: 'Python Fundamentals',
  title: 'Maya’s Tea Shop Daily Sales Tally',
  story:
    'Maya runs a small neighborhood tea shop. Every evening she writes the name of each drink sold in a notebook—like "chai", "coffee", "chai", "green tea". At closing time, she wants to know which drinks sold and how many cups of each she made.',
  problemStatement:
    'Given a list of drink names sold today, return a dictionary showing the count of each drink.',
  sampleInput: '["chai", "coffee", "chai", "tea", "coffee", "chai"]',
  sampleOutput: '{"chai": 3, "coffee": 2, "tea": 1}',
  slowWay: {
    summary: 'Scan the whole list again for every single drink using orders.count(drink).',
    whySlow:
      'If there are 1,000 orders and 100 drinks, calling .count() inside a loop walks through all 1,000 orders over and over again.',
  },
  betterWay: {
    summary: 'Use a single Python dictionary and count every drink in one walk through the list.',
    steps: [
      'Create an empty dictionary called counts = {}.',
      'Loop through each drink in orders one time.',
      'Use counts.get(drink, 0) + 1 to safely add 1 even if the drink is new.',
      'Return counts when the loop finishes.',
    ],
  },
  pythonCode: `def count_drinks(orders: list[str]) -> dict[str, int]:
    # Store each drink name and how many cups were sold
    counts: dict[str, int] = {}

    for drink in orders:
        # get(drink, 0) starts new drinks at 0 before adding 1
        counts[drink] = counts.get(drink, 0) + 1

    return counts

# Example run
today_orders = ["chai", "coffee", "chai", "tea", "coffee", "chai"]
print(count_drinks(today_orders))`,
  testAssertion:
    'assert count_drinks(["chai", "coffee", "chai", "tea", "coffee", "chai"]) == {"chai": 3, "coffee": 2, "tea": 1}\nassert count_drinks([]) == {}\nassert count_drinks(["latte"]) == {"latte": 1}',
  dryRun: [
    { step: 1, line: 'counts = {}', state: 'counts is empty: {}' },
    { step: 2, line: 'drink = "chai"', state: 'counts becomes {"chai": 1}' },
    { step: 3, line: 'drink = "coffee"', state: 'counts becomes {"chai": 1, "coffee": 1}' },
    { step: 4, line: 'drink = "chai"', state: 'counts becomes {"chai": 2, "coffee": 1}' },
    { step: 5, line: 'drink = "tea"', state: 'counts becomes {"chai": 2, "coffee": 1, "tea": 1}' },
    { step: 6, line: 'drink = "coffee"', state: 'counts becomes {"chai": 2, "coffee": 2, "tea": 1}' },
    { step: 7, line: 'drink = "chai"', state: 'counts becomes {"chai": 3, "coffee": 2, "tea": 1}' },
    { step: 8, line: 'return counts', state: 'Returns {"chai": 3, "coffee": 2, "tea": 1}' },
  ],
  whyItWorks: {
    timeComplexity: 'O(n) — one look per order',
    spaceComplexity: 'O(k) — one slot per unique drink',
    plainExplanation:
      'We read the notebook exactly once from top to bottom. Updating a dictionary takes roughly the same tiny amount of time no matter how many drinks Maya sells.',
  },
  tryItYourself: {
    question:
      'Maya also wants to know which drink was the single best-seller today. Write a function best_seller(orders) that returns the drink name with the highest count (or "" if orders is empty).',
    sampleInput: '["chai", "coffee", "chai", "tea", "chai"]',
    sampleOutput: '"chai"',
    starterCode: `def best_seller(orders: list[str]) -> str:
    # Step 1: count each drink
    # Step 2: return the drink with the largest count (or "" if empty)
    pass

print(best_seller(["chai", "coffee", "chai", "tea", "chai"]))
`,
    answerCode: `def best_seller(orders: list[str]) -> str:
    if not orders:
        return ""
    counts: dict[str, int] = {}
    for drink in orders:
        counts[drink] = counts.get(drink, 0) + 1
    return max(counts, key=lambda name: counts[name])
`,
    answerAssertion:
      'assert best_seller(["chai", "coffee", "chai", "tea", "chai"]) == "chai"\nassert best_seller([]) == ""',
  },
};
