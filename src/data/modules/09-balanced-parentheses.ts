import { DSAModule } from '../../types/dsa';

export const balancedParenthesesModule: DSAModule = {
  id: 'balanced-parentheses',
  order: 9,
  title: 'Balanced Parentheses',
  categoryId: 'stacks',
  categoryName: 'Stacks',
  difficulty: 'Easy',
  estimatedMinutes: 15,
  summary: 'Validate nested delimiters using a Last-In, First-Out (LIFO) stack.',
  concept:
    'In properly nested expressions, the most recently opened bracket must be the first one closed. A stack naturally models this rule: push every opening bracket, and whenever you see a closing bracket, confirm the stack is non-empty and its top matches the corresponding opener.',
  realWorldApplication:
    'Source-code syntax checkers, JSON/XML/HTML tag validators, spreadsheet formula parsers, and mathematical expression evaluators.',
  howItWorksSteps: [
    'Map each closing bracket to its expected opening bracket: ) -> (, ] -> [, } -> {.',
    'Initialize an empty stack.',
    'Iterate through each character ch in the string.',
    'If ch is an opening bracket, push it onto the stack.',
    'If ch is a closing bracket, verify stack is non-empty and stack.pop() equals the matching opener; else return False.',
    'Return True only if the stack is empty after scanning the entire string.',
  ],
  pseudocode: `FUNCTION is_balanced(s):
  stack = empty stack
  pairs = { ')': '(', ']': '[', '}': '{' }
  FOR ch IN s:
    IF ch IN '([{':
      push ch to stack
    ELSE IF ch IN pairs:
      IF stack is empty OR pop(stack) != pairs[ch]:
        RETURN FALSE
  RETURN stack is empty`,
  pythonImplementation: `def is_balanced(s: str) -> bool:
    pairs = {')': '(', ']': '[', '}': '{'}
    openers = {'(', '[', '{'}
    stack: list[str] = []

    for ch in s:
        if ch in openers:
            stack.append(ch)
        elif ch in pairs:
            # Closing bracket with empty stack or wrong opener is invalid
            if not stack or stack.pop() != pairs[ch]:
                return False

    # Valid only if no unclosed openers remain
    return len(stack) == 0`,
  timeComplexity: {
    best: 'O(1)',
    average: 'O(n)',
    worst: 'O(n)',
    explanation:
      'Every character is pushed and popped at most once, giving linear runtime proportional to string length.',
  },
  spaceComplexity: {
    auxiliary: 'O(n)',
    explanation:
      'In the worst case (e.g., "(((((("), all n characters are stored on the stack simultaneously.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '"{[()]}"', expected: 'True', note: 'Properly nested mixed brackets.' },
    { kind: 'Empty', input: '""', expected: 'True', note: 'Empty string has zero mismatches.' },
    { kind: 'Boundary', input: '"("', expected: 'False', note: 'Leftover opener on stack.' },
    { kind: 'Invalid', input: '"([)]"', expected: 'False', note: 'Wrong nesting order.' },
    { kind: 'Boundary', input: '")("', expected: 'False', note: 'Closing bracket before opener.' },
  ],
  optimizedAlternative: {
    title: 'Integer Counter (Single Bracket Type Only)',
    description:
      'When only one bracket kind "(" and ")" exists, you do not need a stack—just increment a depth counter on "(", decrement on ")", fail if depth drops below 0, and require depth == 0 at the end.',
    complexity: 'O(n) time, O(1) space (single type)',
  },
  practiceLinks: [
    { label: 'LeetCode 20: Valid Parentheses', url: 'https://leetcode.com/problems/valid-parentheses/' },
    { label: 'LeetCode 1249: Minimum Remove to Make Valid', url: 'https://leetcode.com/problems/minimum-remove-to-make-valid-parentheses/' },
  ],
  visualizerId: 'stack',
  problem: {
    title: 'Expression Bracket Validator',
    scenario:
      'Given a string containing parentheses (), brackets [], and braces {} (possibly alongside letters or operators), determine whether every opening delimiter is properly closed in the correct nested order.',
    difficulty: 'Easy',
    inputFormat: 's: str',
    outputFormat: 'bool — True if balanced, else False.',
    constraints: ['0 <= len(s) <= 10^5'],
    examples: [
      {
        input: 's = "()[]{}"',
        output: 'True',
        explanation: 'Each bracket closes immediately after opening.',
      },
      {
        input: 's = "([)]"',
        output: 'False',
        explanation: 'Round bracket cannot close while square bracket is still open.',
      },
    ],
    entryFunction: 'is_balanced',
    starterCode: `def is_balanced(s):
    """Return True if brackets (), [], {} in s are balanced, else False."""
    # Write your stack-based solution here
    pass
`,
    referenceSolution: `def is_balanced(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    openers = {'(', '[', '{'}
    stack = []
    for ch in s:
        if ch in openers:
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return len(stack) == 0
`,
    hints: [
      'Use a Python list as a LIFO stack with append() and pop().',
      'Always check if stack is empty before calling pop() to avoid IndexError.',
      'After the loop, verify len(stack) == 0 to catch unclosed openers like "((".',
    ],
    visibleTests: [
      { inputDisplay: '"{[()]}"', argsJson: '["{[()]}"]', expectedJson: 'true' },
      { inputDisplay: '"([)]"', argsJson: '["([)]"]', expectedJson: 'false' },
      { inputDisplay: '""', argsJson: '[""]', expectedJson: 'true' },
      { inputDisplay: '")("', argsJson: '[")("]', expectedJson: 'false' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '["((("]', expectedJson: 'false' },
      { inputDisplay: 'hidden', argsJson: '["(a + [b * {c}])"]', expectedJson: 'true' },
      { inputDisplay: 'hidden', argsJson: '["{[]}(())"]', expectedJson: 'true' },
      { inputDisplay: 'hidden', argsJson: '["]"]', expectedJson: 'false' },
    ],
    relatedTopics: ['Stacks', 'Strings', 'Parsing'],
  },
};
