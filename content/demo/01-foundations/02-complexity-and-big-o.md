---
kind: article
title: "Asymptotic Complexity & Constraint Sizing"
summary: "Read Big-O notation fluently, connect input bounds to target time complexities, and avoid hidden quadratic loops."
difficulty: easy
mostAsked: false
tags: [complexity, big-o, algorithms, fundamentals]
related:
  - demo.foundations.variables-and-references
  - demo.coding-problems.two-sum-pairs
revision:
  - "Input size $n \\le 10^5$ requires $O(n \\log n)$ or $O(n)$ — never $O(n^2)$"
  - "String concatenation inside a loop (`s += ch`) can degrade to quadratic work"
---

## Why Asymptotic Growth Matters

Hardware speeds vary, so engineers measure scalability by how operations grow relative to input size $n$. An algorithm with worst-case cost $T(n)$ is $O(g(n))$ when constants and lower-order terms are dropped for large $n$:

$$
T(n) = 3n^2 + 12n + 5 \implies O(n^2)
$$

:::complexity[Common Growth Rates]
In interview and competitive programming constraints (~$10^7$ to $10^8$ simple operations per second), picking the right growth class before coding prevents Time Limit Exceeded (TLE).
:::

## Mapping Constraints to Target Complexity

| Input constraint (`n`) | Safe target complexity  | Typical techniques                               |
| ---------------------- | ----------------------- | ------------------------------------------------ |
| $n \le 20$             | $O(2^n)$ or $O(n!)$     | Backtracking, subsets, bitmask DP                |
| $n \le 1000$           | $O(n^2)$                | Nested loops, 2D dynamic programming             |
| $n \le 10^5$           | $O(n \log n)$ or $O(n)$ | Sorting, hash maps, sliding window, two pointers |
| $n \ge 10^6$           | $O(\log n)$ or $O(n)$   | Binary search, math formulas, streaming pass     |

:::example[Prefix Sum Queries in O(1) per Query]{lang="python"}

```python
nums = [3, 1, 4, 1, 5, 9]
prefix = [0]
for x in nums:
    prefix.append(prefix[-1] + x)

# Sum of range [l, r] inclusive: nums[1..4] = 1 + 4 + 1 + 5
l, r = 1, 4
print("range sum:", prefix[r + 1] - prefix[l])
```

```output
range sum: 11
```

Precomputing `prefix` takes $O(n)$ once; every subsequent range sum query takes $O(1)$.
:::

:::note[Space complexity includes recursion]
When analyzing recursive DFS or divide-and-conquer algorithms, remember to count the call stack depth ($O(h)$ for trees, $O(n)$ worst case for skewed graphs).
:::

## Hidden Complexity Traps

:::trap-fix[Accidental O(n^2) membership check on a list]

### Trap

```python
def has_duplicate(nums: list[int]) -> bool:
    seen: list[int] = []
    for x in nums:
        if x in seen:  # O(n) linear scan on every iteration!
            return True
        seen.append(x)
    return False
```

### Fix

```python
def has_duplicate(nums: list[int]) -> bool:
    seen: set[int] = set()
    for x in nums:
        if x in seen:  # O(1) average hash lookup
            return True
        seen.add(x)
    return False
```

### Why it happens

`x in list` scans elements sequentially in $O(k)$ time, turning the loop into $1 + 2 + \dots + n = O(n^2)$. Switching `seen` to a `set` reduces lookups to $O(1)$ average time.
:::

:::qa[Why does `"".join(parts)` beat `s += part` in a loop?]{difficulty="medium"}
Because Python `str` objects are immutable, `s += part` may allocate a new string and copy characters repeatedly unless CPython's refcount-1 optimization triggers. Collecting fragments in a `list` and calling `"".join(parts)` guarantees linear $O(N)$ total character copies across all runtimes.
:::
