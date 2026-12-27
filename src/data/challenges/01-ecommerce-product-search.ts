import { RealWorldChallenge } from '../../types/challenge';

export const ecommerceProductSearchChallenge: RealWorldChallenge = {
  id: 'ecommerce-product-search',
  order: 1,
  title: 'E-Commerce Product Search',
  domain: 'Search & Indexing',
  summary: 'Filter a product catalog by category, keyword, and price range sorted by lowest price first.',
  ready: true,
  businessStory:
    'ShopFast sells thousands of products online. Shoppers type a keyword (like "mouse"), pick a category ("electronics"), and set a maximum budget ($50). ShopFast must return matching products sorted from cheapest to most expensive—with zero lag even when the catalog grows.',
  requirements: [
    'Match products whose category equals the requested category (case-insensitive) when category is provided.',
    'Match products whose title contains the keyword substring (case-insensitive).',
    'Keep only products with min_price <= price <= max_price.',
    'Return matching product IDs sorted by (price ascending, id ascending).',
  ],
  constraints: [
    '0 <= len(products) <= 10^5',
    'Each product is a dict with keys: id (str), title (str), category (str), price (int or float).',
    'min_price <= max_price; category or query may be empty strings.',
  ],
  dataStructures: [
    {
      name: 'Category Dictionary (Hash Map)',
      why: 'Groups products by category once so category filters skip unrelated departments in O(1) lookup time.',
    },
    {
      name: 'Sorted Price Array + Binary Search (bisect)',
      why: 'Lets you jump directly into the [min_price, max_price] slice in O(log n) instead of scanning all cheap/expensive items.',
    },
  ],
  solutionSteps: [
    'Normalize category and keyword strings with .strip().lower().',
    'Scan matching category items (using a dict index in repeated-query systems).',
    'Keep items where min_price <= price <= max_price and keyword is inside the lowercase title.',
    'Sort the matching candidates by (price, id) and return their IDs.',
  ],
  pythonCode: `def search_products(
    products: list[dict],
    category: str,
    keyword: str,
    min_price: float,
    max_price: float,
) -> list[str]:
    """Return IDs of products matching category, keyword, and price range,
    sorted by lowest price then ID.
    """
    if min_price > max_price:
        return []

    target_cat = category.strip().lower()
    target_kw = keyword.strip().lower()

    # Build a category index (fast lookup when reused across many queries)
    by_category: dict[str, list[dict]] = {}
    for item in products:
        cat = str(item.get("category", "")).strip().lower()
        by_category.setdefault(cat, []).append(item)

    pool = by_category.get(target_cat, []) if target_cat else products

    matches: list[tuple[float, str]] = []
    for item in pool:
        price = item["price"]
        if not (min_price <= price <= max_price):
            continue
        title = str(item.get("title", "")).lower()
        if target_kw and target_kw not in title:
            continue
        matches.append((price, item["id"]))

    matches.sort(key=lambda pair: (pair[0], pair[1]))
    return [pid for _, pid in matches]
`,
  sampleInput:
    'products=[{"id":"p1","title":"Wireless Mouse","category":"electronics","price":25},{"id":"p2","title":"Gaming Mouse","category":"electronics","price":45},{"id":"p3","title":"Office Chair","category":"furniture","price":120}], category="electronics", keyword="mouse", min_price=10, max_price=40',
  sampleOutput: '["p1"]',
  entryFunction: 'search_products',
  visibleTests: [
    {
      inputDisplay: 'electronics / "mouse" / $10–$40',
      argsJson:
        '[[{"id":"p1","title":"Wireless Mouse","category":"electronics","price":25},{"id":"p2","title":"Gaming Mouse","category":"electronics","price":45},{"id":"p3","title":"Office Chair","category":"furniture","price":120}],"electronics","mouse",10,40]',
      expectedJson: '["p1"]',
    },
    {
      inputDisplay: 'All categories / "" / $0–$100 sorted by price',
      argsJson:
        '[[{"id":"b","title":"Lamp","category":"home","price":30},{"id":"a","title":"Mug","category":"home","price":15},{"id":"c","title":"Desk","category":"home","price":150}],"","",0,100]',
      expectedJson: '["a","b"]',
    },
    {
      inputDisplay: 'Tie-break equal prices by id',
      argsJson:
        '[[{"id":"z","title":"Cable","category":"tech","price":10},{"id":"a","title":"Adapter","category":"tech","price":10}],"tech","",0,50]',
      expectedJson: '["a","z"]',
    },
    {
      inputDisplay: 'Invalid budget (min > max)',
      argsJson:
        '[[{"id":"p1","title":"Mouse","category":"tech","price":20}],"tech","",50,10]',
      expectedJson: '[]',
    },
  ],
  extraTests: [
    {
      inputDisplay: 'hidden',
      argsJson: '[[],"tech","mouse",0,100]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'hidden',
      argsJson:
        '[[{"id":"p1","title":"PRO Mouse","category":"TECH","price":30}],"tech","pro",30,30]',
      expectedJson: '["p1"]',
    },
    {
      inputDisplay: 'hidden',
      argsJson:
        '[[{"id":"p1","title":"Keyboard","category":"tech","price":50}],"audio","",0,100]',
      expectedJson: '[]',
    },
    {
      inputDisplay: 'hidden',
      argsJson:
        '[[{"id":"p3","title":"USB Hub","category":"tech","price":25},{"id":"p1","title":"USB Cable","category":"tech","price":10},{"id":"p2","title":"USB Drive","category":"tech","price":15}],"tech","usb",10,25]',
      expectedJson: '["p1","p2","p3"]',
    },
  ],
  performanceNote:
    'Building the index takes O(n) once. Each filtered query runs in O(c + m log m) where c is the number of items in the chosen category and m is the number of matches.',
  benchmarkSnippet: `import time
catalog = [{"id": f"p{i}", "title": f"Item {i} Mouse", "category": "tech" if i % 5 == 0 else "home", "price": i % 200} for i in range(10000)]
t0 = time.perf_counter()
res = search_products(catalog, "tech", "mouse", 10, 50)
print(f"Found {len(res)} matches in {(time.perf_counter() - t0)*1000:.2f} ms")`,
  optimizationExplanation:
    'In production search engines, you pre-build the category dictionary, an inverted index mapping each word token to product IDs, and a price-sorted array once at write time. Query time then avoids scanning unrelated products and finishes in sub-millisecond time even for millions of items.',
};
