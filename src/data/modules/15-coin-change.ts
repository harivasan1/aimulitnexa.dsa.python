import { DSAModule } from '../../types/dsa';

export const coinChangeModule: DSAModule = {
  id: 'coin-change',
  order: 15,
  title: 'Coin Change',
  categoryId: 'dynamic-programming',
  categoryName: 'Dynamic Programming',
  difficulty: 'Medium',
  estimatedMinutes: 26,
  summary: 'Compute the fewest coins needed to make any target amount using bottom-up dynamic programming.',
  concept:
    'A greedy choice (always pick the largest coin) fails for arbitrary denominations—for example, coins [1, 3, 4] and amount 6 gives greedy 4+1+1 (3 coins) instead of optimal 3+3 (2 coins). Bottom-up DP builds dp[a] = fewest coins needed for amount a by testing every coin <= a and taking 1 + dp[a - coin].',
  realWorldApplication:
    'Vending machine / ATM change dispensers with non-canonical denominations, minimizing shipping box counts, and resource packing under exact budgets.',
  howItWorksSteps: [
    'If amount < 0, return -1; if amount == 0, return 0.',
    'Create dp array of size amount + 1 filled with sentinel amount + 1 (unreachable).',
    'Set base case dp[0] = 0.',
    'For each amount a from 1 to target:',
    'For each positive coin c <= a, update dp[a] = min(dp[a], dp[a - c] + 1).',
    'Return dp[amount] if dp[amount] <= amount else -1.',
  ],
  pseudocode: `FUNCTION coin_change(coins, amount):
  IF amount < 0: RETURN -1
  IF amount == 0: RETURN 0
  INF = amount + 1
  dp = array of size (amount + 1) filled with INF
  dp[0] = 0
  FOR a FROM 1 TO amount:
    FOR coin IN coins:
      IF 0 < coin <= a:
        dp[a] = MIN(dp[a], dp[a - coin] + 1)
  RETURN dp[amount] IF dp[amount] <= amount ELSE -1`,
  pythonImplementation: `def coin_change(coins: list[int], amount: int) -> int:
    if amount < 0:
        return -1
    if amount == 0:
        return 0

    # amount + 1 acts as infinity because minimum coin value >= 1
    inf = amount + 1
    dp = [inf] * (amount + 1)
    dp[0] = 0

    for a in range(1, amount + 1):
        for coin in coins:
            if 0 < coin <= a:
                candidate = dp[a - coin] + 1
                if candidate < dp[a]:
                    dp[a] = candidate

    return dp[amount] if dp[amount] != inf else -1`,
  timeComplexity: {
    best: 'O(amount)',
    average: 'O(amount × len(coins))',
    worst: 'O(amount × len(coins))',
    explanation:
      'Outer loop iterates over amount states, inner loop tests each denomination once.',
  },
  spaceComplexity: {
    auxiliary: 'O(amount)',
    explanation:
      'Stores a single 1D table dp of length amount + 1.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: 'coins = [1, 2, 5], amount = 11', expected: '3', note: '5 + 5 + 1 = 11.' },
    { kind: 'Boundary', input: 'coins = [1, 3, 4], amount = 6', expected: '2', note: 'Beats greedy (4+1+1) with 3+3.' },
    { kind: 'Invalid', input: 'coins = [2], amount = 3', expected: '-1', note: 'Impossible amount returns -1.' },
    { kind: 'Empty', input: 'coins = [1], amount = 0', expected: '0', note: 'Zero amount needs zero coins.' },
    { kind: 'Empty', input: 'coins = [], amount = 5', expected: '-1', note: 'No coins available for positive amount.' },
  ],
  optimizedAlternative: {
    title: 'BFS Shortest Path on Remainders',
    description:
      'Viewing each remaining amount as a graph node, BFS finds the minimum coin count level by level and can terminate early when the answer is small even if coins are sparse.',
    complexity: 'O(amount × len(coins)) worst, faster early exit',
  },
  practiceLinks: [
    { label: 'LeetCode 322: Coin Change', url: 'https://leetcode.com/problems/coin-change/' },
    { label: 'LeetCode 518: Coin Change II (Combinations)', url: 'https://leetcode.com/problems/coin-change-ii/' },
  ],
  problem: {
    title: 'Minimum Coins Dispenser',
    scenario:
      'You are given an unlimited supply of coins with given integer denominations and a target amount. Return the minimum number of coins required to make up exactly that amount, or -1 if it cannot be formed.',
    difficulty: 'Medium',
    inputFormat: 'coins: list[int], amount: int',
    outputFormat: 'int — minimum coin count, or -1 if impossible.',
    constraints: ['0 <= len(coins) <= 50', '0 <= amount <= 10^4', 'Coins are positive integers (ignore any <= 0 if present).'],
    examples: [
      {
        input: 'coins = [1, 2, 5], amount = 11',
        output: '3',
        explanation: '11 = 5 + 5 + 1 uses 3 coins.',
      },
      {
        input: 'coins = [1, 3, 4], amount = 6',
        output: '2',
        explanation: '6 = 3 + 3 beats greedy 4 + 1 + 1.',
      },
    ],
    entryFunction: 'coin_change',
    starterCode: `def coin_change(coins, amount):
    """Return fewest coins needed to sum to amount, or -1 if impossible."""
    # Write your bottom-up dynamic programming solution here
    pass
`,
    referenceSolution: `def coin_change(coins, amount):
    if amount < 0:
        return -1
    if amount == 0:
        return 0
    inf = amount + 1
    dp = [inf] * (amount + 1)
    dp[0] = 0
    for a in range(1, amount + 1):
        for coin in coins:
            if 0 < coin <= a:
                cand = dp[a - coin] + 1
                if cand < dp[a]:
                    dp[a] = cand
    return dp[amount] if dp[amount] != inf else -1
`,
    hints: [
      'Greedy fails on coins = [1, 3, 4], amount = 6. Use dynamic programming instead.',
      'Let dp[a] be the fewest coins needed to build exact amount a.',
      'Initialize dp with amount + 1 (an impossible count) and dp[0] = 0.',
    ],
    visibleTests: [
      { inputDisplay: 'coins=[1,2,5], amount=11', argsJson: '[[1,2,5],11]', expectedJson: '3' },
      { inputDisplay: 'coins=[1,3,4], amount=6', argsJson: '[[1,3,4],6]', expectedJson: '2' },
      { inputDisplay: 'coins=[2], amount=3', argsJson: '[[2],3]', expectedJson: '-1' },
      { inputDisplay: 'coins=[1], amount=0', argsJson: '[[1],0]', expectedJson: '0' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[[],5]', expectedJson: '-1' },
      { inputDisplay: 'hidden', argsJson: '[[],0]', expectedJson: '0' },
      { inputDisplay: 'hidden', argsJson: '[[2,5,10,1],27]', expectedJson: '4' },
      { inputDisplay: 'hidden', argsJson: '[[5,10],3]', expectedJson: '-1' },
    ],
    relatedTopics: ['Dynamic Programming', 'Unbounded Knapsack', 'Bottom-Up'],
  },
};
