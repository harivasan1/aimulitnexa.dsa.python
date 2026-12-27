import { RealWorldChallenge } from '../../types/challenge';

export const customerSupportQueueChallenge: RealWorldChallenge = {
  id: 'customer-support-queue',
  order: 4,
  title: 'Customer Support Queue',
  domain: 'Priority Queues',
  summary: 'Serve urgent customer tickets first while keeping strict arrival order among equal priorities.',
  ready: true,
  businessStory:
    'HelpDesk handles billing bugs, outages, and general questions. Outages (priority 1) must jump ahead of standard questions (priority 3), and two tickets with the same urgency must be answered strictly first-come, first-served.',
  requirements: [
    'Supported commands: ["add", ticket_id, priority] and ["serve"].',
    'Lower priority number means higher urgency (1 is most urgent, 5 is least).',
    'Equal-priority tickets are served in FIFO arrival order.',
    'Return a list containing the served ticket_id for each "serve" command (or null/None if queue is empty).',
  ],
  constraints: [
    '0 <= len(ops) <= 10^4',
    'priority is a positive integer.',
  ],
  dataStructures: [
    {
      name: 'Min-Heap with Monotonic Sequence Counter',
      why: 'Ordering tuples as (priority, arrival_seq, ticket_id) ensures O(log n) enqueue/dequeue AND exact FIFO ordering on priority ties.',
    },
  ],
  solutionSteps: [
    'Maintain a min-heap pq = [] and an integer counter seq = 0.',
    'On add(ticket_id, priority): push (priority, seq, ticket_id) and increment seq.',
    'On serve(): if pq is non-empty, pop the lowest tuple and record ticket_id; else record None.',
    'Return the list of served tickets.',
  ],
  pythonCode: `import heapq

def process_support_queue(ops: list[list]) -> list[str | None]:
    """Process support tickets by urgency (lower = faster) with FIFO tie-breaking."""
    heap: list[tuple[int, int, str]] = []
    seq = 0
    served: list[str | None] = []

    for op in ops:
        cmd = op[0]
        if cmd == "add":
            ticket_id, priority = op[1], op[2]
            # seq guarantees strict FIFO order whenever priorities match
            heapq.heappush(heap, (priority, seq, ticket_id))
            seq += 1
        elif cmd == "serve":
            if heap:
                _, _, ticket_id = heapq.heappop(heap)
                served.append(ticket_id)
            else:
                served.append(None)

    return served
`,
  sampleInput:
    'ops=[["add","t1",3],["add","t2",1],["add","t3",3],["serve"],["serve"],["serve"],["serve"]]',
  sampleOutput: '["t2", "t1", "t3", null]',
  entryFunction: 'process_support_queue',
  visibleTests: [
    {
      inputDisplay: 'add t1(p3), t2(p1), t3(p3), serve ×4',
      argsJson: '[[["add","t1",3],["add","t2",1],["add","t3",3],["serve"],["serve"],["serve"],["serve"]]]',
      expectedJson: '["t2","t1","t3",null]',
    },
    {
      inputDisplay: 'Serve empty queue',
      argsJson: '[[["serve"]]]',
      expectedJson: '[null]',
    },
    {
      inputDisplay: 'Equal priority stays FIFO',
      argsJson: '[[["add","z",2],["add","a",2],["add","m",2],["serve"],["serve"],["serve"]]]',
      expectedJson: '["z","a","m"]',
    },
    {
      inputDisplay: 'Interleaved urgent arrival jumps ahead',
      argsJson: '[[["add","low",5],["add","med",3],["serve"],["add","crit",1],["serve"],["serve"]]]',
      expectedJson: '["med","crit","low"]',
    },
  ],
  extraTests: [
    {
      inputDisplay: 'hidden',
      argsJson: '[[]]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["add","t1",1],["serve"],["serve"],["add","t2",2],["serve"]]]',
      expectedJson: '["t1",null,"t2"]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["add","a",4],["add","b",4],["add","c",1],["add","d",1],["serve"],["serve"],["serve"],["serve"]]]',
      expectedJson: '["c","d","a","b"]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["add","only",10],["serve"]]]',
      expectedJson: '["only"]',
    },
  ],
  performanceNote:
    'Every enqueue and serve executes in O(log n) time with O(n) total memory—vastly better than re-sorting a list after every incoming ticket (O(n log n) per arrival).',
  benchmarkSnippet: `import time
ops = [["add", f"t{i}", (i % 5) + 1] for i in range(5000)] + [["serve"] for _ in range(5000)]
t0 = time.perf_counter()
out = process_support_queue(ops)
print(f"Served {len(out)} tickets in {(time.perf_counter() - t0)*1000:.2f} ms")`,
  optimizationExplanation:
    'If there are only a tiny fixed set of urgency levels (say P1 through P5), you can swap the heap for 5 separate FIFO collections.deque buckets! Checking P1..P5 in order gives strict O(1) enqueue and O(1) dequeue with zero heap overhead.',
};
