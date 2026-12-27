import { RealWorldChallenge } from '../../types/challenge';

export const browserHistoryChallenge: RealWorldChallenge = {
  id: 'browser-history',
  order: 3,
  title: 'Browser History',
  domain: 'Stacks & Linked Lists',
  summary: 'Support instant visit, back, and forward navigation with forward-branch clearing.',
  ready: true,
  businessStory:
    'NavTab is a lightweight web browser. Users open a homepage, click links, step backward several pages, then either click Forward or open a brand-new link—which must erase the old forward history branch just like every real browser.',
  requirements: [
    'Commands are: ["visit", url], ["back", steps], ["forward", steps].',
    'Visiting a new URL records the current page in back history and clears all forward history.',
    'back(steps) moves up to steps backward without going past the homepage.',
    'forward(steps) moves up to steps forward without going past the newest visited page.',
    'Return a list of the current URL after each command.',
  ],
  constraints: [
    'homepage is a non-empty string.',
    '0 <= len(ops) <= 10^4',
    'steps >= 0 integer.',
  ],
  dataStructures: [
    {
      name: 'Two Stacks (back_stack & forward_stack)',
      why: 'Every step back/forward simply pops from one stack and pushes to the other in O(1) per step; clearing forward history is an O(1) list reset.',
    },
  ],
  solutionSteps: [
    'Track current = homepage, back_stack = [], forward_stack = [].',
    'On visit(url): push current onto back_stack, set current = url, clear forward_stack.',
    'On back(steps): repeat while steps > 0 and back_stack is non-empty: push current to forward_stack, pop current from back_stack.',
    'On forward(steps): repeat while steps > 0 and forward_stack is non-empty: push current to back_stack, pop current from forward_stack.',
    'Append current URL to results after each operation.',
  ],
  pythonCode: `def simulate_browser(homepage: str, ops: list[list]) -> list[str]:
    """Simulate browser history using two stacks and return current URL per op."""
    current = homepage
    back_stack: list[str] = []
    forward_stack: list[str] = []
    results: list[str] = []

    for op in ops:
        cmd = op[0]
        if cmd == "visit":
            back_stack.append(current)
            current = op[1]
            # Visiting a fresh page discards the forward branch
            forward_stack.clear()
        elif cmd == "back":
            steps = op[1]
            while steps > 0 and back_stack:
                forward_stack.append(current)
                current = back_stack.pop()
                steps -= 1
        elif cmd == "forward":
            steps = op[1]
            while steps > 0 and forward_stack:
                back_stack.append(current)
                current = forward_stack.pop()
                steps -= 1

        results.append(current)

    return results
`,
  sampleInput:
    'homepage="home.com", ops=[["visit","a.com"],["visit","b.com"],["back",1],["forward",1],["visit","c.com"],["forward",2]]',
  sampleOutput: '["a.com", "b.com", "a.com", "b.com", "c.com", "c.com"]',
  entryFunction: 'simulate_browser',
  visibleTests: [
    {
      inputDisplay: 'visit a, visit b, back 1, forward 1, visit c, forward 2',
      argsJson: '["home.com",[["visit","a.com"],["visit","b.com"],["back",1],["forward",1],["visit","c.com"],["forward",2]]]',
      expectedJson: '["a.com","b.com","a.com","b.com","c.com","c.com"]',
    },
    {
      inputDisplay: 'Back beyond homepage clamps safely',
      argsJson: '["home.com",[["visit","a.com"],["back",5]]]',
      expectedJson: '["a.com","home.com"]',
    },
    {
      inputDisplay: 'Empty ops list',
      argsJson: '["home.com",[]]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'Back then visit clears old forward pages',
      argsJson: '["h",[["visit","a"],["visit","b"],["back",2],["visit","x"],["forward",1]]]',
      expectedJson: '["a","b","h","x","x"]',
    },
  ],
  extraTests: [
    {
      inputDisplay: 'hidden',
      argsJson: '["h",[["back",3],["forward",3]]]',
      expectedJson: '["h","h"]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '["h",[["visit","a"],["visit","b"],["visit","c"],["back",2],["forward",1],["back",0]]]',
      expectedJson: '["a","b","c","a","b","b"]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '["start",[["visit","p1"],["back",1],["visit","p2"],["back",1],["forward",1]]]',
      expectedJson: '["p1","start","p2","start","p2"]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '["start",[["visit","p1"],["visit","p1"]]]',
      expectedJson: '["p1","p1"]',
    },
  ],
  performanceNote:
    'Each visit is O(1). Each back/forward step is O(1) amortized across all navigation operations because every URL moves between stacks once.',
  benchmarkSnippet: `import time
ops = [["visit", f"page{i}.com"] for i in range(5000)] + [["back", 2500], ["forward", 2500]]
t0 = time.perf_counter()
res = simulate_browser("home.com", ops)
print(f"Executed {len(res)} commands in {(time.perf_counter() - t0)*1000:.2f} ms")`,
  optimizationExplanation:
    'An even faster variant stores all visited URLs in a single dynamic array with cursor index cur and logical end index top. Moving back(k) or forward(k) then becomes O(1) index clamping (cur = max(0, cur - k)) instead of looping k times!',
};
