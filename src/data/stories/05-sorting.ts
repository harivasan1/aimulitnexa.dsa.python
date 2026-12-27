import { CategoryStory } from '../../types/story';

export const sortingStory: CategoryStory = {
  categoryId: 'sorting',
  categoryName: 'Sorting',
  title: 'Elena’s Bookstore Price Shelf',
  story:
    'Elena receives a mixed carton of books with prices like [28, 12, 35, 19, 12]. Before opening the store, she arranges them from lowest price to highest so bargain hunters can browse easily.',
  problemStatement:
    'Arrange a list of integer prices in ascending order from scratch without using built-in sort() or sorted().',
  sampleInput: '[28, 12, 35, 19, 12]',
  sampleOutput: '[12, 12, 19, 28, 35]',
  slowWay: {
    summary: 'Repeatedly compare neighbors and swap out-of-order pairs (Bubble Sort).',
    whySlow:
      'On 10,000 books, Bubble Sort can make around 50 million comparisons.',
  },
  betterWay: {
    summary: 'Split the stack in half, sort each half, and merge the two sorted piles cleanly (Merge Sort).',
    steps: [
      'A pile of 0 or 1 books is already sorted.',
      'Split the list at mid = len(prices) // 2.',
      'Recursively sort the left half and right half.',
      'Walk both sorted halves side by side, always taking the cheaper front book.',
    ],
  },
  pythonCode: `def sort_prices(prices: list[int]) -> list[int]:
    if len(prices) <= 1:
        return list(prices)

    mid = len(prices) // 2
    left = sort_prices(prices[:mid])
    right = sort_prices(prices[mid:])

    merged: list[int] = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1

    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged

# Example run
print(sort_prices([28, 12, 35, 19, 12]))`,
  testAssertion:
    'assert sort_prices([28, 12, 35, 19, 12]) == [12, 12, 19, 28, 35]\nassert sort_prices([]) == []\nassert sort_prices([5]) == [5]',
  dryRun: [
    { step: 1, line: 'split [28, 12, 35, 19, 12]', state: 'left=[28, 12], right=[35, 19, 12]' },
    { step: 2, line: 'sort left', state: 'left becomes [12, 28]' },
    { step: 3, line: 'sort right', state: 'right becomes [12, 19, 35]' },
    { step: 4, line: 'merge [12, 28] and [12, 19, 35]', state: 'Takes 12, 12, 19, 28, 35' },
    { step: 5, line: 'return merged', state: 'Returns [12, 12, 19, 28, 35]' },
  ],
  whyItWorks: {
    timeComplexity: 'O(n log n) guaranteed',
    spaceComplexity: 'O(n) for the merged piles',
    plainExplanation:
      'Merging two already-sorted stacks is super fast—you only glance at the top card of each stack. Dividing keeps the number of merge levels tiny even for huge lists.',
  },
  tryItYourself: {
    question:
      'Once prices are sorted, Elena wants to return the k cheapest books. Write cheapest_k(prices, k) using your sort_prices helper.',
    sampleInput: 'prices = [28, 12, 35, 19, 12], k = 3',
    sampleOutput: '[12, 12, 19]',
    starterCode: `def cheapest_k(prices: list[int], k: int) -> list[int]:
    # Return the k lowest prices in ascending order
    pass

print(cheapest_k([28, 12, 35, 19, 12], 3))
`,
    answerCode: `def cheapest_k(prices: list[int], k: int) -> list[int]:
    if k <= 0:
        return []
    def merge_sort(arr):
        if len(arr) <= 1:
            return list(arr)
        mid = len(arr) // 2
        left, right = merge_sort(arr[:mid]), merge_sort(arr[mid:])
        out = []
        i = j = 0
        while i < len(left) and j < len(right):
            if left[i] <= right[j]:
                out.append(left[i]); i += 1
            else:
                out.append(right[j]); j += 1
        out.extend(left[i:]); out.extend(right[j:])
        return out
    return merge_sort(prices)[:k]
`,
    answerAssertion:
      'assert cheapest_k([28, 12, 35, 19, 12], 3) == [12, 12, 19]\nassert cheapest_k([5, 1, 9], 0) == []',
  },
};
