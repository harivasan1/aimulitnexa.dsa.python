import { CategoryStory } from '../../types/story';

export const stringsStory: CategoryStory = {
  categoryId: 'strings',
  categoryName: 'Strings',
  title: 'Liam’s Username Anagram Check',
  story:
    'Liam moderates a word game app. Two players try to register the handles "listen" and "silent". To avoid confusing players with rearranged versions of the same word, Liam checks if two strings use the exact same letters the exact same number of times.',
  problemStatement:
    'Given two strings a and b, return True if they are anagrams of each other (ignoring letter case and spaces).',
  sampleInput: 'a = "Listen", b = "Silent"',
  sampleOutput: 'True',
  slowWay: {
    summary: 'Sort both strings and compare the sorted lists.',
    whySlow:
      'Sorting takes O(n log n) time, which does extra reordering work we do not actually need.',
  },
  betterWay: {
    summary: 'Count how many times each letter appears in one dictionary: +1 for word a, -1 for word b.',
    steps: [
      'Normalize both strings to lowercase and remove spaces.',
      'If their lengths differ, return False immediately.',
      'Add 1 to counts[ch] for every character in a.',
      'Subtract 1 from counts[ch] for every character in b.',
      'Return True if every value in counts equals 0.',
    ],
  },
  pythonCode: `def are_anagrams(a: str, b: str) -> bool:
    clean_a = a.replace(" ", "").lower()
    clean_b = b.replace(" ", "").lower()
    if len(clean_a) != len(clean_b):
        return False

    counts: dict[str, int] = {}
    for ch in clean_a:
        counts[ch] = counts.get(ch, 0) + 1
    for ch in clean_b:
        if counts.get(ch, 0) == 0:
            return False
        counts[ch] -= 1

    return True

# Example run
print(are_anagrams("Listen", "Silent"))`,
  testAssertion:
    'assert are_anagrams("Listen", "Silent") is True\nassert are_anagrams("Dormitory", "Dirty room") is True\nassert are_anagrams("hello", "world") is False',
  dryRun: [
    { step: 1, line: 'clean_a = "listen", clean_b = "silent"', state: 'Both have length 6' },
    { step: 2, line: 'count clean_a', state: 'counts = {l:1, i:1, s:1, t:1, e:1, n:1}' },
    { step: 3, line: 'subtract "s","i","l","e","n","t"', state: 'Every letter hits 0 cleanly' },
    { step: 4, line: 'return True', state: 'Returns True' },
  ],
  whyItWorks: {
    timeComplexity: 'O(n) — single count pass per word',
    spaceComplexity: 'O(k) — one slot per distinct character',
    plainExplanation:
      'Think of a jar of letter tiles. You drop word A’s tiles in and pull word B’s tiles back out. If you never run out of a tile and finish with an exact match, they are anagrams.',
  },
  tryItYourself: {
    question:
      'Write a function first_unique_char(s) that returns the index of the first character in s that appears only once, or -1 if every character repeats.',
    sampleInput: '"aabbcddee"',
    sampleOutput: '4',
    starterCode: `def first_unique_char(s: str) -> int:
    # Return the index of the first non-repeating character, or -1
    pass

print(first_unique_char("aabbcddee"))
`,
    answerCode: `def first_unique_char(s: str) -> int:
    counts: dict[str, int] = {}
    for ch in s:
        counts[ch] = counts.get(ch, 0) + 1
    for i, ch in enumerate(s):
        if counts[ch] == 1:
            return i
    return -1
`,
    answerAssertion:
      'assert first_unique_char("aabbcddee") == 4\nassert first_unique_char("aabb") == -1',
  },
};
