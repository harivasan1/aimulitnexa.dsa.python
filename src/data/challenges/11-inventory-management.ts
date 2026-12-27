import { RealWorldChallenge } from '../../types/challenge';

export const inventoryManagementChallenge: RealWorldChallenge = {
  id: 'inventory-management',
  order: 11,
  title: 'Inventory Management',
  domain: 'Hashing & Prefix Sums',
  summary: 'Process stock restocks, reservations, and low-stock queries reliably in O(1) per SKU.',
  ready: true,
  businessStory:
    'StockSync manages warehouse SKUs in real time. Incoming shipments add stock, customer orders reserve stock only when enough units remain (preventing overselling), and managers check which SKUs dropped at or below a reorder threshold.',
  requirements: [
    'Commands: ["restock", sku, qty], ["reserve", sku, qty], ["low", threshold].',
    'restock adds qty (if qty > 0) to sku.',
    'reserve subtracts qty ONLY if current stock >= qty; otherwise leaves stock unchanged.',
    'For each ["low", threshold] command, append the sorted list of known SKUs with 0 <= stock <= threshold.',
  ],
  constraints: [
    '0 <= len(ops) <= 10^4',
    'qty >= 0 and threshold >= 0.',
  ],
  dataStructures: [
    {
      name: 'Hash Map (SKU -> Quantity)',
      why: 'SKU restocks and reservation checks execute in O(1) average time with exact non-negative stock invariants.',
    },
  ],
  solutionSteps: [
    'Maintain stock: dict[str, int] = {}.',
    'On restock: stock[sku] = stock.get(sku, 0) + qty (ignoring negative qty).',
    'On reserve: subtract qty only when stock.get(sku, 0) >= qty.',
    'On low: append sorted([sku for sku, q in stock.items() if q <= threshold]).',
  ],
  pythonCode: `def run_inventory_ops(ops: list[list]) -> list[list[str]]:
    """Process restock/reserve/low-stock warehouse commands safely."""
    stock: dict[str, int] = {}
    reports: list[list[str]] = []

    for op in ops:
        cmd = op[0]
        if cmd == "restock":
            sku, qty = op[1], op[2]
            if qty >= 0:
                stock[sku] = stock.get(sku, 0) + qty
        elif cmd == "reserve":
            sku, qty = op[1], op[2]
            available = stock.get(sku, 0)
            if qty >= 0 and available >= qty:
                stock[sku] = available - qty
        elif cmd == "low":
            threshold = op[1]
            low_skus = sorted(sku for sku, qty in stock.items() if qty <= threshold)
            reports.append(low_skus)

    return reports
`,
  sampleInput: 'ops=[["restock","A",10],["reserve","A",7],["restock","B",2],["reserve","B",5],["low",3]]',
  sampleOutput: '[["A", "B"]]',
  entryFunction: 'run_inventory_ops',
  visibleTests: [
    {
      inputDisplay: 'Oversell prevented for B',
      argsJson: '[[["restock","A",10],["reserve","A",7],["restock","B",2],["reserve","B",5],["low",3]]]',
      expectedJson: '[["A","B"]]',
    },
    {
      inputDisplay: 'Multiple low-stock snapshots',
      argsJson: '[[["restock","pen",5],["low",2],["reserve","pen",4],["low",2]]]',
      expectedJson: '[[],["pen"]]',
    },
    {
      inputDisplay: 'Empty operations list',
      argsJson: '[[]]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'Reserve unknown SKU ignored',
      argsJson: '[[["reserve","ghost",1],["low",0]]]',
      expectedJson: '[[]]',
    },
  ],
  extraTests: [
    {
      inputDisplay: 'hidden',
      argsJson: '[[["restock","z",1],["restock","a",1],["low",1]]]',
      expectedJson: '[["a","z"]]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["restock","mug",5],["reserve","mug",5],["low",0]]]',
      expectedJson: '[["mug"]]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["restock","k",10],["restock","k",5],["reserve","k",12],["low",2],["low",3]]]',
      expectedJson: '[[],["k"]]',
    },
    {
      inputDisplay: 'hidden',
      argsJson: '[[["low",5]]]',
      expectedJson: '[[]]',
    },
  ],
  performanceNote:
    'Every restock and reservation runs in O(1) average time. Scanning all SKUs for low-stock reports takes O(U log U) where U is the number of unique SKUs.',
  benchmarkSnippet: `import time
ops = [["restock", f"SKU{i}", 10] for i in range(2000)] + [["reserve", f"SKU{i}", 8] for i in range(2000)] + [["low", 3]]
t0 = time.perf_counter()
out = run_inventory_ops(ops)
print(f"Flagged {len(out[0])} low SKUs in {(time.perf_counter() - t0)*1000:.2f} ms")`,
  optimizationExplanation:
    'If low-stock alerts fire far more often than restocks, maintain a separate low_stock min-heap or sorted bucket index alongside the hash map so alerts never scan healthy SKUs.',
};
