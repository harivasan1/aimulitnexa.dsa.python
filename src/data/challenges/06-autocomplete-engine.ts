import { RealWorldChallenge } from '../../types/challenge';

export const autocompleteEngineChallenge: RealWorldChallenge = {
  id: 'autocomplete-engine',
  order: 6,
  title: 'Autocomplete Engine',
  domain: 'Tries & Prefix Search',
  summary: 'Return ranked prefix suggestions as users type using a Trie (prefix tree).',
  ready: true,
  businessStory:
    'TypeFast powers the search bar of a documentation portal. Every time a developer types a prefix like "py", the search box must instantly suggest the top matching commands ranked by popularity (breaking ties alphabetically).',
  requirements: [
    'Given entries = [[word, frequency], ...], prefix, and limit k.',
    'Match case-insensitively (normalize words and prefix to lowercase).',
    'Return up to k matching words sorted by descending frequency, then alphabetically.',
    'Return [] if no word matches the prefix or k <= 0.',
  ],
  constraints: [
    '0 <= len(entries) <= 10^4',
    '0 <= k <= 50',
  ],
  dataStructures: [
    {
      name: 'Trie (Prefix Tree)',
      why: 'Walking the characters of prefix jumps straight to matching candidates in O(len(prefix)) time instead of scanning unrelated words.',
    },
  ],
  solutionSteps: [
    'Insert each normalized word into a Trie, accumulating its frequency at the terminal node.',
    'Walk the Trie along each character of the lowercase prefix.',
    'If any character is missing, return [].',
    'DFS from the prefix node to collect (word, freq) pairs, sort by (-freq, word), and return the top k words.',
  ],
  pythonCode: `def autocomplete_suggestions(entries: list[list], prefix: str, k: int) -> list[str]:
    """Return top-k prefix matches ranked by frequency desc, then alphabetically."""
    if k <= 0:
        return []

    root: dict = {}
    # Sentinel key "_freq" stores summed weight at end of each word
    for raw_word, freq in entries:
        word = raw_word.strip().lower()
        if not word:
            continue
        node = root
        for ch in word:
            node = node.setdefault(ch, {})
        node["_freq"] = node.get("_freq", 0) + freq

    node = root
    for ch in prefix.strip().lower():
        if ch not in node:
            return []
        node = node[ch]

    matches: list[tuple[str, int]] = []
    def dfs(curr: dict, path: list[str]) -> None:
        if "_freq" in curr:
            matches.append(("".join(path), curr["_freq"]))
        for ch, child in curr.items():
            if ch == "_freq":
                continue
            path.append(ch)
            dfs(child, path)
            path.pop()

    dfs(node, list(prefix.strip().lower()))
    matches.sort(key=lambda item: (-item[1], item[0]))
    return [word for word, _ in matches[:k]]
`,
  sampleInput: 'entries=[["python",10],["pytest",6],["pyodide",8],["java",12]], prefix="py", k=2',
  sampleOutput: '["python", "pyodide"]',
  entryFunction: 'autocomplete_suggestions',
  visibleTests: [
    {
      inputDisplay: 'prefix="py", k=2',
      argsJson: '[[["python",10],["pytest",6],["pyodide",8],["java",12]],"py",2]',
      expectedJson: '["python","pyodide"]',
    },
    {
      inputDisplay: 'No matching prefix',
      argsJson: '[[["apple",5],["apricot",3]],"zz",3]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'Alphabetical tie-breaking',
      argsJson: '[[["cat",4],["car",4],["cab",4]],"ca",2]',
      expectedJson: '["cab","car"]',
    },
    {
      inputDisplay: 'Empty prefix returns top k overall',
      argsJson: '[[["go",2],["rust",9],["python",7]],"",2]',
      expectedJson: '["rust","python"]',
    },
  ],
  extraTests: [
    {
      inputDisplay: 'hidden',
      argsJson: '[[["Python",3],["python",5],["py",4]],"PY",3]',
      expectedJson: '["python","py"]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["alpha",10]],"a",0]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[],"a",5]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["tree",7],["trie",7],["trim",2],["try",9]],"tr",3]',
      expectedJson: '["try","tree","trie"]',
    },
  ],
  performanceNote:
    'Building the trie takes O(total characters). Prefix lookup jumps to the subtree in O(len(prefix)) before collecting only matching completions.',
  benchmarkSnippet: `import time
entries = [[f"algo_{i}", (i * 7) % 100] for i in range(1000)]
t0 = time.perf_counter()
top = autocomplete_suggestions(entries, "algo_1", 5)
print(f"Returned {top} in {(time.perf_counter() - t0)*1000:.2f} ms")`,
  optimizationExplanation:
    'In production search bars where entries rarely change, cache the top-k words directly on every Trie node during insertion. Each keystroke then answers in strict O(len(prefix)) time with zero subtree DFS.',
};
