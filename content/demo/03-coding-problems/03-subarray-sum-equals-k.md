---
kind: problem
title: "C. Subarray Sum Equals K"
summary: "Count contiguous subarrays summing to K (with negative numbers allowed) via prefix sums and frequency counting."
difficulty: hard
mostAsked: false
tags: [prefix-sum, hash-map, subarrays]
related:
  - demo.patterns-and-techniques.sliding-window-technique
  - demo.coding-problems.two-sum-pairs
problem:
  code: "C"
  timeLimit: "2.0 seconds"
  memoryLimit: "256 megabytes"
  inputSource: "standard input"
  outputSource: "standard output"
  approach: "Prefix sum + frequency hash map"
  complexity:
    time: "O(n)"
    space: "O(n)"
revision:
  - "Seed `prefix_counts = {0: 1}` so subarrays starting at index 0 are counted"
  - "Prefix sum + dict handles negative numbers where sliding window breaks"
---

## Statement

You are given an integer array $a$ of length $n$ (elements may be positive, zero, or **negative**) and an integer $k$.

Count the total number of non-empty contiguous subarrays $a[l \dots r]$ ($0 \le l \le r < n$) whose element sum equals $k$:

$$
\sum_{t=l}^{r} a_t = k
$$

## Input Format

The first line contains two integers $n$ and $k$ ($1 \le n \le 2 \cdot 10^5$, $-10^9 \le k \le 10^9$).

The second line contains $n$ space-separated integers $a_0, a_1, \dots, a_{n-1}$ ($-10^4 \le a_i \le 10^4$).

## Output Format

Print a single integer — the total number of contiguous subarrays whose sum equals $k$. Note that the answer can exceed $2^{31} - 1$ (up to $\frac{n(n+1)}{2} \approx 2 \cdot 10^{10}$).

## Constraints

- $1 \le n \le 2 \cdot 10^5$
- $-10^4 \le a_i \le 10^4$
- $-10^9 \le k \le 10^9$
- Negative values and zeros are allowed in $a$.

## Examples

:::testcase[Example 1]

```input
3 2
1 1 1
```

```output
2
```

The two valid subarrays with sum $2$ are $a[0 \dots 1] = [1, 1]$ and $a[1 \dots 2] = [1, 1]$.
:::

:::testcase[Example 2]

```input
4 0
1 -1 1 -1
```

```output
4
```

The four valid subarrays with sum $0$ are $[1, -1]$ (indices `0..1`), $[-1, 1]$ (`1..2`), $[1, -1]$ (`2..3`), and the full array $[1, -1, 1, -1]$ (`0..3`).
:::

## Note

Because $a_i$ can be negative or zero, expanding a window can decrease the sum and shrinking can increase it — making a standard two-pointer sliding window incorrect.

## Hints

- Let $P_r = \sum_{t=0}^{r} a_t$ be the running prefix sum up to index $r$. A subarray $[l \dots r]$ has sum $k$ iff $P_r - P_{l-1} = k$, which rearranges to $P_{l-1} = P_r - k$.
- Keep a frequency map `prefix_counts` counting how many times each prefix sum has occurred so far, seeded with `{0: 1}` for the empty prefix before index `0`.

## Solution

```python
from collections import defaultdict
import sys


def count_subarrays_sum_k(nums: list[int], k: int) -> int:
    prefix_counts: defaultdict[int, int] = defaultdict(int)
    prefix_counts[0] = 1

    running = 0
    total = 0
    for val in nums:
        running += val
        total += prefix_counts[running - k]
        prefix_counts[running] += 1

    return total


def solve() -> None:
    data = sys.stdin.read().split()
    if not data:
        return
    n = int(data[0])
    k = int(data[1])
    nums = list(map(int, data[2 : 2 + n]))
    print(count_subarrays_sum_k(nums, k))


if __name__ == "__main__":
    solve()
```

### Walkthrough

1. Initialize `prefix_counts[0] = 1` representing the empty prefix sum $0$ before index $0$.
2. As we accumulate `running += val`, any previous prefix equal to `running - k` marks a valid subarray ending at the current index with sum $k$.
3. Add `prefix_counts[running - k]` to `total` **before** incrementing `prefix_counts[running] += 1` so we never count an empty subarray when $k = 0$.
4. Python `int` handles arbitrary precision automatically (avoiding 32-bit overflow up to $2 \cdot 10^{10}$), with $O(n)$ time and $O(n)$ space.
