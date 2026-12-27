import { CategoryStory } from '../../types/story';

export const searchingStory: CategoryStory = {
  categoryId: 'searching',
  categoryName: 'Searching',
  title: 'Arjun’s Sorted Product Shelf',
  story:
    'Arjun runs a hardware shop where every box on the aisle is neatly numbered from smallest product ID to largest. When a customer asks for product ID 340, Arjun does not check every single box starting from the door—he checks the middle shelf first.',
  problemStatement:
    'Given a sorted list of product IDs and a target ID, return its index (or -1 if not stocked).',
  sampleInput: 'ids = [105, 180, 240, 340, 410, 520, 690], target = 340',
  sampleOutput: '3',
  slowWay: {
    summary: 'Walk from box 0 to the very end checking one ID at a time (Linear Search).',
    whySlow:
      'On a warehouse aisle with 1,000,000 items, the requested box might be at the far end—1,000,000 checks.',
  },
  betterWay: {
    summary: 'Check the middle box and cut the remaining aisle in half every single time (Binary Search).',
    steps: [
      'Start with lo = 0 and hi = len(ids) - 1.',
      'Look at mid = (lo + hi) // 2.',
      'If ids[mid] == target, you found it—return mid.',
      'If ids[mid] < target, ignore the left half (lo = mid + 1).',
      'Otherwise ignore the right half (hi = mid - 1).',
    ],
  },
  pythonCode: `def find_product(ids: list[int], target: int) -> int:
    lo = 0
    hi = len(ids) - 1

    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if ids[mid] == target:
            return mid
        elif ids[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1

    return -1

# Example run
shelf = [105, 180, 240, 340, 410, 520, 690]
print(find_product(shelf, 340))`,
  testAssertion:
    'assert find_product([105, 180, 240, 340, 410, 520, 690], 340) == 3\nassert find_product([105, 180, 240], 999) == -1\nassert find_product([], 10) == -1',
  dryRun: [
    { step: 1, line: 'lo = 0, hi = 6, mid = 3', state: 'Check ids[3] = 340' },
    { step: 2, line: 'ids[3] == 340', state: 'Exact match on the very first check! Return 3.' },
  ],
  whyItWorks: {
    timeComplexity: 'O(log n) — halves the list every step',
    spaceComplexity: 'O(1) — just 3 pointer numbers',
    plainExplanation:
      'Cutting 1,000,000 items in half over and over reaches 1 item in only 20 checks. Just remember: the shelf must be sorted first!',
  },
  tryItYourself: {
    question:
      'If a product ID is NOT on the shelf, Arjun wants to know which index it should be inserted into to keep the shelf sorted. Write insert_position(ids, target).',
    sampleInput: 'ids = [105, 180, 240, 340], target = 200',
    sampleOutput: '2',
    starterCode: `def insert_position(ids: list[int], target: int) -> int:
    # Return index of target, or where it belongs to keep ids sorted
    pass

print(insert_position([105, 180, 240, 340], 200))
`,
    answerCode: `def insert_position(ids: list[int], target: int) -> int:
    lo, hi = 0, len(ids) - 1
    while lo <= hi:
        mid = lo + (hi - lo) // 2
        if ids[mid] == target:
            return mid
        elif ids[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return lo
`,
    answerAssertion:
      'assert insert_position([105, 180, 240, 340], 200) == 2\nassert insert_position([105, 180], 50) == 0\nassert insert_position([105, 180], 500) == 2',
  },
};
