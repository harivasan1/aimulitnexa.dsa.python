import { RealWorldChallenge } from '../../types/challenge';

export const socialMediaFeedChallenge: RealWorldChallenge = {
  id: 'social-media-feed',
  order: 2,
  title: 'Social Media Feed',
  domain: 'Heaps & Merging',
  summary: 'Merge posts from many followed accounts into one newest-first timeline using a heap.',
  ready: true,
  businessStory:
    'Chirp lets learners follow dozens of teachers and friends. Each account already stores its own posts sorted newest-first. When a learner opens the app, Chirp must combine all followed feeds and display only the top K most recent posts instantly.',
  requirements: [
    'Each account feed is a list of [timestamp, post_id] pairs sorted by timestamp descending.',
    'Merge posts across all followed accounts without flattening and sorting every historical post.',
    'Return the top k post_ids ordered newest-first (tie-break equal timestamps by post_id ascending).',
    'Handle empty feeds, fewer than k total posts, and k <= 0 cleanly.',
  ],
  constraints: [
    '0 <= len(feeds) <= 10^4',
    '0 <= k <= 10^4',
    'Each individual feed is sorted by timestamp descending.',
  ],
  dataStructures: [
    {
      name: 'Max-Heap (negated Python heapq min-heap)',
      why: 'Only keeps one frontier post per followed account in memory at a time, picking the newest overall post in O(log F) time.',
    },
  ],
  solutionSteps: [
    'If k <= 0 or feeds is empty, return [].',
    'Push the newest post (-timestamp, post_id, feed_idx, post_idx=0) from each non-empty feed onto the heap.',
    'Loop up to k times while the heap is non-empty.',
    'Pop the newest item, append post_id to result.',
    'If that feed has a next older post, push it onto the heap.',
  ],
  pythonCode: `import heapq

def build_feed(feeds: list[list], k: int) -> list[str]:
    """Merge newest-first account feeds and return top k post IDs.
    Each post is [timestamp, post_id] sorted newest-first per feed.
    """
    if k <= 0 or not feeds:
        return []

    # Negate timestamp because Python heapq is a min-heap
    heap: list[tuple[int, str, int, int]] = []
    for f_idx, feed in enumerate(feeds):
        if feed:
            ts, post_id = feed[0]
            heapq.heappush(heap, (-ts, post_id, f_idx, 0))

    timeline: list[str] = []
    while heap and len(timeline) < k:
        _, post_id, f_idx, p_idx = heapq.heappop(heap)
        timeline.append(post_id)

        next_idx = p_idx + 1
        if next_idx < len(feeds[f_idx]):
            next_ts, next_id = feeds[f_idx][next_idx]
            heapq.heappush(heap, (-next_ts, next_id, f_idx, next_idx))

    return timeline
`,
  sampleInput: 'feeds=[[[100,"a2"],[80,"a1"]],[[95,"b2"],[70,"b1"]]], k=3',
  sampleOutput: '["a2", "b2", "a1"]',
  entryFunction: 'build_feed',
  visibleTests: [
    {
      inputDisplay: '2 feeds, top k=3',
      argsJson: '[[[[100,"a2"],[80,"a1"]],[[95,"b2"],[70,"b1"]]],3]',
      expectedJson: '["a2","b2","a1"]',
    },
    {
      inputDisplay: 'Empty feeds list',
      argsJson: '[[],5]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'k = 0',
      argsJson: '[[[[50,"x"]]],0]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'Tie-break equal timestamps by post_id ascending',
      argsJson: '[[[[50,"z"]],[[50,"a"]],[[50,"m"]]],3]',
      expectedJson: '["a","m","z"]',
    },
  ],
  extraTests: [
    {
      inputDisplay: 'hidden',
      argsJson: '[[[],[]],4]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[[[10,"a"],[5,"b"]]],10]',
      expectedJson: '["a","b"]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[[[300,"u1"]],[[200,"u2"]],[[400,"u3"],[100,"u4"]]],2]',
      expectedJson: '["u3","u1"]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[[[10,"p1"],[9,"p2"],[8,"p3"]]],1]',
      expectedJson: '["p1"]',
    },
  ],
  performanceNote:
    'If a user follows F accounts with N total posts, k-way heap merge runs in O((F + k) log F) time and O(F) extra memory—independent of total historical post count N.',
  benchmarkSnippet: `import time
feeds = [[[10000 - j - i, f"f{i}p{j}"] for j in range(200)] for i in range(100)]
t0 = time.perf_counter()
top = build_feed(feeds, 20)
print(f"Merged top {len(top)} of 20,000 posts in {(time.perf_counter() - t0)*1000:.2f} ms")`,
  optimizationExplanation:
    'Instead of dumping 20,000 old posts into one giant list and sorting them all (O(N log N)), the heap only tracks the single newest unshown post from each followed account. For celebrity accounts with millions of followers, real systems use a hybrid fan-out-on-write cache for active users plus fan-out-on-read for high-follower accounts.',
};
