import { DSAModule } from '../../types/dsa';

export const pythonListsDictsModule: DSAModule = {
  id: 'python-lists-dicts',
  order: 26,
  title: 'Python Frequency Counting (Dicts & Sets)',
  categoryId: 'python-fundamentals',
  categoryName: 'Python Fundamentals',
  difficulty: 'Easy',
  estimatedMinutes: 12,
  summary:
    'Master Python dictionaries, sets, string normalization, and safe lookups by finding the most frequent word cleanly.',
  realWorldStory: {
    title: 'Ananya’s Cafe Feedback Board',
    story:
      'Every evening, Ananya collects short feedback tags from cafe customers—sometimes uppercase, sometimes lowercase, sometimes with extra spaces. She wants to know which word shows up the most without scanning the list by hand.',
    problem:
      'Given a list of word strings (mixed case, possibly whitespace-padded), return the lowercase word that appears most often. Break ties alphabetically; return "" if no valid words exist.',
    sampleInput: 'words = ["Latte", " coffee ", "LATTE", "tea", "Coffee", "latte"]',
    sampleOutput: '"latte"',
    thinkingSteps: [
      'Slow way: for every word, loop through the whole list again to count matches—O(n²) work.',
      'Better way: normalize each word with .strip().lower(), skip empty strings, and count using a Python dictionary.',
      'Scan counts once keeping the highest frequency (and alphabetically smallest word on ties).',
    ],
    pythonAnswer: `def most_frequent_word(words):
    counts = {}
    for raw in words:
        word = raw.strip().lower()
        if not word:
            continue
        counts[word] = counts.get(word, 0) + 1

    if not counts:
        return ""

    best_word = ""
    best_count = -1
    for word, count in counts.items():
        if count > best_count or (count == best_count and word < best_word):
            best_word = word
            best_count = count
    return best_word

print(most_frequent_word(["Latte", " coffee ", "LATTE", "tea", "Coffee", "latte"]))`,
    dryRun: [
      '"Latte" -> "latte": counts={"latte": 1}',
      '" coffee " -> "coffee": counts={"latte": 1, "coffee": 1}',
      '"LATTE" -> "latte": counts={"latte": 2, "coffee": 1}',
      '"tea" -> "tea": counts={"latte": 2, "coffee": 1, "tea": 1}',
      '"Coffee" -> "coffee": counts={"latte": 2, "coffee": 2, "tea": 1}',
      '"latte" -> "latte": counts={"latte": 3, "coffee": 2, "tea": 1}',
      'Return "latte" (count 3)',
    ],
  },
  concept:
    'Python dictionaries (dict) map immutable keys to values in average O(1) lookup and update time. Combining str.strip(), str.lower(), and dict.get(key, 0) is the foundational pattern behind counting, grouping, indexing, and deduplicating data in Python.',
  realWorldApplication:
    'Log aggregation, survey tag analysis, e-commerce search term reporting, spam word counting, and NLP tokenization pipelines.',
  howItWorksSteps: [
    'Create an empty dictionary counts = {}.',
    'Normalize each raw string with strip().lower(); skip empty results.',
    'Increment counts[word] using counts.get(word, 0) + 1.',
    'Return "" if counts is empty; otherwise pick the word with the highest count (smallest alphabetically on ties).',
  ],
  pseudocode: `function mostFrequentWord(words):
    counts = empty map
    for raw in words:
        w = trim(lowercase(raw))
        if w is empty: continue
        counts[w] = counts.get(w, 0) + 1
    if counts is empty: return ""
    return key minimizing (-counts[k], k)`,
  pythonImplementation: `def most_frequent_word(words: list[str]) -> str:
    """Return the most frequent normalized word; ties break alphabetically."""
    counts: dict[str, int] = {}
    for raw in words:
        word = raw.strip().lower()
        if not word:
            continue
        counts[word] = counts.get(word, 0) + 1

    if not counts:
        return ""

    best_word = ""
    best_count = -1
    for word, count in counts.items():
        if count > best_count or (count == best_count and word < best_word):
            best_word = word
            best_count = count
    return best_word`,
  timeComplexity: {
    best: 'O(n · L)',
    average: 'O(n · L)',
    worst: 'O(n · L)',
    explanation: 'n is the number of words and L is average word length; dictionary updates take O(1) amortized time.',
  },
  spaceComplexity: {
    auxiliary: 'O(u · L)',
    explanation: 'Stores u unique normalized words in the dictionary.',
  },
  lessonTestCases: [
    { kind: 'Normal', input: '["Latte", " coffee ", "LATTE", "tea", "Coffee", "latte"]', expected: '"latte"', note: 'Case-insensitive and whitespace-trimmed.' },
    { kind: 'Empty', input: '[]', expected: '""', note: 'Empty input returns empty string.' },
    { kind: 'Duplicate', input: '["beta", "alpha", "beta", "alpha"]', expected: '"alpha"', note: 'Ties break alphabetically.' },
    { kind: 'Invalid', input: '["   ", ""]', expected: '""', note: 'Blank entries are ignored.' },
  ],
  optimizedAlternative: {
    title: 'collections.Counter',
    description: 'Python’s standard library Counter builds frequency maps in C-speed internals and pairs nicely with min(counts, key=lambda w: (-counts[w], w)).',
    complexity: 'O(n · L) time, O(u · L) space',
  },
  practiceLinks: [
    { label: 'Python Docs: Dictionaries', url: 'https://docs.python.org/3/tutorial/datastructures.html#dictionaries' },
    { label: 'Python Docs: collections.Counter', url: 'https://docs.python.org/3/library/collections.html#collections.Counter' },
  ],
  problem: {
    title: 'Cafe Top Feedback Word',
    scenario:
      'Given a list of raw feedback strings, normalize them by trimming whitespace and lowercasing, ignore blank entries, and return the most frequent word. Break ties alphabetically; return "" when no valid words exist.',
    difficulty: 'Easy',
    inputFormat: 'words: list[str]',
    outputFormat: 'str',
    constraints: [
      '0 <= len(words) <= 10^4',
      '0 <= len(words[i]) <= 100',
    ],
    examples: [
      {
        input: '["Latte", " coffee ", "LATTE", "tea", "Coffee", "latte"]',
        output: '"latte"',
        explanation: '"latte" appears 3 times, beating "coffee" (2) and "tea" (1).',
      },
      {
        input: '["beta", "alpha", "beta", "alpha"]',
        output: '"alpha"',
        explanation: 'Both appear twice; "alpha" < "beta".',
      },
    ],
    entryFunction: 'most_frequent_word',
    starterCode: `def most_frequent_word(words):
    # Normalize each word and count occurrences with a dict
    pass
`,
    referenceSolution: `def most_frequent_word(words):
    counts = {}
    for raw in words:
        word = raw.strip().lower()
        if not word:
            continue
        counts[word] = counts.get(word, 0) + 1

    if not counts:
        return ""

    best_word = ""
    best_count = -1
    for word, count in counts.items():
        if count > best_count or (count == best_count and word < best_word):
            best_word = word
            best_count = count
    return best_word
`,
    hints: [
      'Call .strip().lower() on each entry before counting.',
      'Skip strings that become empty after stripping whitespace.',
      'Use counts.get(word, 0) + 1 and check alphabetical order on ties.',
    ],
    visibleTests: [
      { inputDisplay: '["Latte", " coffee ", "LATTE", "tea", "Coffee", "latte"]', argsJson: '[["Latte"," coffee ","LATTE","tea","Coffee","latte"]]', expectedJson: '"latte"' },
      { inputDisplay: '["beta", "alpha", "beta", "alpha"]', argsJson: '[["beta","alpha","beta","alpha"]]', expectedJson: '"alpha"' },
      { inputDisplay: '[]', argsJson: '[[]]', expectedJson: '""' },
      { inputDisplay: '["   ", ""]', argsJson: '[["   ",""]]', expectedJson: '""' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[["Solo"]]', expectedJson: '"solo"' },
      { inputDisplay: 'hidden', argsJson: '[["z","a","b","a","z","c"]]', expectedJson: '"a"' },
      { inputDisplay: 'hidden', argsJson: '[["", "  PyThOn ", "python", "PYTHON"]]', expectedJson: '"python"' },
      { inputDisplay: 'hidden', argsJson: '[["one","two","three","two","three","three"]]', expectedJson: '"three"' },
    ],
    relatedTopics: ['Python Fundamentals', 'Dictionaries', 'Strings'],
  },
};
