import { DSAModule } from '../../types/dsa';

export const nQueensModule: DSAModule = {
  id: 'n-queens',
  order: 20,
  title: 'N-Queens',
  categoryId: 'recursion-and-backtracking',
  categoryName: 'Recursion and Backtracking',
  difficulty: 'Hard',
  estimatedMinutes: 30,
  summary: 'Count all valid placements of N non-attacking queens on an N×N chessboard using pruned backtracking.',
  concept:
    'Placing one queen per row reduces the search to picking a column per row while ensuring no two queens share the same column, main diagonal (row - col), or anti-diagonal (row + col). Using three sets gives O(1) conflict checks so invalid branches are pruned immediately before recursing deeper.',
  realWorldApplication:
    'Constraint satisfaction solvers, scheduling conflicts with exclusion rules, VLSI circuit layout checks, and demonstrating search-space pruning.',
  howItWorksSteps: [
    'Handle n <= 0 by returning 0.',
    'Maintain three sets: cols, diag1 (row - col), and diag2 (row + col).',
    'Define backtrack(row): if row == n, a complete valid placement was found—increment count.',
    'For each col in range(n), skip if col in cols, (row - col) in diag1, or (row + col) in diag2.',
    'Place queen (add to all three sets), recurse to backtrack(row + 1), then backtrack (remove from all three sets).',
  ],
  pseudocode: `FUNCTION count_n_queens(n):
  IF n <= 0: RETURN 0
  cols = empty set, diag1 = empty set, diag2 = empty set
  count = 0

  FUNCTION backtrack(row):
    IF row == n:
      count += 1
      RETURN
    FOR col FROM 0 TO n - 1:
      IF col IN cols OR (row - col) IN diag1 OR (row + col) IN diag2:
        CONTINUE
      add col, row-col, row+col to sets
      backtrack(row + 1)
      remove col, row-col, row+col from sets

  backtrack(0)
  RETURN count`,
  pythonImplementation: `def count_n_queens(n: int) -> int:
    if n <= 0:
        return 0

    cols: set[int] = set()
    diag1: set[int] = set()  # Constant row - col along top-left to bottom-right diagonals
    diag2: set[int] = set()  # Constant row + col along top-right to bottom-left diagonals
    solutions = 0

    def backtrack(row: int) -> None:
        nonlocal solutions
        if row == n:
            solutions += 1
            return

        for col in range(n):
            d1 = row - col
            d2 = row + col
            if col in cols or d1 in diag1 or d2 in diag2:
                continue

            cols.add(col)
            diag1.add(d1)
            diag2.add(d2)

            backtrack(row + 1)

            # Undo choice (backtrack) so sibling columns see clean state
            cols.remove(col)
            diag1.remove(d1)
            diag2.remove(d2)

    backtrack(0)
    return solutions`,
  timeComplexity: {
    best: 'O(N!)',
    average: 'O(N!)',
    worst: 'O(N!)',
    explanation:
      'Row 0 has N choices, row 1 at most N - 1, and diagonal pruning eliminates far more branches in practice than pure permutation search.',
  },
  spaceComplexity: {
    auxiliary: 'O(N)',
    explanation:
      'The three constraint sets hold at most N entries each, and recursion depth is exactly N.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: 'n = 4', expected: '2', note: 'Two classic symmetric solutions.' },
    { kind: 'Boundary', input: 'n = 1', expected: '1', note: 'Single cell holds one queen.' },
    { kind: 'Boundary', input: 'n = 2 or n = 3', expected: '0', note: 'No valid placement exists.' },
    { kind: 'Invalid', input: 'n = 0', expected: '0', note: 'Zero-sized board returns 0.' },
    { kind: 'Normal', input: 'n = 8', expected: '92', note: 'Classic Eight Queens puzzle.' },
  ],
  optimizedAlternative: {
    title: 'Bitmask Backtracking & Symmetry Halving',
    description:
      'Replacing Python sets with integer bitmasks makes conflict checks single CPU bitwise operations (AND/OR/shifts), and exploring only half of row 0 doubles speed by mirror symmetry.',
    complexity: 'O(N!) with far lower constant factor',
  },
  practiceLinks: [
    { label: 'LeetCode 52: N-Queens II', url: 'https://leetcode.com/problems/n-queens-ii/' },
    { label: 'LeetCode 51: N-Queens (Boards)', url: 'https://leetcode.com/problems/n-queens/' },
  ],
  problem: {
    title: 'Count Valid Queen Placements',
    scenario:
      'Given board dimension n, return the total number of distinct ways to place n queens on an n×n chessboard so that no two queens attack each other horizontally, vertically, or diagonally. Return 0 if n <= 0.',
    difficulty: 'Hard',
    inputFormat: 'n: int',
    outputFormat: 'int — number of distinct valid board configurations.',
    constraints: ['0 <= n <= 10'],
    examples: [
      {
        input: 'n = 4',
        output: '2',
        explanation: 'There are exactly 2 distinct solutions to the 4-Queens puzzle.',
      },
      {
        input: 'n = 8',
        output: '92',
        explanation: 'The classic 8-Queens puzzle has 92 distinct solutions.',
      },
    ],
    entryFunction: 'count_n_queens',
    starterCode: `def count_n_queens(n):
    """Return the count of valid placements of n queens on an n x n board."""
    # Implement pruned backtracking with cols, row-col, and row+col sets
    pass
`,
    referenceSolution: `def count_n_queens(n):
    if n <= 0:
        return 0
    cols = set()
    diag1 = set()
    diag2 = set()
    solutions = 0

    def backtrack(row):
        nonlocal solutions
        if row == n:
            solutions += 1
            return
        for col in range(n):
            d1 = row - col
            d2 = row + col
            if col in cols or d1 in diag1 or d2 in diag2:
                continue
            cols.add(col)
            diag1.add(d1)
            diag2.add(d2)
            backtrack(row + 1)
            cols.remove(col)
            diag1.remove(d1)
            diag2.remove(d2)

    backtrack(0)
    return solutions
`,
    hints: [
      'Place exactly one queen per row to automatically eliminate row conflicts.',
      'All squares on a main diagonal share the same (row - col); anti-diagonals share (row + col).',
      'Always undo your additions (remove from sets) right after the recursive call returns.',
    ],
    visibleTests: [
      { inputDisplay: 'n = 4', argsJson: '[4]', expectedJson: '2' },
      { inputDisplay: 'n = 1', argsJson: '[1]', expectedJson: '1' },
      { inputDisplay: 'n = 2', argsJson: '[2]', expectedJson: '0' },
      { inputDisplay: 'n = 0', argsJson: '[0]', expectedJson: '0' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[3]', expectedJson: '0' },
      { inputDisplay: 'hidden', argsJson: '[5]', expectedJson: '10' },
      { inputDisplay: 'hidden', argsJson: '[6]', expectedJson: '4' },
      { inputDisplay: 'hidden', argsJson: '[8]', expectedJson: '92' },
    ],
    relatedTopics: ['Backtracking', 'Recursion', 'Constraint Satisfaction'],
  },
};
