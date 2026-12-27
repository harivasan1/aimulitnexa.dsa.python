import { DSAModule } from '../../types/dsa';

export const sieveOfEratosthenesModule: DSAModule = {
  id: 'sieve-of-eratosthenes',
  order: 29,
  title: 'Sieve of Eratosthenes (Count Primes)',
  categoryId: 'mathematical-algorithms',
  categoryName: 'Mathematical Algorithms',
  difficulty: 'Medium',
  estimatedMinutes: 15,
  summary:
    'Count all prime numbers strictly less than n in O(n log log n) time by crossing out composite multiples.',
  realWorldStory: {
    title: 'Dev’s Prime Number Grid',
    story:
      'For a cryptography class demo, Dev needs to count how many prime numbers exist below 100,000. Checking every single number by trial division takes way too long—so he remembers the ancient Greek grid-crossing trick.',
    problem:
      'Given a non-negative integer n, return the count of prime numbers strictly less than n.',
    sampleInput: 'n = 10',
    sampleOutput: '4',
    thinkingSteps: [
      'Slow way: test each integer x < n for divisors up to sqrt(x) — roughly O(n√n) work.',
      'Sieve way: create a boolean array is_prime of size n initialized to True (0 and 1 are False).',
      'For each p from 2 while p * p < n: if is_prime[p], mark multiples p*p, p*p + p, p*p + 2p... as False.',
    ],
    pythonAnswer: `def count_primes(n):
    if n <= 2:
        return 0
    is_prime = [True] * n
    is_prime[0] = False
    is_prime[1] = False

    p = 2
    while p * p < n:
        if is_prime[p]:
            # Start at p*p because smaller multiples were already crossed out
            for mult in range(p * p, n, p):
                is_prime[mult] = False
        p += 1

    return sum(is_prime)

print(count_primes(10))`,
    dryRun: [
      'n=10: is_prime = [F, F, T, T, T, T, T, T, T, T]',
      'p=2 (prime): mark 4, 6, 8 as False',
      'p=3 (prime): 3*3 = 9 -> mark 9 as False',
      'p=4: 4*4 = 16 >= 10 -> stop loop',
      'Remaining True indices: 2, 3, 5, 7 -> return 4',
    ],
  },
  concept:
    'Any composite number c < n has at least one prime factor <= sqrt(c). By starting each prime’s inner loop at p * p instead of 2 * p, the Sieve of Eratosthenes eliminates redundant crossings and finishes in nearly linear O(n log log n) time.',
  realWorldApplication:
    'Cryptography key-generation preprocessing, hash table prime capacity sizing, number theory sieves, and competitive programming factorization.',
  howItWorksSteps: [
    'Return 0 immediately when n <= 2.',
    'Initialize is_prime = [True] * n with indices 0 and 1 set to False.',
    'Loop p = 2 while p * p < n; when is_prime[p] is True, cross out multiples starting at p * p in steps of p.',
    'Return sum(is_prime).',
  ],
  pseudocode: `function countPrimes(n):
    if n <= 2: return 0
    isPrime = array of size n filled with true
    isPrime[0] = false; isPrime[1] = false
    p = 2
    while p * p < n:
        if isPrime[p]:
            for mult = p * p to n - 1 step p:
                isPrime[mult] = false
        p += 1
    return count of true in isPrime`,
  pythonImplementation: `def count_primes(n: int) -> int:
    """Count prime numbers strictly less than n via the Sieve of Eratosthenes."""
    if n <= 2:
        return 0

    is_prime = bytearray(b"\\x01") * n
    is_prime[0] = 0
    is_prime[1] = 0

    p = 2
    while p * p < n:
        if is_prime[p]:
            for mult in range(p * p, n, p):
                is_prime[mult] = 0
        p += 1

    return sum(is_prime)`,
  timeComplexity: {
    best: 'O(n log log n)',
    average: 'O(n log log n)',
    worst: 'O(n log log n)',
    explanation: 'The sum of n/p over primes p <= sqrt(n) grows asymptotically as n log log n.',
  },
  spaceComplexity: {
    auxiliary: 'O(n)',
    explanation: 'Uses a compact bytearray of length n (1 byte per integer).',
  },
  lessonTestCases: [
    { kind: 'Normal', input: 'n = 10', expected: '4', note: 'Primes < 10 are 2, 3, 5, 7.' },
    { kind: 'Boundary', input: 'n = 2', expected: '0', note: 'Strictly less than 2 contains no primes.' },
    { kind: 'Empty', input: 'n = 0', expected: '0', note: 'Zero returns 0 safely.' },
    { kind: 'Normal', input: 'n = 100', expected: '25', note: 'Classic benchmark value.' },
  ],
  optimizedAlternative: {
    title: 'Segmented Sieve & Slice Assignment',
    description: 'Using Python slice assignment `is_prime[p*p:n:p] = b"\\x00" * count` delegates crossing out to C; a segmented sieve reduces memory to O(sqrt(n)) for huge ranges.',
    complexity: 'O(n log log n) time, O(sqrt(n)) space (segmented)',
  },
  practiceLinks: [
    { label: 'LeetCode 204: Count Primes', url: 'https://leetcode.com/problems/count-primes/' },
    { label: 'CP-Algorithms: Sieve of Eratosthenes', url: 'https://cp-algorithms.com/algebra/sieve-of-eratosthenes.html' },
  ],
  problem: {
    title: 'Count Primes Below n',
    scenario:
      'Given a non-negative integer n, count how many prime numbers are strictly less than n using the Sieve of Eratosthenes.',
    difficulty: 'Medium',
    inputFormat: 'n: int',
    outputFormat: 'int',
    constraints: ['0 <= n <= 5 * 10^5'],
    examples: [
      { input: 'n = 10', output: '4', explanation: 'Primes are 2, 3, 5, 7.' },
      { input: 'n = 2', output: '0', explanation: 'Strictly less than 2 means none.' },
    ],
    entryFunction: 'count_primes',
    starterCode: `def count_primes(n):
    # Mark composite multiples starting at p * p
    pass
`,
    referenceSolution: `def count_primes(n):
    if n <= 2:
        return 0
    is_prime = bytearray(b"\\x01") * n
    is_prime[0] = 0
    is_prime[1] = 0
    p = 2
    while p * p < n:
        if is_prime[p]:
            for mult in range(p * p, n, p):
                is_prime[mult] = 0
        p += 1
    return sum(is_prime)
`,
    hints: [
      'Numbers 0 and 1 are not prime; handle n <= 2 early.',
      'Only loop p up to sqrt(n), i.e., `while p * p < n`.',
      'Start crossing out multiples at `p * p` in increments of `p`.',
    ],
    visibleTests: [
      { inputDisplay: 'n = 10', argsJson: '[10]', expectedJson: '4' },
      { inputDisplay: 'n = 0', argsJson: '[0]', expectedJson: '0' },
      { inputDisplay: 'n = 2', argsJson: '[2]', expectedJson: '0' },
      { inputDisplay: 'n = 100', argsJson: '[100]', expectedJson: '25' },
    ],
    extraTests: [
      { inputDisplay: 'hidden', argsJson: '[1]', expectedJson: '0' },
      { inputDisplay: 'hidden', argsJson: '[3]', expectedJson: '1' },
      { inputDisplay: 'hidden', argsJson: '[30]', expectedJson: '10' },
      { inputDisplay: 'hidden', argsJson: '[1000]', expectedJson: '168' },
    ],
    relatedTopics: ['Mathematical Algorithms', 'Prime Numbers', 'Sieve'],
  },
};
