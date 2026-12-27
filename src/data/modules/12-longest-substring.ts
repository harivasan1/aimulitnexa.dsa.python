import { DSAModule } from '../../types/dsa';

export const longestSubstringModule: DSAModule = {
  id: 'longest-substring',
  order: 12,
  title: 'Longest Substring Without Repeating Characters',
  categoryId: 'strings',
  categoryName: 'Strings',
  difficulty: 'Medium',
  estimatedMinutes: 22,
  summary: 'Expand and shrink a sliding window in one pass to track the longest unique-character span.',
  concept:
    'A sliding window [left, right] represents the current duplicate-free substring. We keep a dictionary mapping each character to its most recent index. When the right character was already seen inside the active window (last_seen[ch] >= left), we jump left directly to last_seen[ch] + 1 instead of stepping one character at a time.',
  realWorldApplication:
    'Token deduplication in streaming parsers, finding unique symbol spans in telemetry/DNA sequences, and sliding-window rate-limiting logic.',
  howItWorksSteps: [
    'Initialize last_seen = {}, left = 0, and best = 0.',
    'Enumerate right, ch in s.',
    'If ch is in last_seen and last_seen[ch] >= left, advance left = last_seen[ch] + 1.',
    'Update last_seen[ch] = right.',
    'Update best = max(best, right - left + 1).',
    'Return best.',
  ],
  pseudocode: `FUNCTION length_of_longest_substring(s):
  last_seen = empty map
  left = 0
  best = 0
  FOR right FROM 0 TO length(s) - 1:
    ch = s[right]
    IF ch IN last_seen AND last_seen[ch] >= left:
      left = last_seen[ch] + 1
    last_seen[ch] = right
    best = MAX(best, right - left + 1)
  RETURN best`,
  pythonImplementation: `def length_of_longest_substring(s: str) -> int:
    last_seen: dict[str, int] = {}
    left = 0
    best = 0

    for right, ch in enumerate(s):
        # Jump left past the previous occurrence only if it sits inside [left, right]
        if ch in last_seen and last_seen[ch] >= left:
            left = last_seen[ch] + 1

        last_seen[ch] = right
        window_len = right - left + 1
        if window_len > best:
            best = window_len

    return best`,
  timeComplexity: {
    best: 'O(n)',
    average: 'O(n)',
    worst: 'O(n)',
    explanation:
      'Both left and right move strictly forward across the string, visiting each index at most once with O(1) dictionary lookups.',
  },
  spaceComplexity: {
    auxiliary: 'O(min(n, k))',
    explanation:
      'The dictionary holds at most one entry per distinct character in alphabet size k (bounded by string length n).',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '"abcabcbb"', expected: '3', note: 'Best substring is "abc".' },
    { kind: 'Empty', input: '""', expected: '0', note: 'Empty string length is 0.' },
    { kind: 'Duplicate', input: '"bbbbb"', expected: '1', note: 'Every char repeats.' },
    { kind: 'Normal', input: '"pwwkew"', expected: '3', note: 'Best substring is "wke", not subsequence "pwke".' },
    { kind: 'Boundary', input: '"abba"', expected: '2', note: 'Checks last_seen[ch] >= left so left never moves backward.' },
  ],
  optimizedAlternative: {
    title: 'Fixed-Size ASCII Array',
    description:
      'If inputs are guaranteed pure ASCII (0–127), replace the Python dictionary with a 128-element integer list initialized to -1 for faster direct indexing and zero hashing overhead.',
    complexity: 'O(n) time, O(1) fixed space (ASCII)',
  },
  practiceLinks: [
    { label: 'LeetCode 3: Longest Substring Without Repeating Characters', url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/' },
    { label: 'LeetCode 159: At Most Two Distinct Characters', url: 'https://leetcode.com/problems/longest-substring-with-at-most-two-distinct-characters/' },
  ],
  problem: {
    title: 'Unique Character Window',
    scenario:
      'Given a string s, find the length of the longest contiguous substring that contains zero repeated characters.',
    difficulty: 'Medium',
    inputFormat: 's: str',
    outputFormat: 'int — length of the longest substring with all unique characters.',
    constraints: ['0 <= len(s) <= 10^5', 's may contain letters, digits, symbols, and spaces.'],
    examples: [
      {
        input: 's = "abcabcbb"',
        output: '3',
        explanation: 'The answer is "abc", with length 3.',
      },
      {
        input: 's = "abba"',
        output: '2',
        explanation: 'Either "ab" or "ba" has length 2.',
      },
    ],
    entryFunction: 'length_of_longest_substring',
    starterCode: `def length_of_longest_substring(s):
    """Return length of the longest substring of s with no repeated characters."""
    # Write your O(n) sliding window solution here
    pass
`,
    referenceSolution: `def length_of_longest_substring(s):
    last_seen = {}
    left = 0
    best = 0
    for right, ch in enumerate(s):
        if ch in last_seen and last_seen[ch] >= left:
            left = last_seen[ch] + 1
        last_seen[ch] = right
        if right - left + 1 > best:
            best = right - left + 1
    return best
`,
    hints: [
      'A substring must be contiguous—do not confuse it with a subsequence.',
      'Track the last index each character appeared in a dictionary.',
      'Critical guard: only update left when last_seen[ch] >= left, so left never jumps backward (test with "abba").',
    ],
    visibleTests: [
      { inputDisplay: '"abcabcbb"', argsJson: '["abcabcbb"]', expectedJson: '3' },
      { inputDisplay: '"bbbbb"', argsJson: '["bbbbb"]', expectedJson: '1' },
      { inputDisplay: '"pwwkew"', argsJson: '["pwwkew"]', expectedJson: '3' },
      { inputDisplay: '""', argsJson: '[""]', expectedJson: '0' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '["abba"]', expectedJson: '2' },
      { inputDisplay: 'hidden', argsJson: '[" "]', expectedJson: '1' },
      { inputDisplay: 'hidden', argsJson: '["dvdf"]', expectedJson: '3' },
      { inputDisplay: 'hidden', argsJson: '["abcdefg"]', expectedJson: '7' },
    ],
    relatedTopics: ['Strings', 'Sliding Window', 'Hashing'],
  },
};
