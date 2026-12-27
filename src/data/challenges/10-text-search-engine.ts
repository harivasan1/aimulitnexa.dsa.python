import { RealWorldChallenge } from '../../types/challenge';

export const textSearchEngineChallenge: RealWorldChallenge = {
  id: 'text-search-engine',
  order: 10,
  title: 'Text Search Engine',
  domain: 'Inverted Index & Strings',
  summary: 'Answer multi-keyword document AND-queries quickly using an inverted index.',
  ready: true,
  businessStory:
    'DocFind indexes thousands of engineering notes. Instead of re-scanning every document word by word whenever someone searches "python graph", it maps each normalized word to the set of document IDs containing it—then intersects posting sets.',
  requirements: [
    'Each document is [doc_id, text].',
    'Tokenize text into lowercase alphanumeric words (split on non-alphanumeric characters).',
    'Given a query string, return a sorted list of doc_ids that contain ALL query keywords.',
    'If the query has no valid keywords or no document matches every keyword, return [].',
  ],
  constraints: [
    '0 <= len(docs) <= 10^4',
    'Matching is case-insensitive and uses whole words.',
  ],
  dataStructures: [
    {
      name: 'Inverted Index (dict[str, set[str]])',
      why: 'Maps each term to its set of document IDs so multi-term AND queries only intersect matching sets instead of scanning full text.',
    },
  ],
  solutionSteps: [
    'Tokenize each document’s text with lowercase alphanumeric extraction.',
    'Insert doc_id into index[token] for every token in the document.',
    'Tokenize the query into unique terms; return [] if empty or if any term is missing from index.',
    'Intersect posting sets starting from the smallest set for speed, then return the sorted list of doc_ids.',
  ],
  pythonCode: `import re

def search_documents(docs: list[list[str]], query: str) -> list[str]:
    """Answer case-insensitive multi-keyword AND queries with an inverted index."""
    token_re = re.compile(r"[a-z0-9]+")
    index: dict[str, set[str]] = {}

    for doc_id, text in docs:
        for word in token_re.findall(text.lower()):
            index.setdefault(word, set()).add(doc_id)

    terms = list(set(token_re.findall(query.lower())))
    if not terms:
        return []

    posting_sets: list[set[str]] = []
    for term in terms:
        if term not in index:
            return []
        posting_sets.append(index[term])

    # Intersect smallest posting list first to minimize work
    posting_sets.sort(key=len)
    matches = set(posting_sets[0])
    for s in posting_sets[1:]:
        matches &= s
        if not matches:
            return []

    return sorted(matches)
`,
  sampleInput: 'docs=[["d1","Python BFS graph"],["d2","Python sorting"],["d3","Graph DFS python!"]], query="python graph"',
  sampleOutput: '["d1", "d3"]',
  entryFunction: 'search_documents',
  visibleTests: [
    {
      inputDisplay: 'Multi-word AND query',
      argsJson: '[[["d1","Python BFS graph"],["d2","Python sorting"],["d3","Graph DFS python!"]],"python graph"]',
      expectedJson: '["d1","d3"]',
    },
    {
      inputDisplay: 'Missing keyword returns []',
      argsJson: '[[["d1","hello world"]],"hello rust"]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'Empty query returns []',
      argsJson: '[[["d1","hello world"]],"   "]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'Punctuation stripped safely',
      argsJson: '[[["a","Trees, graphs, and DP."],["b","Trees & stacks"]],"trees dp"]',
      expectedJson: '["a"]',
    },
  ],
  extraTests: [
    {
      inputDisplay: 'hidden',
      argsJson: '[[],"python"]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["d2","algo python"],["d1","python algo"],["d3","python"]],"ALGO python"]',
      expectedJson: '["d1","d2"]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["x","py 312"],["y","py 311"]],"312"]',
      expectedJson: '["x"]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["d1","cat dog"],["d2","cat bird"],["d3","dog bird"]],"cat dog bird"]',
      expectedJson: '[]',
    },
  ],
  performanceNote:
    'Building the inverted index is O(total words). Starting intersections from the smallest posting list avoids scanning huge common-word sets like "the" or "python".',
  benchmarkSnippet: `import time
docs = [[f"d{i}", f"python algorithm module {i} {'graph' if i % 5 == 0 else 'array'}"] for i in range(1000)]
t0 = time.perf_counter()
hits = search_documents(docs, "python graph")
print(f"Matched {len(hits)} docs in {(time.perf_counter() - t0)*1000:.2f} ms")`,
  optimizationExplanation:
    'Search engines like Elasticsearch compress sorted posting lists with delta/varint encoding and score results with BM25 term-frequency weighting rather than returning pure boolean matches.',
};
